# Direção de Arte + Prompts Flow — "O Gato Preto" (Poe)

> **Diretor de arte viral** · projeto horror-suspense · **pipeline: Google Flow (text-to-video)**
> Substitui o render anterior em B4 stickman (reprovado). Aqui o alvo é **terror cinematográfico atmosférico**, não stickman.
> Formato **9:16** · clipes **~8s** · narração **pt-BR** (Bodi-equivalente, grave e contida) · legenda **TikTok bold**.
> Fonte: "The Black Cat", Edgar Allan Poe (domínio público). Terror **SUGERIDO, sem gore** (política de plataforma / monetização).

---

## 1. VEREDITO DE LOOK — por que cinematográfico atmosférico (e NÃO ilustrado)

**Decisão: TERROR CINEMATOGRÁFICO ATMOSFÉRICO, "found-dread" de casa antiga do século XIX.**
Luz baixíssima, grão de filme fino, silhuetas e sombras fazendo o trabalho pesado, alto contraste com negros profundos, âmbar de vela/lampião como única fonte quente, exteriores azul-breu. O gato preto é o único elemento com brilho vivo — **os olhos amarelos** são a âncora de cor e o ponto de fixação do olhar em quase todo clipe.

**Justificativa viral (dez/2026):**
- O que está performando hoje em terror faceless curto é exatamente o *dark cinematic AI short*: voz grave + visual AI cinematográfico escuro + legenda word-synced vertical. A estética "ilustrada sombria" já saturou e lê como "conteúdo de IA barato" — o cinematográfico fotorreal passa por "filme de verdade" e segura retenção.
- O stickman reprovado falhou porque terror vive de **textura e escuridão** — materialidade (tijolo úmido, pelo, fumaça, cal fresca) é o que gera arrepio. Vetor/stickman achata isso. Flow entrega textura; é onde ele ganha do B4.
- **Regra inegociável deste projeto respeitada:** punchline/gancho nos primeiros 2–3s (Clipe 1 abre NA virada "a parede miou", antes da história).

**Risco controlado:** terror sugerido. Nada de olho perfurado em close, nada de sangue, nada de corpo de criança/animal mostrado morto. Violência sempre em **silhueta, fora de quadro, ou no corte**. Isso não é só política — é mais assustador.

---

## 2. BÍBLIA VISUAL (cole no topo de cada prompt como STYLE para travar consistência)

- **Paleta:** negro carvão dominante · cinza-azulado frio nas sombras/exteriores · âmbar quente baixo (vela, lampião, brasa) como único calor · acento **amarelo-ácido** só nos olhos do gato · pontual vermelho-ferrugem (fogo, marca). Nada de cores saturadas alegres.
- **Luz:** chave única e dura vinda de baixo/lateral (lampião, chama), muita queda pra sombra, *high contrast low-key*. Breu nas bordas do quadro — vinheta natural.
- **Lente/câmera:** ~35mm, profundidade rasa, câmera quase parada com micro-drift lento (handheld sutil), punch-in devagar nos beats de tensão. Nada de movimento acrobático.
- **Textura:** grão de filme 16mm fino, leve halation nas luzes quentes, bruma/haze volumétrica leve. Aparência de material envelhecido (madeira, cal, tijolo).
- **Época:** casa gótica do século XIX, roupas de época, sem nada moderno em quadro (sem plástico, relógio, carro).
- **Sujeito na safe-area central** (terço central vertical); nada crítico nos 15% de cima nem nos 25% de baixo (UI do TikTok/Reels/Shorts cobre).
- **Personagem "o homem":** homem branco, 30s, barba por fazer, casaco escuro surrado, SEMPRE em silhueta/contraluz ou rosto parcialmente na sombra (evita drift de identidade entre clipes e aumenta o terror). Nunca mostrar o rosto inteiro iluminado.
- **O gato Plutão:** gato preto grande, pelo fosco, olhos amarelos luminosos. O segundo gato = idêntico, com **mancha branca no peito** que no fim vira **forma de caveira**. Essa mancha é o payoff visual — plante cedo.
- **Negative/constraints padrão:** no gore, no blood, no visible wounds, no on-screen animal death, no modern objects, no text overlays baked by the model, no watermark, no logo, no distorted hands, no cartoon/illustration look, keep photoreal cinematic.

