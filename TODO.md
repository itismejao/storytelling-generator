# TODO — implementações pendentes (fonte de verdade entre sessões/máquinas)

> A lista de tarefas do Claude Code é **por sessão** e a memória é **por máquina** — nada disso cruza pro Windows. Este arquivo é versionado no git **de propósito**, pra uma sessão nova (ex.: no PC Windows) saber o que falta implementar. Ao concluir um item, marque `[x]` e descreva o que foi feito.

## Contexto rápido
Sistema de geração de vídeos curtos verticais (ver `CLAUDE.md`). Hoje usamos geradores **pagos** na nuvem (imagem: APIMART nano-banana e fal Z-Image; vídeo: Grok/Veo/Seedance via kie.ai e Segmind). As duas pendências abaixo são **alternativas LOCAIS gratuitas** que só rodam com GPU — por isso ficaram pro **PC Windows** do João (Mac não serve: CUDA-only / RAM-pesado). Regra de custo do projeto: **default sempre o mais barato** → local grátis é o ideal quando disponível.

---

## [ ] 1. IMAGEM local — Z-Image-Turbo (Alibaba 6B) no Windows
**Objetivo:** gerar arte ancorada em referência (pipeline B4/B6/B8) a **custo $0**, substituindo o fal.ai Z-Image ($0,005/img) e o APIMART ($0,012/img).

**Como (pesquisa já feita):**
- Rodar **Z-Image-Turbo via ComfyUI com modelos GGUF**: `unet` (z-image turbo gguf) + encoder `qwen_3_4b` + VAE `ae`. Cabe em **~6GB VRAM**, ~1s/imagem.
- Suporta **image-to-image** (denoise 0.1–0.4) + **ControlNet** + LoRA → é o que precisamos pra ancorar no estilo da referência.
- Guia: ComfyUI "Image-to-Image workflow for Z-Image-Turbo GGUF".

**Implementação no projeto:**
- Subir ComfyUI local (API em `http://127.0.0.1:8188`).
- Escrever `generators/comfy-image.mjs` no MESMO padrão de `generators/fal-image.mjs` (CLI `--prompt/--prompt-file --reference --output --aspect --allow-network`, recibo `.request.json`, sem retry), postando um workflow Z-Image i2i pra API do ComfyUI e baixando a imagem.
- Pré-requisito: confirmar modelo/VRAM da GPU do PC.

## [ ] 2. VÍDEO local — Hunyuan Video 1.5 self-host no Windows
**Objetivo:** gerar vídeo a **custo $0**, alternativa aos pagos (Seedance ~$1,2 / Grok $1,6 / Veo $1,3 por história).

**Como:**
- Hunyuan Video 1.5 é **CUDA-only** (por isso não roda no Mac do João). O PC Windows tem GPU + 16GB RAM parado.
- Rodar via **ComfyUI + GGUF quantizado** (modelo quantizado pra caber na VRAM disponível).
- Já existe `generators/hunyuan-hosted.mjs` (versão paga via fal.ai) como **referência de interface** — a versão local deve espelhar os flags.

**Implementação no projeto:**
- Subir ComfyUI local com o workflow Hunyuan Video 1.5 GGUF.
- Escrever `generators/comfy-video.mjs` no padrão dos outros adapters, postando pra API local do ComfyUI.
- Pré-requisito: **confirmar modelo da GPU e VRAM** (define o nível de quantização e a resolução/duração viável).

---

## Observações
- Os dois usam **ComfyUI local + API** — vale subir o ComfyUI uma vez e os dois adapters conversam com ele.
- Mac (sessão atual) tem alternativa local de imagem via **Draw Things + Flux schnell (Redux/IP-Adapter)** — mas o foco destes TODOs é o Windows (grátis, GPU).
- Quando implementar, **commite o adapter** (código sobe) mas lembre que os pesos dos modelos e a saída de mídia **não** vão pro git (ver `.gitignore`).
