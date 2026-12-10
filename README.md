# stickman-storyteller

Gerador de vídeos de storytelling animado (stickman) para TikTok / Reels / Shorts (9:16) e YouTube (16:9), usando o skill open-source **Stickman Video Director** (MIT).

## Setup (feito)

- Node ≥20, FFmpeg/FFprobe, renderer (canvas + sharp), fontes — todos OK (`doctor`).
- Skill instalado em `.claude/skills/directing-stickman-videos/`.

## O que falta

- `GEMINI_API_KEY` (free tier do Google AI Studio) — voz/narração (Gemini "Bodi") + geração de imagem.
  Copie `.env.example` para `.env` e preencha, ou `export GEMINI_API_KEY=...` na sessão.

## Dois modos (ambos nativos em 16:9 e 9:16)

- **A · Director (Model Engine):** gera vídeo via Google Flow (cota grátis, navegador).
- **B · Autopilot (Code Engine):** renderiza localmente com FFmpeg.
  - Estilos puro-código (0 API de imagem): **B3** Retro TV, **B7** Pixel, **B9** Whiteboard.
  - Estilos com imagem: B1, B2, B4, B5, B6, B8.

## Diagnóstico

```bash
node .claude/skills/directing-stickman-videos/scripts/autopilot.mjs doctor
```