### Tratamento de legenda (feito na edição, NÃO no Flow)
- **TikTok bold**: Montserrat/Anton ExtraBold, branco puro, contorno preto grosso (4–6px) + sombra leve.
- **1 linha por vez**, word-by-word pop sincronizado com a fala; palavra-chave de cada beat ganha destaque **vermelho-sangue** ("MIOU", "PLUTÃO", "MACHADO", "CAVEIRA").
- **Posição:** terço central-baixo, acima dos ~25% inferiores (fora da UI). Nunca encostar no rodapé.
- **IMPORTANTE:** nos prompts a narração é marcada `spoken exactly once, not shown on screen` — o Flow **gera só o áudio falado**, sem queimar texto na imagem. A legenda é adicionada depois. Isso evita texto duplicado/torto gerado pela IA.

---

## 3. RECOMENDAÇÃO DE MODELO — Omni 1.2 Flash (padrão) · Veo 3.1 Lite (exceção)

> Contexto dez/2026: **Veo 3.1 Fast e Quality foram aposentados do Flow em 05/12/2026.** Sobraram **Omni 1.2 Flash** e **Veo 3.1 Lite**. A escolha real é só entre esses dois.

**→ USE Omni 1.2 Flash como modelo padrão para TODOS os clipes.** Motivos:
1. **Narração pt-BR:** fala mais natural, lip-sync mais limpo, multi-speaker — venceu em teste direto (104/106 palavras vs 102/106 do Veo; Veo ainda tem fala curta "em desenvolvimento"). Como este vídeo é narração-pesado, é decisivo.
2. **Custo:** ~8,5 créditos / clipe de 8s @1080p — **mais barato** que Veo 3.1 Lite (10 créditos/8s) E com mais resolução (Veo Lite trava em 720p).
3. **Resolução e duração:** até 1080p–4K e até 15s; dá margem pra respiro de 1s no fim de clipes-chave (gancho, payoff).
4. **Edit mode:** se um clipe sair quase bom, dá pra corrigir por texto sem regerar do zero — economiza crédito em caso de retake.
5. **Consistência visual:** Omni 1.2 ganhou da 1.1 em 62% vs 38% nos testes do Google — ajuda a travar o personagem em silhueta entre 16 clipes.

**→ Veo 3.1 Lite só como fallback pontual** se, num clipe específico de pura atmosfera sem fala (ex.: casa em chamas, Clipe 7), o Omni entregar movimento de fogo/fumaça pior. Nesse caso gere **sem áudio** no Veo e cole a narração/bed na edição. Não vale a pena para clipes falados.

**Estimativa de créditos (16 clipes @8s, Omni 1.2 Flash 1080p):** ~8,5 × 16 ≈ **136 créditos** no cenário ideal. Com margem realista de ~1,5 retake por clipe → orçar **~200–210 créditos**. (Veo Lite faria o mesmo por ~240+ e em 720p — pior e mais caro.)

**Dicas de produção no Flow:**
- Gere clipe a clipe (não "scene builder" encadeado) pra ter controle do punch-in e dos cortes secos ≤ regra do projeto.
- Mantenha a 1ª linha de STYLE **idêntica** em todos os clipes (trava o look).
- Para o gato, repita a descrição física exata toda vez (consistência de personagem).
- Gere em 1080p; o master vertical serve TikTok + Reels + Shorts.

---

## 4. PROMPTS CLIPE-A-CLIPE (prontos pra colar no Flow)

> Cada bloco: **corpo em inglês** (STYLE / TIMED ACTION / AUDIO / CONSTRAINTS) + **narração pt-BR exata**.
> Narração marcada `spoken exactly once, not shown on screen`. Clipe 1 = gancho.
> Todos: 9:16 vertical, ~8s, Omni 1.2 Flash, 1080p.

---

### CLIPE 1 — GANCHO (0–8s) · "a parede miou"
```
STYLE: Photoreal cinematic horror, 9:16 vertical, low-key high-contrast lighting, 16mm fine film grain, cold blue-black shadows with a single low amber lantern glow, shallow depth of field 35mm, subtle volumetric haze, 19th-century interior. Dread atmosphere.
TIMED ACTION: Close on a freshly plastered brick wall, pale wet cement still drying, in a dim stone cellar. Two shadowy police silhouettes with a lantern turn to leave, light sliding off the wall. 0–3s: they step toward the stairs, their lantern dimming. 4–5s: everything goes still and silent. 5–6s: a faint single scratch mark appears on the wet cement seam. 6–8s: slow push-in on the wall as a muffled cat's meow seems to come from INSIDE it; the lantern light trembles. Hold on the wall.
AUDIO: deep continuous bass drone, footsteps stopping abruptly, dead silence, then a single muffled cat meow from behind the wall, a sharp sting on the meow. Portuguese (Brazil) male narration, grave and low, spoken exactly once, not shown on screen: "A polícia ia embora. Então... a parede miou."
CONSTRAINTS: no gore, no blood, no body visible, no modern objects, no on-screen text, no watermark, keep faces hidden in shadow, photoreal only, no cartoon look.
```

