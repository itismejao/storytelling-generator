# Processo: Consenso do Time Criativo (PADRÃO PARA TODO PROJETO)

> Este processo e os agentes são GLOBAIS (reutilizáveis em qualquer projeto). As BÍBLIAS (personagem/ambiente/voz) são por-projeto, em `projects/<proj>/bibles/`. Ver `CLAUDE.md` na raiz.


Regra de produção: **a concepção não segue em paralelo isolado** — o TIME CRIATIVO debate entre si até um consenso antes de qualquer aprovação/geração. O time:
- `diretor-criativo` — **lidera a fase de conceito**: tom + forma de gerar (realista/animação/motion graphics/stickman) + mitigação de armadilhas tom×meio. Fala primeiro e enquadra os outros.
- `roteirista-viral` — palavras, gancho, retenção, causalidade.
- `diretor-de-arte-viral` — visual, composição, legibilidade, legenda.
- `diretor-som-mixagem` — áudio, mix, SFX, call-and-response.
- `character-designer` — consistência de personagem (rosto/cabelo/olhos/pele/marcas/roupa); dono da `bibles/character-bible.md`.
- `environment-designer` — consistência de ambiente (época/paleta/locações/props); dono da `bibles/environment-bible.md`.
- `revisor-de-legendas` — QA de legenda pt-BR (acentuação/ortografia/quebra/CPS/sincronia); revisa o SRT antes de queimar.
- `revisor-de-motion` — QA/refino do render de motion graphics por código (loop grátis inspeciona→corrige→re-renderiza até o crivo); consulta arte/personagem/ambiente pro que pode/não pode.
- `diretor-de-pixel-art` — compõe cena de pixel art cinematográfico (sprites CC0 + luz/névoa/profundidade/grade no motor Pixi); cresce a lib de sprites. Entra quando o estilo é pixel art pro.
- `diretor-de-pos-producao` — na concepção crava a linha geração↔pós (plates limpos vs transição/composição/grade/legenda/mix em pós); no fim entrega o acabamento. Evita artefato baked (ex.: box do B4 → crossfade com feather em pós).
As bíblias de personagem e ambiente (âncoras verbatim) alimentam TODO prompt de clipe — é o que trava a consistência entre clipes/vídeos. Todos podem desafiar os outros quando afeta o resultado.

## Loop de consenso (mediado pelo agente principal)
1. **Rascunho** — `roteirista-viral` entrega o roteiro (gancho + beats + narração por clipe).
2. **Crítica** — o rascunho vai para `diretor-de-arte-viral`, que concorda ou **rebate ponto a ponto** (gancho prende? estrutura/duração? look? modelo? legibilidade?). Deve discordar com franqueza quando achar melhor.
3. **Réplica** — a crítica volta ao `roteirista-viral`, que aceita, ajusta ou defende sua posição com argumento.
4. **Repetir** 2–3 até os DOIS ratificarem (normalmente 1–2 rodadas). Divergências que sobrarem são listadas explicitamente com a recomendação de cada um, para o humano decidir.
5. **Consenso** — sai UM documento único `*-CONSENSO.md` com: gancho final, estrutura/duração, narração por clipe, look/paleta/câmera, modelo recomendado, tratamento de legenda. Esse é o artefato que vai para aprovação e geração.

## Princípios
- Cada especialista manda na sua faixa (roteirista = palavras/ritmo/retenção; diretor = visual/legibilidade/consistência), mas ambos podem desafiar o outro quando afeta o resultado.
- O objetivo é o vídeo mais viral e coerente, não vencer a discussão.
- O agente principal media (relaya as mensagens, não decide por eles) e só leva divergência ao humano se não convergirem.

## Aprendizado a cada rodada (obrigatório)
- No início de cada rodada, os dois LEEM `.claude/agents/LEARNINGS.md` e **argumentam com dados de lá** (não só opinião) — "na última vez X deu Y, então proponho Z".
- Ao fechar o consenso (e após ver o resultado dos clipes), cada um ANEXA ao LEARNINGS.md o que aprendeu, com evidência. O par deve melhorar a qualidade dos clipes a cada vídeo.
- Os **"Insights do usuário / performance real"** no LEARNINGS têm prioridade sobre teoria — se o usuário disse que algo performou, isso pesa mais no debate.
