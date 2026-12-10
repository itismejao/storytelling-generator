# Projeto: Histórias de Suspense e Terror

Regras fixas deste projeto. Todo vídeo segue isto, salvo instrução explícita em contrário.

## Estilo
- **Estilo travado: B4 — Survival Thriller** (Code Engine / Autopilot local). Não trocar de estilo dentro deste projeto sem pedido explícito.
- Narração: **padrão = voz NATIVA do Veo 3.1 Lite**, guiada pela âncora de narrador (`bibles/voice-anchor.md`). **Alternativa a pedido = voz Bodi** (`gemini-3.8-flash-tts`) via `tools/add-audio.mjs` (voz 100% fixa). Dono: diretor de som.
- Legenda: **TikTok bold** (padrão do projeto), queimada pelo runtime do B4.

## Formato
- **Vertical 9:16** (1080×1920 ou 720×1280) para TikTok, Instagram Reels e YouTube Shorts — a mesma master serve as três plataformas.
- Duração alvo: **15–40s** (shorts/reels). Tiros ≤ 3s cada (regra do B4).

## REGRA DE OURO — Punchline primeiro
- Os **primeiros ~2–3 segundos** são SEMPRE um **punchline/gancho** que prende (pergunta chocante, virada, imagem perturbadora), **antes** de começar a história.
- Só depois do gancho a narrativa de fato começa.
- Combina com o gate nativo do B4 de escalada visual nos 3 primeiros segundos + o poster-hook de abertura.

## Pipeline (com aprovações)
1. **Concepção (consenso do time)** — `roteirista-viral` + `diretor-de-arte-viral` + `diretor-som-mixagem` + `character-designer` + `environment-designer` **debatem até um consenso** (ver `.claude/agents/CONSENSO-roteiro-arte.md`) e entregam UM `*-CONSENSO.md` (gancho + história + direção visual + plano de som), apoiados nas **bíblias** `bibles/character-bible.md` e `bibles/environment-bible.md` (âncoras que entram em todo prompt) → **você aprova**.
2. **Vídeo** — eu produzo o B4 (arte cutout + narração + render local) → **você aprova**.
3. **Publicação** — **método ativo: "eu preparo, você posta"**. Eu entrego o MP4 final + legenda + hashtags por plataforma (em `publish/`); você publica manualmente nos apps. (Automação via OAuth fica para depois, se quiser.)

## Regra de roteiro final (obrigatória)
- **Sempre gravar o ROTEIRO FINAL aprovado** (com TODOS os beats, narração exata por clipe e prompts) em `scripts/` como parte do projeto — é o artefato de verdade. Se o vídeo for regerado, nada de informação pode faltar. Atualize o arquivo `*-FINAL`/`*-CONSENSO` sempre que um beat mudar.

## Pastas
- `scripts/` — roteiros aprovados + o roteiro FINAL definitivo (um por vídeo).
- `renders/` — MP4 finais.
- `publish/` — metadados de publicação e fila por plataforma.

## Custo de referência (por vídeo B4)
- ~US$ 0,06 (≈5 imagens APIMART a $0,012) + TTS (centavos). Puro gasto de imagem/voz; sem créditos de Flow.