---

### CLIPE 2 — recuo no tempo (8–16s)
```
STYLE: [mesma bíblia do Clipe 1] Photoreal cinematic horror, 9:16 vertical, low-key high-contrast, 16mm grain, cold blue-black shadows + single low amber lantern, shallow DoF 35mm, haze, 19th-century interior.
TIMED ACTION: Hard cut to a dim parlor. A man in his 30s, unshaven, worn dark coat, seen from behind in contre-jour silhouette, standing before a cold fireplace. 0–2s: his silhouette still, back to camera. 3–6s: very slow push-in, dust floating in the amber light. 6–8s: his shadow stretches long and unnaturally across the floor. Face never fully lit.
AUDIO: low bass drone, faint ticking, distant wind. Portuguese (Brazil) male narration, grave, spoken exactly once, not shown on screen: "Pra entender, a gente volta um pouco."
CONSTRAINTS: no gore, no modern objects, no on-screen text, no watermark, face hidden in shadow, photoreal only, no cartoon look.
```

---

### CLIPE 3 — ele amava animais (16–24s)
```
STYLE: [bíblia] Photoreal cinematic horror, 9:16 vertical, low-key high-contrast, 16mm grain, cold shadows + warm amber candlelight, shallow DoF 35mm, haze, 19th-century home.
TIMED ACTION: Candlelit corner of an old house with animals: a birdcage, a fishbowl, and a small monkey perched in shadow. 0–3s: slow pan across the dim menagerie, eyes catching light. 4–6s: the man's silhouetted hand gently reaches toward the cage. 6–8s: settle on the monkey's small glinting eyes in the dark.
AUDIO: soft warm drone, faint bird flutter, a single chain rattle. Portuguese (Brazil) male narration, grave, spoken exactly once, not shown on screen: "Ele amava animais. Tinha até um macaco."
CONSTRAINTS: no gore, no animal harm, no modern objects, no on-screen text, no watermark, photoreal only, no cartoon look.
```

---

### CLIPE 4 — Plutão, o gato preto (24–32s)
```
STYLE: [bíblia] Photoreal cinematic horror, 9:16 vertical, low-key high-contrast, 16mm grain, warm amber key light, deep black shadows, shallow DoF 35mm, haze.
TIMED ACTION: A large black cat, Plutão, matte dark fur, luminous yellow eyes, sitting regal on a wooden table in candlelight. 0–3s: the cat's glowing yellow eyes open and fix the camera, the only bright thing in frame. 4–6s: the man's silhouetted hand strokes the cat's back, the cat leans in. 6–8s: slow push to the cat's eyes glowing. Warm, calm, almost tender — the calm before.
AUDIO: warm low drone, a soft cat purr. Portuguese (Brazil) male narration, grave but softer here, spoken exactly once, not shown on screen: "Mas o favorito era Plutão: um gato preto, enorme."
CONSTRAINTS: no gore, no modern objects, no on-screen text, no watermark, keep the black cat with luminous yellow eyes consistent, photoreal only, no cartoon look.
```

---

### CLIPE 5 — a bebida (32–40s) · VIRADA DE TOM
```
STYLE: [bíblia] Photoreal cinematic horror, 9:16 vertical, low-key high-contrast, 16mm grain — here the warm amber DRAINS to cold sickly blue-green, shallow DoF 35mm, haze thickening.
TIMED ACTION: A dark glass liquor bottle catches the dying amber light on a table. 0–3s: the man's hand grips the bottle, his silhouette swaying. 3–5s: color temperature shifts from warm to cold and wrong as the candle gutters. 5–8s: his shadow on the wall warps and grows monstrous, no longer matching his body. Face still hidden.
AUDIO: the warm drone sours into a dissonant low tone, a glass clink, a heartbeat starting faint. Portuguese (Brazil) male narration, grave and colder, spoken exactly once, not shown on screen: "Aí veio a bebida. E ele virou outro."
CONSTRAINTS: no gore, no modern objects, no on-screen text, no watermark, face hidden in shadow, photoreal only, no cartoon look.
```

