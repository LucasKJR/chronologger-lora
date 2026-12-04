const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const os = require('node:os');
const path = require('node:path');
const { _electron: electron, expect } = require('playwright/test');

async function main() {
  assert.equal(process.platform, 'win32');
  assert.equal(process.arch, 'x64');
  const executablePath = process.env.CHRONO_TEST_EXE;
  await fs.access(executablePath);
  const sandbox = await fs.mkdtemp(path.join(os.tmpdir(), 'chrono-windows-smoke-'));
  const app = await electron.launch({
    executablePath,
    args: ['--disable-gpu', '--user-data-dir=' + path.join(sandbox, 'profile')],
    env: { ...process.env, LOGGER_DEMO: '0', LOGGER_DATA_DIR: path.join(sandbox, 'data') },
    timeout: 60_000,
  });

  try {
    const window = await app.firstWindow({ timeout: 60_000 });
    const native = await window.evaluate(async () => ({
      ports: await window.loggerDesktop.listPorts(),
      publishing: (await window.loggerDesktop.directLoRa.state()).site.configured,
    }));
    assert(Array.isArray(native.ports), 'The packaged native Windows serial module must enumerate COM ports.');
    assert.equal(native.publishing, false, 'The test must run without a publication token.');
    console.log('Pacote Windows iniciado e módulo nativo de portas COM carregado.');

    const version = await app.evaluate(async ({ app }, mockPackage) => {
      const load = process.getBuiltinModule('module').createRequire(app.getAppPath() + '/package.json');
      const { SerialPort } = load('serialport');
      const { MockBinding } = load(mockPackage);
      MockBinding.createPort('COM57');
      SerialPort.list = MockBinding.list;
      SerialPort.binding.open = async options => {
        const port = await MockBinding.open(options);
        globalThis.chronoTestPort = port;
        return port;
      };
      return app.getVersion();
    }, require.resolve('@serialport/binding-mock'));
    assert.equal(version, '0.10.3');

    await window.getByRole('button', { name: 'LoRa direto', exact: true }).click();
    await expect(window.getByLabel('Porta do receptor')).toHaveValue('COM57');
    await window.getByRole('button', { name: 'Conectar receptor', exact: true }).click();
    await expect(window.getByRole('button', { name: 'Desconectar receptor', exact: true })).toBeEnabled();

    const transmitter = 'CGL-000000000001';
    const receiver = 'CGL-000000000002';
    const measured = new Date(Math.floor(Date.now() / 1000) * 1000).toISOString();
    const schema = 1;
    const frames = [
      { schema, type: 'p2p_status', role: 'receiver', radio_ready: true, device_id: receiver, peer_id: transmitter },
      { schema, type: 'p2p_link', receiver_id: receiver, transmitter_id: transmitter, kind: 'position', sequence: 42, rssi_dbm: -81, snr_db: 7 },
      { schema, type: 'p2p_position', receiver_id: receiver, source: 'lora_p2p', device_id: transmitter, latitude: 12.346, longitude: 45.678, measured_at: measured },
      { schema, type: 'p2p_position', receiver_id: receiver, source: 'gps_usb', device_id: receiver, latitude: 12.345, longitude: 45.678, measured_at: measured },
    ];
    await app.evaluate((_electron, frames) => {
      const wire = frames.map(frame => JSON.stringify(frame)).join('\r\n') + '\r\n';
      globalThis.chronoTestPort.emitData(wire.slice(0, 31));
      globalThis.chronoTestPort.emitData(wire.slice(31));
    }, frames);

    const link = window.locator('.direct-lora-link');
    await expect(link.getByRole('status')).toHaveText('Pacote recente');
    await expect(link).toContainText('Posição GPS');
    await expect(link).toContainText('-81.0 dBm');
    await expect(link).toContainText(/111\s*m/);
    await expect(window.locator('.direct-lora-canvas .leaflet-overlay-pane path')).toHaveCount(2);
    await window.getByRole('button', { name: 'Desconectar receptor', exact: true }).click();
    await expect(window.getByRole('button', { name: 'Conectar receptor', exact: true })).toBeEnabled();
    console.log('COM simulado: quadros recebidos, duas posições no mapa, distância calculada e porta desconectada.');
  } finally {
    await app.close();
  }
}

main().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
