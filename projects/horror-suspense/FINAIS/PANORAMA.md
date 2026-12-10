# PANORAMA — "O Gato Preto" (Poe) · horror-suspense #01

Panorama geral de todas as versões produzidas da mesma história, por tipo de geração, com custo, modelos e ferramentas. Vídeos finais nesta pasta (`FINAIS/*.mp4`). Vertical 9:16.

> ⚠️ **Em finalização:** `05-MOTION-GRAPHICS` e `06-B4` estão passando por uma rodada de acabamento (SFX ricos, legenda estilo tópico, movimento híbrido no B4). Os arquivos aqui serão atualizados quando os agentes fecharem.

## Resumo por versão

| # | Versão | Tipo de geração | Modelo / Engine | Áudio | Res | Dur | Custo |
|---|---|---|---|---|---|---|---|
| 01 | **Flow** | Vídeo IA (navegador) | Google Flow · Omni 1.2 Flash | voz nativa pt-BR | 720×1280 | 64s | **~$4,00** (24 créditos/clipe) |
| 02 | **Grok** | Vídeo IA (API) | Grok Imagine 1.5 (kie.ai) + bíblias | voz nativa | 704×1280 | 72s | **$1,62** |
| 03 | **Veo** | Vídeo IA (API) | Veo 3.1 Lite (kie.ai) | voz nativa | 720×1280 | 72s | **$1,35** |
| 04 | **Seedance** | Vídeo IA (API, mudo) + áudio em pós | Seedance 1.0 Pro Fast (Segmind) | TTS Bodi + SFX (pós) | 720×1280 | 45s | **$1,21** |
| 05 | **Motion Graphics** | Código local (render grátis) | Remotion + Three.js | TTS Bodi + SFX | 1080×1920 | 67s | **~$0** + ¢TTS |
| 06 | **B4 · Survival Thriller** | Code Engine + arte por imagem IA | Skill B4 + APIMART nano-banana-2 | TTS + SFX | 1080×1920 | 47s | **~$0,40** + ¢TTS |
| 07 | **B6 · Dynamic Meme** | Code Engine (puppet por código) | Skill B6 | TTS Bodi + SFX | 720×1280 | 58s | **~$0** + ¢TTS |
| 08 | **B7 · Pixel Theater** | Code Engine (pixel por código) | Skill B7 | TTS Bodi + SFX | 1080×1920 | 54s | **~$0** + ¢TTS |

### Testes (não viraram versão completa)
| Teste | Modelo | Resultado | Custo |
|---|---|---|---|
| Wan 2.2 T2V Fast | Segmind | 2 clipes-teste; teto ~6,25s/720p, mudo, falhou a caveira → não vale rodada completa | **$0,25** |
| LTX-2-19B | Segmind | Bloqueado (503 "modelo fora do ar"); áudio nativo confirmado na doc; re-testar | **$0,00** |

## Custo total (pago, só geração de vídeo/imagem)
| Item | Custo |
|---|---|
| Flow | ~$4,00 |
| Grok | $1,62 |
| Veo | $1,35 |
| Seedance | $1,21 |
| B4 (31 imgs APIMART + fix caveira) | ~$0,40 |
| Wan (teste) | $0,25 |
| Motion/B6/B7/LTX | $0,00 |
| **TOTAL vídeo/imagem** | **~$8,83** |
| + TTS (Gemini, voz Bodi) | centavos por corte (~9 linhas/corte) |
| + SFX (Freesound CC0 + SoX) | **$0,00** (grátis) |

## Modelos e ferramentas usados
**Vídeo:** Google Flow (Omni 1.2 Flash) · Grok Imagine 1.5 · Veo 3.1 Lite · Seedance 1.0 Pro Fast · (testes: Wan 2.2, LTX-2) — via `generators/kie-video.mjs` e `generators/seedance-segmind.mjs`.
**Imagem:** APIMART nano-banana-2 (Gemini 3.1 Flash Image) — `apimart-image.mjs`; adapter fal.ai (Z-Image/Seedream) pronto — `generators/fal-image.mjs`.
**Código/render:** Remotion + Three.js (`motion/`) · Code Engine B4/B6/B7 (skill Stickman Video Director) · FFmpeg 9.1.
**Áudio:** Gemini TTS (voz "Bodi") — `tools/add-audio.mjs` (narração + bed + ducking + loudnorm -14 LUFS) · SFX reais Freesound CC0 — `tools/sfx-fetch.mjs` · acabamento SoX — `tools/sfx-finish.mjs`.
**Legenda:** `tools/burn-captions.mjs` (TikTok bold, banda-safe ~82%, acentuação pt-BR, estilo tópico sem ponto final).

## Veredito por uso
- **Melhor custo-benefício fotorreal:** Veo 3.1 Lite ($1,35, voz nativa boa, melhor atmosfera).
- **Melhor consistência com as bíblias:** Grok ($1,62, rosto do homem travado, caveira orgânica).
- **Mais barato fotorreal (mudo):** Seedance ($1,21, 8s/1080p, áudio em pós).
- **$0 / estilizado:** Motion Graphics (tipografia/terror vetorial), B4 (ilustração animada demo-quality), B6 (meme, desvio tonal), B7 (pixel, atmosférico).
- **Flow:** bom, mas o mais caro (~$4) e depende do navegador.

## Processo (resumo)
Time de agentes em consenso (diretor-criativo, roteirista, diretor de arte, som/mix, character/environment designer, revisor de legendas, revisor de motion, diretor de pós-produção) + bíblias de personagem/ambiente/voz + roteiro FINAL. Regras-chave: gancho auditivo nos 2-3s, caveira só no reveal (clipe 9), legenda estilo tópico na banda-safe, custo default no mais barato, tarefas pesadas resumíveis. Ver `CLAUDE.md` e `.claude/agents/LEARNINGS.md`.