---

### CLIPE 6 — o olho do gato (40–48s) · VIOLÊNCIA SUGERIDA
```
STYLE: [bíblia] Photoreal cinematic horror, 9:16 vertical, cold low-key, 16mm grain, deep blacks, one trembling candle, shallow DoF 35mm, haze.
TIMED ACTION: SUGGESTED violence only, nothing explicit. 0–3s: the black cat's two glowing yellow eyes in the dark, uneasy. 3–5s: a menacing man's shadow rises over the cat; the candle flame leans. 5–6s: hard cut to black for a beat (the act happens off-screen in the cut). 6–8s: ONE of the cat's yellow eyes is now dark/closed, a single thin red glint of light where it was — the other eye still glows, terrified.
AUDIO: heartbeat, a sharp sting on the cut, a brief strained cat cry then silence. Portuguese (Brazil) male narration, grave, spoken exactly once, not shown on screen: "Bêbado, ele furou o olho do próprio gato."
CONSTRAINTS: STRICT — no gore, no blood spray, no wound detail, no visible injury, violence only implied by shadow and by the cut, no modern objects, no on-screen text, no watermark, photoreal only, no cartoon look.
```

---

### CLIPE 7 — o enforcamento (48–56s) · PURA SILHUETA (candidato a Veo Lite fallback)
```
STYLE: [bíblia] Photoreal cinematic horror, 9:16 vertical, cold blue moonlight exterior, heavy silhouette, 16mm grain, fog, shallow DoF 35mm.
TIMED ACTION: Fully in silhouette against a bruised blue night sky. 0–3s: a bare tree, a rope being thrown over a branch, the man's silhouette below. 4–6s: a small cat-shaped shadow is lifted — shown ONLY as a dark shape against the sky, never detailed, swinging gently. 6–8s: the shape goes still; fog drifts across. Restrained, mournful, not graphic.
AUDIO: cold wind, a creaking rope, a low mournful drone. Portuguese (Brazil) male narration, grave, spoken exactly once, not shown on screen: "Depois, o enforcou numa árvore."
CONSTRAINTS: STRICT — silhouette only, no detail on the animal, no gore, no blood, no modern objects, no on-screen text, no watermark, photoreal only, no cartoon look.
NOTE: se o movimento de corda/fumaça sair ruim no Omni, regerar ESTE clipe no Veo 3.1 Lite SEM áudio e colar narração/bed na edição.
```

---

### CLIPE 8 — a casa em chamas + a sombra na parede (56–64s)
```
STYLE: [bíblia] Photoreal cinematic horror, 9:16 vertical, violent orange-red firelight against black night, heavy smoke, 16mm grain, shallow DoF 35mm.
TIMED ACTION: 0–3s: the house engulfed in roaring orange flame against the black sky, embers rising. 4–5s: everything collapses except ONE standing wall. 5–8s: slow push-in on that lone surviving wall — a dark cat-shaped scorch mark / shadow is burned into its surface, as if branded. The only thing left.
AUDIO: roaring fire, crackling, collapsing timber, a deep ominous drone swelling. Portuguese (Brazil) male narration, grave, spoken exactly once, not shown on screen: "Naquela noite, a casa virou fogo. Sobrou uma parede... com a sombra de um gato."
CONSTRAINTS: no gore, no bodies, no modern objects, no on-screen text, no watermark, photoreal only, no cartoon look.
```
> Nota: funde os shots 7 e 8 do roteiro base numa fala só (cabe nos ~8s). Economiza 1 clipe.

---

### CLIPE 9 — o segundo gato (64–72s) · PLANTA O PAYOFF
```
STYLE: [bíblia] Photoreal cinematic horror, 9:16 vertical, low-key, warm dim tavern amber, 16mm grain, deep blacks, shallow DoF 35mm, haze.
TIMED ACTION: In a dim tavern corner, a black cat identical to Plutão, luminous yellow eyes. 0–3s: the cat emerges from shadow, eyes glowing. 4–6s: the man's silhouette freezes, recognizing it. 6–8s: slow push-in to the cat's chest — a single irregular WHITE patch of fur is faintly visible there (plant it subtly, do not resolve its shape yet).
AUDIO: uneasy low drone, a single cat meow, the man's sharp intake of breath. Portuguese (Brazil) male narration, grave, spoken exactly once, not shown on screen: "Ele achou outro gato idêntico. Só com uma mancha branca no peito."
CONSTRAINTS: no gore, no modern objects, no on-screen text, no watermark, keep the white chest patch subtle, photoreal only, no cartoon look.
```

