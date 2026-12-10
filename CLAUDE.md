# Processo padrão — vídeos curtos virais (todo projeto)

Este workspace produz vídeos curtos verticais (9:16, TikTok/Reels/Shorts). Cada projeto vive em `projects/<nome>/`.

## Time criativo (agentes REUTILIZÁVEIS — valem para TODO projeto)
Em `.claude/agents/` (rode como `general-purpose` adotando a persona enquanto não registrarem no meio da sessão):
- `diretor-criativo` — **LIDERA a fase de conceito**: define o TOM e a FORMA de gerar (realista IA / animação / motion graphics / stickman), e antecipa/contorna armadilhas tom×meio (ex.: terror em 3D). Fala primeiro.
- `roteirista-viral` — roteiro, gancho, retenção, causalidade.
- `diretor-de-arte-viral` — visual, composição, legibilidade, legenda.
- `diretor-som-mixagem` — áudio, mix, SFX, voz (nativa vs TTS).
- `character-designer` — consistência de personagem; dono da `bibles/character-bible.md`.
- `environment-designer` — consistência de ambiente; dono da `bibles/environment-bible.md`.
- `revisor-de-legendas` — QA de legenda pt-BR (acentuação, ortografia, quebra, CPS, sincronia) antes de queimar.
- `revisor-de-motion` — QA/refino de motion graphics por código (`motion/`): loop inspeciona→corrige→re-renderiza (grátis) até passar no crivo (cor/sobreposição/resolução/safe-zone).
- `diretor-de-pixel-art` — compõe cena de pixel art cinematográfico a partir de bibliotecas de sprites CC0 (cresce/cataloga a lib em `motion/assets/pixel/`), com luz/névoa/partículas/profundidade/grade no motor PixiJS (`motion/src/pixel/`). Usar quando a história for em pixel art pro (acima do B7 stick-man).
- `diretor-de-pos-producao` — define na concepção o que é geração vs **pós** (geração entrega PLATES limpos; transição/composição/grade/grão/legenda/mix/encode = pós, com feather, nunca baked) e entrega o acabamento final com qualidade.

Eles **debatem até um consenso** (`.claude/agents/CONSENSO-roteiro-arte.md`) e **leem/anexam** lições em `.claude/agents/LEARNINGS.md` (os insights reais de performance do usuário têm prioridade).

## Pipeline padrão (TODO projeto)
0. **Conceito & Tom** — `diretor-criativo` lê o roteiro/brief, crava o tom por cena e escolhe a FORMA de gerar (+ riscos tom×meio e mitigação). Enquadra tudo.
1. **Concepção (consenso dos especialistas)** dentro do enquadramento, apoiada nas bíblias → `scripts/*-CONSENSO.md`/`*-FINAL.md` → **usuário aprova**.
2. **Geração** no gerador escolhido → **usuário aprova**.
2b. **Acabamento (pós)** — `diretor-de-pos-producao` compõe transições (crossfade/feather, nunca box baked), grade de cor, grão/vinheta, legenda queimada e mux de áudio → master encode platform-safe. Prefira resolver em pós (grátis) a regerar pago.
3. **Publicação** — "eu preparo, usuário posta" (sem guardar senha; OAuth/token se automatizar).

## Cada projeto mantém (é o que trava consistência entre vídeos)
- `RULES.md` — regras do projeto (estilo/gerador travado, duração, política de voz).
- `bibles/character-bible.md`, `bibles/environment-bible.md`, `bibles/voice-anchor.md` — âncoras verbatim que entram em TODO prompt de clipe.
- `scripts/`, `renders/`.

## TODOs pendentes (entre sessões/máquinas)
Ver **`TODO.md`** na raiz — implementações locais gratuitas pendentes pro PC Windows (Z-Image local p/ imagem, Hunyuan 1.5 self-host p/ vídeo, ambos via ComfyUI). A lista de tarefas da sessão e a memória NÃO cruzam de máquina; o `TODO.md` versionado é a fonte de verdade.

## Geradores e ferramentas
- **Flow** (navegador): Omni 1.2 Flash. **Veo 3.1 Lite** = melhor custo-benefício ($0,15/clipe, áudio nativo bom).
- Adapters (API, lê chave do `.env`, exige `--allow-network`): `generators/kie-video.mjs` (`--model veo-3.1-lite|grok-imagine|kling-4.0`), `generators/seedance-segmind.mjs`, `generators/hunyuan-hosted.mjs` (fal.ai).
- Pós: `tools/add-audio.mjs` (narração Bodi + SFX + bed + mix, pros geradores MUDOS), `tools/burn-captions.mjs` (legenda TikTok, enxuta na banda baixa).
- SFX: `tools/sfx-fetch.mjs` (baixa SFX reais da Freesound — CC0 grátis, precisa `FREESOUND_API_KEY`) + `tools/sfx-finish.mjs` (acabamento SoX: drone/sting/heartbeat/whisper/creak/drip/ambience). Saída WAV 48k pro plano do add-audio via `{file}`. (SoX via `brew install sox`.)
- **Motion graphics por código** ($0/clipe): `motion/` (Remotion + Three.js) — pra explicativo/tipografia/abstrato/terror vetorial.

