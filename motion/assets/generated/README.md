# Imagens próprias geradas (fotorreais ou pixel) → vídeo

Largue aqui as imagens geradas (ex.: no Windows). Organize por cena/projeto:
`motion/assets/generated/<projeto>/<cena>/*.png` (ou .jpg).

## O que dá pra fazer com elas (image-to-video)

### Grátis (local, Mac) — o still "ganha vida"
- **Ken Burns + grade:** push-in/pan + grão/vinheta/color (Remotion/FFmpeg).
- **2.5D parallax:** fatiar em camadas (fg/mg/bg) → profundidade com parallax (ótimo pra fotorreal).
- Compor + legenda (banda-safe, tópico s/ ponto) + áudio (narração+SFX) + transições.

### Pago — movimento real
- **image-to-video IA:** a imagem vira **first-frame/referência** no Grok/Veo/Seedance/Kling (`--image`) → câmera/personagem se mexem de verdade. Bônus: **consistência** (você trava o look na imagem, o modelo não troca de ator).

## Como eu uso
Me diga o projeto/cena e o modo (grátis parallax vs pago i2v). Grátis: monto uma composição Remotion que consome esta pasta. Pago: adapto o gerador (`generators/kie-video.mjs --image ...` etc.) usando a imagem como âncora.

> Nota: esta pasta é mídia → gitignored (não sobe). Só este README sobe.