---

### CLIPE 10 — a perseguição / o ódio (72–80s)
```
STYLE: [bíblia] Photoreal cinematic horror, 9:16 vertical, cold low-key, 16mm grain, deep blacks, single amber source, shallow DoF 35mm, haze.
TIMED ACTION: 0–3s: the man walks a dim hallway, his silhouette tense; the black cat with yellow eyes trails low behind him, always there. 3–6s: he glances back over his shoulder, eyes catching a sliver of light, jaw tight with hatred. 6–8s: the cat sits in the doorway behind him, yellow eyes locked on him, unmoving.
AUDIO: creeping drone, soft cat footfalls, the man's uneven breathing. Portuguese (Brazil) male narration, grave, rising unease, spoken exactly once, not shown on screen: "O bicho o seguia pra todo lado. E ele passou a odiá-lo."
CONSTRAINTS: no gore, no modern objects, no on-screen text, no watermark, keep cat's white chest patch, photoreal only, no cartoon look.
```

---

### CLIPE 11 — o porão / o tropeço (80–88s)
```
STYLE: [bíblia] Photoreal cinematic horror, 9:16 vertical, very dark cellar, single lantern from below, 16mm grain, deep blacks, shallow DoF 35mm, damp stone texture, haze.
TIMED ACTION: 0–3s: the man descends narrow cellar stairs, lantern swinging, shadows lurching on wet stone walls. 4–6s: the black cat darts and winds around his legs, the yellow eyes flashing. 6–8s: he stumbles, off-balance, the lantern light swings wildly — a spike of panic and rage. Face in harsh shadow.
AUDIO: heartbeat rising fast, lantern rattle, a stumble, a cat's hiss. Portuguese (Brazil) male narration, grave, tense, spoken exactly once, not shown on screen: "No porão, o gato se enroscou nas pernas dele."
CONSTRAINTS: no gore, no modern objects, no on-screen text, no watermark, photoreal only, no cartoon look.
```

---

### CLIPE 12 — o machado / a esposa (88–96s) · CORTE NO IMPACTO
```
STYLE: [bíblia] Photoreal cinematic horror, 9:16 vertical, very dark cellar, single low lantern, hard silhouette, 16mm grain, shallow DoF 35mm.
TIMED ACTION: SUGGESTED violence, cut on impact. 0–3s: the man's silhouette raises an axe overhead, lantern backlighting him, rage in the posture. 4–5s: a second silhouette — his wife — rushes into frame between him and the cat. 5–6s: HARD CUT TO BLACK at the moment of impact (nothing shown). 6–8s: black, then the lantern lies fallen and still on the stone floor, light flickering. No body, no blood.
AUDIO: heartbeat peaking, a sharp breathless gasp, a single heavy dull impact exactly on the cut to black, then dead silence. Portuguese (Brazil) male narration, grave, spoken exactly once, not shown on screen: "Ele ergueu o machado. A esposa entrou na frente."
CONSTRAINTS: STRICT — no gore, no blood, no body, no wound, impact only implied by cut-to-black and sound, no modern objects, no on-screen text, no watermark, photoreal only, no cartoon look.
```

---

### CLIPE 13 — ele a emparedou (96–104s)
```
STYLE: [bíblia] Photoreal cinematic horror, 9:16 vertical, very dark cellar, single lantern, 16mm grain, wet cement and brick texture, shallow DoF 35mm, haze.
TIMED ACTION: No body shown. 0–3s: the man's silhouette lays bricks into a recess in the cellar wall, trowel scraping wet cement. 4–6s: close on hands pressing a final brick, cement oozing. 6–8s: he steps back; a fresh pale rectangle of new plaster on the dark wall, sealed. He wipes his hands, silhouette still.
AUDIO: trowel scrapes, wet cement slaps, brick thuds, a low guilty drone. Portuguese (Brazil) male narration, grave, hollow, spoken exactly once, not shown on screen: "Morreu sem um grito. Ele a emparedou ali mesmo."
CONSTRAINTS: no gore, no body, no blood, no modern objects, no on-screen text, no watermark, face hidden, photoreal only, no cartoon look.
```

---

