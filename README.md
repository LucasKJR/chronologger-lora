# Chrono Logger LoRa Direto

Aplicativo de desktop para acompanhar o enlace LoRa entre o transmissor e o receptor. Conecte o receptor ao computador por USB e abra **Na pista → LoRa direto**.

## Downloads

- [Windows x64](https://github.com/LucasKJR/chronologger-lora/releases/download/v0.10.3/Chrono-Logger-LoRa-Direto-0.10.3-Windows-x64.zip)
- [Mac com Apple Silicon](https://github.com/LucasKJR/chronologger-lora/releases/download/v0.10.3/Chrono-Logger-LoRa-Direto-0.10.3-mac-arm64.zip)
- [Mac Intel](https://github.com/LucasKJR/chronologger-lora/releases/download/v0.10.3/Chrono-Logger-LoRa-Direto-0.10.3-mac-x64.zip)

Extraia o ZIP inteiro. Abra **Chrono Logger LoRa Direto.exe** no Windows ou **Chrono Logger LoRa Direto.app** no Mac.

## Conectar o receptor 208

1. Ligue o 208 ao computador com um cabo USB de dados. Mantenha o transmissor 205 ligado.
2. No Windows, confira **Portas (COM e LPT)** no Gerenciador de Dispositivos. O receptor usa a interface **Silicon Labs CP210x USB to UART Bridge**. Se ainda não houver uma porta COM para o 208, instale o [CP210x Universal Windows Driver da Silicon Labs](https://www.silabs.com/software-and-tools/usb-to-uart-bridge-vcp-drivers?tab=downloads) e reconecte o cabo.
3. No app, abra **Na pista → LoRa direto**, selecione a porta do receptor e clique em **Conectar receptor**. O botão **Identificar receptor** aciona o LED e a tela do 208.
4. Em **Enlace LoRa**, confirme que chegou um pacote do 205. Assim que os dois aparelhos tiverem posição GPS, o mapa mostra os dois pontos e a distância em linha reta. O 208 usa o próprio GPS, e o 205 envia a posição pelo rádio.

A visualização no app funciona sem token de publicação. Para enviar as posições e os pacotes ao site a partir desse computador, configure o token da estação em **Publicação no site**.

[GPS e rádio ao vivo](https://chronologgergps.vercel.app/live) · [Versões e checksums](https://github.com/LucasKJR/chronologger-lora/releases)