## Engines GRÁTIS vs PAGOS (o que o usuário chama de "gratuitos / custo zero")
Quando o usuário pede pra "rodar só os gratuitos", ele se refere a **TODOS os estilos de custo zero (plural), não só o motion graphics**. Gerar a história em VÁRIOS estilos grátis.
- **GRÁTIS ($0, só centavos de TTS):** **Motion Graphics** (Remotion+Three.js) · **B3 Retro TV** · **B6 Dynamic Meme** · **B7 Pixel Theater** · **B9 Whiteboard** — todos desenho por código/procedural, sem API de imagem paga.
- **PAGOS:** Flow · Grok · Veo · Seedance (vídeo IA) e **B4 Survival Thriller** + B1/B2/B5/B8 (arte por imagem IA / APIMART).
- "1ª leva grátis" = produzir a história nos engines grátis acima (o diretor-criativo escolhe quais estilos fazem sentido pro tom; alguns como B9/B6 podem destoar do terror — sinalizar).

## Entrega de MÚLTIPLOS estilos → SEMPRE gerar um index.html (obrigatório)
Toda vez que o usuário pedir a história em **vários estilos/versões**, gerar **um `index.html` local** na pasta da história (ex.: `projects/<proj>/stories/<nome>/index.html` ou `.../FINAIS/index.html`) pra ele ver/comparar e **tocar os vídeos inline sem navegar entre pastas**. Requisitos: self-contained (CSS inline), tema do projeto, 1 card por versão com `<video controls>` (caminho relativo à pasta `renders/`), + tipo de geração, engine e custo. Atualizar o index conforme novas versões ficam prontas. NÃO é Artifact da Claude (CSP bloqueia vídeo local) — é HTML local aberto no navegador. Ver os exemplos: `projects/horror-suspense/FINAIS/index.html` e `stories/02-buraco-da-fechadura/index.html`.

## Regras de ouro (ver LEARNINGS.md para detalhes)
- Gancho/punchline nos 2–3s primeiros; reação de personagem explícita; metáfora de som ≠ efeito visual literal.
- Rosto/identidade travados na bíblia (sombra/half-lit evita drift).
- **Legenda enxuta, máx. 2 linhas, na banda baixa (~82% da altura)** — e **componha o vídeo deixando a faixa inferior livre** (sujeito no terço superior/centro) pra dar destaque à imagem. Sempre passe a legenda pelo `revisor-de-legendas` (acentuação pt-BR correta é inegociável) antes de queimar.
- **Sem teto de 60s** — Shorts até 3min, Reels ~90s, TikTok 10min.
- Autonomia com confirmação só em **custo** (geração paga).
- **Tarefas pesadas = RESUMÍVEIS (checkpoint + idempotência):** render do B4, lotes de geração e QA longos travam às vezes (stall de stream em tarefa longa). Então cada passo deve (a) gravar progresso em disco (`output/checkpoint.json` do B4; um `*-progress.json` pros lotes) e (b) checar "já feito?" antes de refazer (arquivo/recibo existe → pula). Assim, se travar, **relançar um agente novo CONTINUA de onde parou** — nunca reinicia do zero nem perde trabalho. Agentes de tarefa longa devem receber instrução explícita de checkpoint/idempotência, e o agente principal relança no stall.
- **Custo por padrão = o MAIS BARATO.** Em qualquer geração (imagem/vídeo/áudio), escolha a opção mais barata que serve, a não ser que o usuário peça QUALIDADE explicitamente — aí apresente as opções (mais barata → melhor) e deixe ele escolher. Ex. imagem: default Z-Image ($0,005, fal) > APIMART nano-banana ($0,012) > Seedream ($0,025, melhor fidelidade). Adapter: `generators/fal-image.mjs --model z-image|seedream` (precisa `FAL_KEY`).
- **Paridade com o demo:** cada estilo tem um demo/baseline aprovado — ele é o ALVO de qualidade. Use o MÉTODO que o estilo exige (B4/B6/B8 = arte por imagem ancorada na referência via APIMART; B7 = pixel por código), compare frames contra o showcase e itere até chegar perto. Nunca caia num método mais simples (ex.: arte por código no B4) e chame de "mesmo estilo" — se o método exigido não estiver disponível, pare e avise (o revisor-de-motion carrega essa regra).
