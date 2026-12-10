# Roteiro 01 — O Gato Preto (versão FLOW / text-to-video)

- **Projeto:** horror-suspense · **Produção:** Google Flow (text-to-video) · **Formato:** 9:16 vertical
- **Voz:** narração pt-BR grave e contida (TTS ou locução) · **Legenda:** TikTok bold, 1 linha por clipe
- **Fonte:** inspirado em "The Black Cat", Edgar Allan Poe (domínio público)
- **Estrutura:** 6 clipes de ~8s = **~48s** (dentro de 40–55s). Um micro-evento por clipe.
- **Gancho/punchline (0–3s):** `"Ele emparedou a esposa. No quinto dia, a parede chorou."`
- **Open loop:** o que fez o som dentro da parede? → **pago no clipe 6** (o gato vivo, mancha em forma de caveira).

---

## Por que este gancho (e não "A parede miou")

"A parede miou" é bom, mas "miou" entrega cedo demais que é o GATO — mata metade da curiosidade.
"A parede **chorou**" é mais perturbador e ambíguo: pode ser a esposa, pode ser outra coisa — o cérebro
precisa continuar pra descobrir. E já planta o crime (emparedou a esposa) no primeiro segundo, que é a
imagem mais chocante da história. O "quinto dia" dá concretude (específico > genérico) e implica tempo
passando com um corpo na parede. A revelação de que era o GATO fica guardada pro final.

---

## Sequência clipe a clipe

Cada clipe tem: **Narração EXATA** (a voz/legenda), **Visual** (1 frase do que acontece) e o **Prompt Flow**.

### Clipe 1 — HOOK (0–8s)
- **Narração:** "Ele emparedou a esposa. No quinto dia, a parede chorou."
- **Visual:** câmera lenta aproximando de uma parede de tijolos recém-cimentada num porão escuro; uma única rachadura surge e escorre uma linha úmida.
- **Prompt Flow (EN):** `Vertical 9:16. Slow dolly-in toward a freshly cemented brick wall in a dim, damp Victorian cellar. A single hairline crack appears; a thin wet line trickles down the mortar. Flickering candlelight, deep shadows, cold blue-grey palette, grainy horror film look, volumetric dust. No gore. Ominous, suggestive. 8s.`

### Clipe 2 — SETUP (8–16s)
- **Narração:** "Ele amava os bichos. Até a bebida chegar."
- **Visual:** mesmo homem, antes, afagando um enorme gato preto na penumbra; a mão fecha e derruba lentamente uma garrafa.
- **Prompt Flow (EN):** `Vertical 9:16. A quiet man in 1840s clothing gently petting a large black cat on his lap by candlelight, warm tones. Mid-shot, his expression hardens; his hand tightens and a wine bottle on the table tips over. Palette drains from warm to cold. Cinematic, grainy, shallow depth of field. 8s.`

### Clipe 3 — VIRADA (16–24s)
- **Narração:** "Numa noite, ele machucou o próprio gato. E a casa pegou fogo."
- **Visual:** silhueta do homem erguendo a mão contra o gato encolhido (corte no gesto, sem sangue); a imagem vira para uma casa em chamas à noite.
- **Prompt Flow (EN):** `Vertical 9:16. Backlit silhouette of a drunk man raising his hand toward a cowering black cat, cut on the motion — no violence shown. Hard match-cut to a Victorian house fully engulfed in orange flames against a black night sky, embers rising. Dramatic, horror cinematic, high contrast. No gore. 8s.`

### Clipe 4 — PONTE / NOVO GATO (24–32s)
- **Narração:** "Sobrou um gato idêntico. Com uma mancha branca no peito."
- **Visual:** nos escombros, um segundo gato preto idêntico aparece encarando a câmera; luz revela uma mancha branca no peito.
- **Prompt Flow (EN):** `Vertical 9:16. Among charred ruins at dawn, an identical black cat steps forward and stares into the lens. A shaft of grey light reveals a pale white patch on its chest. Eerie, still, mist drifting, desaturated horror palette, slow push-in. 8s.`

### Clipe 5 — CLÍMAX (32–40s)
- **Narração:** "O gato o perseguia. No porão, ele ergueu o machado — e errou o alvo."
- **Visual:** porão; o gato se enrosca nas pernas do homem, ele tropeça e ergue um machado em silhueta; um vulto da esposa entra na frente e a tela corta no impacto.
- **Prompt Flow (EN):** `Vertical 9:16. Dim cellar. A black cat weaves between a man's legs; he stumbles and raises an axe in silhouette. A woman's figure steps into frame; hard cut to black on impact — no blood, no body shown. Candle gutters out. Tense, suggestive horror, deep shadows. No gore. 8s.`

### Clipe 6 — PAYOFF / CAVEIRA (40–48s)
- **Narração:** "A polícia bateu na parede. Lá dentro, o gato. Com a mancha em forma de caveira."
- **Visual:** mãos de policiais abrem a parede de tijolos; dentro, o gato preto vivo encara a câmera e a mancha branca no peito resolve em forma nítida de caveira. Hold final.
- **Prompt Flow (EN):** `Vertical 9:16. Police hands pry bricks from the cellar wall. Inside the dark cavity, the black cat's glowing eyes appear; a beam of light hits its chest and the white patch resolves into an unmistakable skull shape. Final slow push-in and hold. Chilling reveal, grainy horror, cold palette. No gore. 8s.`

---

## Áudio
- Narração grave, lenta, contida — acelera levemente nos clipes 5–6.
- Bed: drone grave contínuo; batida cardíaca subindo no clipe 5; impacto seco (abafado) no corte do 5; miado + silêncio no 6; sting final na revelação da caveira.

## Notas de tom e produção
- Terror **sugerido**: silhuetas, cortes no impacto, nada gráfico — mais forte e seguro pra monetização.
- Transições fortes entre clipes (match-cut fogo→escombros no 3→4; corte seco no preto no 5→6) pra disfarçar as emendas de 8s do Flow e manter ritmo.
- Consistência: fixe no prompt "large black cat", "1840s Victorian", paleta "cold blue-grey / desaturated" em TODOS os clipes pra o Flow não variar o gato/cenário entre gerações.
- Se o Flow devolver clipe fraco, regenere SÓ aquele clipe (o roteiro é modular por clipe).
- Se precisar encurtar pra ~40s: o clipe 4 pode ser fundido ao 6 (cortar a ponte), mas perde o "gato idêntico" — recomendo manter.
```