### CLIPE 14 — a polícia / o miado (104–112s) · VOLTA AO GANCHO
```
STYLE: [bíblia] Photoreal cinematic horror, 9:16 vertical, low-key, two lanterns, 16mm grain, deep blacks, shallow DoF 35mm, haze.
TIMED ACTION: Callback to Clip 1. 0–3s: two police silhouettes with lanterns turn to leave the cellar, light sliding off the fresh wall. 3–5s: the man's silhouette watches, almost relieved. 5–6s: dead silence. 6–8s: a single clear muffled MEOW rises from inside the sealed wall; the police freeze, one slowly leans an ear to the plaster. Tight on the wall.
AUDIO: footsteps stopping, total silence, then a single piercing muffled meow from inside the wall, a cold sting. Portuguese (Brazil) male narration, grave, dread, spoken exactly once, not shown on screen: "A polícia quase foi embora... aí a parede miou."
CONSTRAINTS: no gore, no body, no modern objects, no on-screen text, no watermark, faces hidden, photoreal only, no cartoon look.
```

---

### CLIPE 15 — PAYOFF FINAL (112–120s) · a mancha-caveira
```
STYLE: [bíblia] Photoreal cinematic horror, 9:16 vertical, low-key, single harsh lantern from the opening, 16mm grain, deep blacks, shallow DoF 35mm, drifting dust.
TIMED ACTION: The reveal. Nothing graphic. 0–2s: a pickaxe breaks a hole in the fresh wall, dust pouring out. 2–5s: inside the dark cavity, two luminous yellow eyes open — the black cat is alive, perched atop a shrouded shape (a covered form, NOT a visible body). 5–8s: slow push-in to the cat's chest — the white patch has resolved into an unmistakable SKULL shape, glowing pale in the lantern light. Final hold on the skull-patch, then cut to black.
AUDIO: crumbling plaster, a rising dread drone, a single long cat meow, a final hard sting, then silence. Portuguese (Brazil) male narration, grave, final, spoken exactly once, not shown on screen: "Lá dentro: o corpo. E o gato. Com a mancha branca em forma de caveira."
CONSTRAINTS: STRICT — no gore, no blood, no visible body (shrouded shape only), no modern objects, no on-screen text, no watermark, the white chest patch MUST read as a skull, photoreal only, no cartoon look. Hold the final frame for the cover/thumbnail.
```

---

## 5. NOTAS DE MONTAGEM E PUBLICAÇÃO

- **Duração total:** 15 clipes × ~8s ≈ **~120s**. É longo pra Shorts/Reels de alta retenção. **Recomendo cortar para ~60–75s** para o master viral: fundir/eliminar Clipes 2 (recuo) e 3 (menagerie) é o corte mais seguro — a história aguenta ir direto de Plutão (Clipe 4) ao payoff. Guardar a versão longa pra YouTube.
- **Ordem de corte na timeline:** cortes SECOS entre clipes (sem transição fofa). Punch-in já vem dentro de cada clipe.
- **Cover/thumbnail:** frame final do Clipe 15 (mancha-caveira nos olhos amarelos no breu) OU o frame da parede do Clipe 1 com legenda "A PAREDE MIOU". Ambos param o dedo.
- **Legenda:** adicionada na edição (word-by-word TikTok bold, fora da UI). Palavras em vermelho: MIOU · PLUTÃO · MACHADO · CAVEIRA.
- **Bed de áudio:** o Flow já entrega drone/SFX/narração por clipe; na edição unifique o drone contínuo entre cortes pra não "pulsar" o volume a cada clipe. Mantenha o batimento cardíaco subindo dos Clipes 10→12 e o silêncio-antes-do-miado nos Clipes 1 e 14.
- **Áudio falado:** confira que a IA falou a narração UMA vez e não queimou texto na imagem (constraint `not shown on screen`). Se vazar texto, use o edit mode do Omni pra remover.

## 6. CHECKLIST DE APROVAÇÃO (antes de publicar)
- [ ] Clipe 1 prende em 2s? (parede + silêncio + miado = sim)
- [ ] Rosto do homem NUNCA totalmente iluminado em nenhum clipe? (consistência + terror)
- [ ] Gato preto com olhos amarelos consistente em todos os clipes?
- [ ] Mancha branca no peito plantada no Clipe 9 e pagando como caveira no Clipe 15?
- [ ] Zero gore/sangue/corpo visível? (silhueta e corte fazendo o trabalho)
- [ ] Legenda legível no mudo e fora da UI (terço central-baixo)?
- [ ] Nenhum objeto moderno / nenhum texto gerado pela IA vazando em quadro?
- [ ] Master 9:16 1080p serve TikTok + Reels + Shorts?
