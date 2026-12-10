# Bíblia de Personagem — "O Gato Preto" (horror-suspense)

> **Dono:** character-designer. **Escopo:** identidade visual dos personagens (rosto, cabelo, olhos, pele, barba, idade, porte, marcas, ROUPA) e as âncoras verbatim que entram em TODO prompt de clipe.
> **Não duplica** a bíblia visual do diretor-de-arte (paleta/luz/lente/textura/época) nem a bíblia de ambientes do environment-designer (locações/props/anacronismo). Este arquivo **soma**: onde a direção diz "como o mundo se parece", este diz "quem são as pessoas/bichos dentro dele".
> Base: roteiro final `scripts/01-o-gato-preto-FLOW-FINAL.md` + frames aprovados (`renders/flow-clips/*`, `renders/seedance-clips/*`). Lições: `.claude/agents/LEARNINGS.md` §2, §6, §1b, §1c.

---

## Como usar esta bíblia (regra de ouro)

1. Em CADA prompt de clipe, cole a **âncora verbatim** do(s) personagem(ns) que aparecem — IDÊNTICA, palavra por palavra. A âncora congelada é o que trava a identidade entre gerações (o modelo varia rosto/pelo clipe a clipe; a âncora é a correção — LEARNINGS §6).
2. A âncora de personagem entra JUNTO do `STYLE` (bíblia visual do diretor) e do `SETTING` (bíblia de ambientes), não no lugar deles.
3. **Regra que trava o HOMEM:** rosto SEMPRE na sombra / contraluz / half-lit, em TODOS os clipes — inclusive interiores calmos (2 e 3). Foi a violação disso nos clipes 2/3 do 1º corte que o transformou em "dois atores diferentes" (LEARNINGS §6). A silhueta/half-lit trava a identidade E assusta mais.
4. **Referência de imagem (consistência forte):** sempre que o gerador suportar, trave UMA imagem de referência congelada por personagem e rode **image-to-video** (`--image`) em vez de text-to-video puro. Ver seção "Referências de imagem" no fim.

---

## 1. O HOMEM (protagonista) — âncora `CHARACTER (man)`

### Descrição travada
- **Idade aparente:** 30s (começa ~30–33 sóbrio e cuidado; degrada para ~mid-30s desgastado pela bebida ao longo do arco). A degradação é de ESTADO (olhar, higiene, postura), NÃO de rosto — é o MESMO homem.
- **Rosto:** anguloso, maçãs do rosto marcadas, mandíbula forte e angulosa, nariz reto, testa com vincos de tensão quando franze. Expressão default: contida, carregada, olhar baixo.
- **Cabelo:** castanho-escuro quase preto, ondulado, com volume, **repartido de lado e penteado para trás**, comprimento médio (chega à gola / orelhas), levemente despenteado/oleoso quando bêbado. NÃO grisalho, NÃO careca, NÃO raspado, NÃO loiro.
- **Olhos:** escuros (castanho-escuros), encovados, olheiras leves. Olhar intenso.
- **Pele:** clara, levemente avermelhada/áspera pela bebida nos clipes tardios; barba por fazer sombreando o queixo e maçãs.
- **Barba:** **stubble / barba por fazer** curta e irregular (nunca barba cheia, nunca totalmente barbeado). Costeletas vitorianas curtas.
- **Porte:** altura média-alta, magro-enxuto, ombros que encurvam quando a culpa/raiva bate; anda com micro-instabilidade de bêbado nos clipes de violência.
- **Marcas distintivas:** nenhuma cicatriz facial (manter rosto "limpo" pra não gerar drift) — a assinatura dele é a **sombra no rosto**, não uma marca.

### ROUPA (1840s vitoriano, surrada)
- **Casaco escuro surrado / frock coat** de lã grafite-quase-preto, gola alta, puído nas bordas — a peça-assinatura.
- Por baixo: **colete (waistcoat) escuro** com fileira de botões (visível na silhueta do porão) + camisa de gola alta e **gravata/cravat ou stock escuro** amarrado no pescoço.
- Nos clipes de trabalho/violência: mangas de camisa claras arregaçadas (bege/off-white), colete escuro por cima.
- **CHAPÉU:** nos clipes de silhueta (porão/machado), **cartola / top hat vitoriano preto** — ajuda a esconder o rosto e trava a silhueta (ver frame clipe 6). Em interiores calmos, sem chapéu, mas **rosto sempre na sombra**.
- Calças escuras de lã, botas de couro gastas. Tudo gasto, sem brilho, sem nada moderno.

### NEGATIVOS (o que o homem NÃO é)
`NOT young clean-shaven, NOT grey-haired, NOT bald/shaved head, NOT blond, NOT fully bearded, NOT modern clothing, NO glasses, NO visible facial scar, NO fully-lit face, never two different actors — SAME man every clip, face always in shadow/half-lit/backlit.`

### Âncora verbatim — colar IDÊNTICA em todo prompt com o homem
```
CHARACTER (man): the SAME man in every shot — a gaunt Victorian man in his 30s, 1840s, strong angular jaw with short dark unshaven stubble, dark-brown nearly-black wavy hair swept back and side-parted to collar length, dark deep-set eyes, pale weathered skin, wearing a worn dark charcoal high-collar frock coat over a dark buttoned waistcoat, high-collar shirt and dark cravat (black top hat in silhouette/cellar shots); his FACE IS ALWAYS KEPT IN SHADOW — backlit, silhouetted or half-lit (one side raked by candle/lantern, the other in deep shadow), NEVER fully lit. Same identity, same face, same hair, same coat in every clip.
```

---

## 2. PLUTÃO / O GATO — âncora `CHARACTER (cat)`

> Dois gatos na história são VISUALMENTE IDÊNTICOS (é o ponto do Poe: o 2º gato parece o 1º voltando). A única diferença do 2º é a **mancha branca no peito** — que segue a regra dos 3 tempos abaixo. Use a MESMA âncora de aparência para ambos; o que muda clipe a clipe é só o estado da mancha.

### Descrição travada
- **Espécie/porte:** gato preto **grande**, encorpado, shorthair doméstico, cauda longa — não filhote, não magricela. Porte imponente.
- **Pelo:** preto **fosco/opaco** (matte, nada lustroso), levemente empoeirado/áspero, aspecto "de rua" nos clipes de escombros. Lê quase cinza-carvão na penumbra, nunca marrom.
- **OLHOS:** **amarelos luminosos** (âmbar-ácido), redondos, grandes — o ÚNICO ponto brilhante no breu, a assinatura de cor do vídeo (LEARNINGS §2: "um acento de cor como âncora no breu guia o olhar"). Pupila vertical. Essa cor é lei: NUNCA verdes, azuis ou alaranjados — **amarelo luminoso** sempre.
- **Rosto/detalhes:** focinho curto, orelhas eretas, **vibrissas (whiskers) claras/prateadas longas e visíveis** contra o pelo preto (aparecem em todos os frames aprovados — mantê-las).
- **Expressão:** quase imperturbável, estática, olhar fixo na lente (sobrenatural). A quietude do gato é a "atuação" — especialmente no reveal final.

### A MANCHA BRANCA (payoff em 3 tempos) — REGRA CRÍTICA (LEARNINGS §2)

> **SUBSTÂNCIA (crave sempre):** a mancha é **PELO BRANCO** crescendo na pelagem preta do gato — um **padrão natural de pelagem / marca de nascença**, CHAPADO no peito, parte do próprio pelo. NÃO é uma caveira óssea de verdade, NÃO é um crânio/osso 3D, NÃO é um objeto/prop sobre o peito, NÃO é adesivo/emoji. É PELO em forma de caveira (tipo mancha de vaca/Rorschach, só que caveira). Em inglês nos prompts: `a natural patch of WHITE FUR growing in the cat's black coat, flat against the chest, shaped like a skull — a coat marking/birthmark, NOT a real bone skull, NOT a 3D skull object or prop, NOT a sticker`.
> **A FORMA DE CAVEIRA SÓ APARECE NO CLIPE 9** (gato descoberto dentro da parede). ANTES disso a mancha NUNCA é/sugere caveira — ela só **cresce e parece mudar de forma** (inquietante, instável). Não revelamos a caveira cedo; se a caveira aparecer antes, QUEIMA o reveal. Cada tempo tem **textura/nitidez/forma diferentes**.

| Tempo | Clipe | Estado da mancha | Palavras-chave no prompt |
|---|---|---|---|
| **1 — planta SUTIL** | 4 | Mancha branca pálida, **fraca e sem forma** no peito. Só um borrão claro. NÃO resolver nenhuma forma. | `a faint pale white patch on its chest, SUBTLE and unformed, do NOT resolve any shape` |
| **2 — CRESCE e muda** | 5 | A mancha **cresce, se mexe e PARECE MUDAR DE FORMA** — maior que no clipe 4, instável e inquietante, cinza-esbranquiçado doentio, vista pelos olhos bêbados/apavorados dele. **NÃO forma caveira nem contorno de caveira — nenhuma forma reconhecível ainda.** Só um borrão branco crescendo e inquieto. | `the dull sickly grey-white chest patch GROWS and seems to shift and change shape, larger than before, restless and unsettling — but it must NOT form, resolve or even suggest a skull or any skull outline; NO recognizable shape yet, just a growing, unstable white patch` |
| **3 — REVEAL (caveira) — ÚNICA vez** | 9 | O **PELO BRANCO do peito** resolve num **formato nítido de caveira, de bordas definidas**, batido pela luz do lampião — a 1ª e ÚNICA vez que vira caveira, no momento em que o gato é descoberto na parede. É pelagem branca em forma de caveira (não um crânio de verdade). Última imagem (freeze-frame). | `the patch of WHITE FUR on its chest resolves into an unmistakable skull SHAPE formed by the white fur itself — a crisp, bright, sharp-edged skull-shaped coat marking, flat against the chest, lit by the lantern beam. This is the FIRST and ONLY time the mark reads as a skull. It is WHITE FUR in a skull shape — NOT a real bone skull, NOT a 3D skull object or prop on the chest, NOT a sticker.` |

Regra verbal pra travar: nos clipes 4–5 o CONSTRAINTS diz explicitamente que a mancha **não pode formar nem sugerir caveira** (nenhuma forma reconhecível) — a caveira é reservada só pro clipe 9. No clipe 9 o prompt diz "the first and only time the mark reads as a skull".

### NEGATIVOS (o que o gato NÃO é)
`NOT green/blue/orange eyes (eyes are LUMINOUS YELLOW only), NOT a kitten, NOT skinny/scrawny, NOT brown/glossy fur (matte black), NOT a longhair/fluffy breed, NO collar, NO visible on-screen animal death, NO cartoon/cute look. The chest skull is always a WHITE-FUR COAT MARKING (fur), NEVER a real bone skull, NEVER a 3D skull object/prop/bone on the chest, NEVER a sticker/emoji. In Clips 4-5 the chest mark must NOT form, resolve or even suggest a skull or skull outline — NO recognizable shape; the skull shape appears in Clip 9 ONLY (when the cat is found in the wall).`

### Âncora verbatim — colar IDÊNTICA em todo prompt com o gato
```
CHARACTER (cat): a large black shorthair cat with matte dusty black fur (reads charcoal in shadow, never brown), LUMINOUS YELLOW eyes (amber-yellow, round, vertical pupil — the single bright accent in the dark), long pale silver whiskers clearly visible against the black fur, short muzzle, erect ears, imposing build, utterly still and staring into the lens. Same cat identity in every clip. [CHEST MARK = a WHITE-FUR coat marking (natural fur pattern, flat on the chest, NOT a real bone skull / NOT a 3D object / NOT a sticker). Per clip: Clip 4 = faint unformed pale white-fur patch (no shape); Clip 5 = the patch GROWS and seems to shift/change shape, unstable — but forms NO skull and NO skull outline (no recognizable shape yet); Clip 9 = crisp bright-white sharp-edged skull-SHAPED white-fur marking reveal — the FIRST and ONLY time it reads as a skull.]
```

---

## 3. Personagens secundários (consistência mínima)
- **A esposa:** vulto feminino 1840s, vestido escuro longo, touca/cabelo preso. NUNCA mostrada ferida/morta — só silhueta/vulto coberto (LEARNINGS §2, violência sugerida). Aparece no clipe 6 (entra na frente) e como forma amortalhada nos clipes 7/9. Sem rosto detalhado (não é âncora de identidade — é vulto).
- **Policiais (clipes 8–9):** 2–3 figuras com uniforme/sobretudo vitoriano 1840s e lampiões. Sem rosto-âncora; existem pra reação (congelar, virar o lampião). Detalhes de uniforme/época = bíblia de ambientes.

---

## 4. Referências de imagem (consistência forte — image-to-video)
> Jeito mais robusto de travar o rosto do homem e o gato. Onde o gerador aceita `--image`, use I2V em vez de T2V puro.

- **Frames de referência JÁ aprovados para congelar** (fonte verbatim destas descrições):
  - **Homem (face canônica):** `renders/flow-clips/02-bichos-bebida.mp4` (~5s) — melhor retrato frontal do rosto/cabelo/roupa. NOTA: neste frame o rosto está iluminado (é a tomada de referência de IDENTIDADE, não o look de produção — em produção o rosto vai pra sombra).
  - **Homem (silhueta de produção):** `renders/flow-clips/05-porao-machado.mp4` — cartola + colete + silhueta, o look "travado" que não dá drift.
  - **Gato (corpo + mancha tempo 1):** `renders/flow-clips/04-gato-identico.mp4`.
  - **Gato (caveira tempo 3 / reveal):** `renders/flow-clips/08-revelacao-caveira.mp4` — a caveira cristalina de referência.
- **Fluxo recomendado:** extrair o frame-retrato → (opcional) gerar um turnaround/retrato limpo via `generators/apimart-image.mjs` ou gerador de imagem → passar como `--image` no I2V (Veo 3.1 Lite / Kling / Seedance / Grok aceitam imagem — LEARNINGS §4). Para o HOMEM, mesmo em I2V, manter a instrução de rosto-na-sombra no prompt (a referência trava a identidade, a sombra trava o drift entre clipes).
- Recomendação de gerador para terror (custo-benefício): **Veo 3.1 Lite via kie.ai** ($0,15/clipe, I2V, áudio nativo) — LEARNINGS §4.

---

## 5. Alinhamento com as outras bíblias (não duplicar, somar)
- **Diretor-de-arte (bíblia visual / `STYLE`):** dono de paleta, luz low-key/alto-contraste, lente ~35mm, grão 16mm, textura, época. A regra "rosto na sombra" é compartilhada — aqui ela é aplicada à IDENTIDADE do homem; lá é princípio de iluminação. Alinhado com LEARNINGS §2/§6.
- **Environment-designer (bíblia de ambientes / `SETTING`):** dono das locações (porão, sala, escombros, parede cimentada), props (lampião, vela, machado, tijolos/cal) e do veto a anacronismo. A ROUPA 1840s dos personagens aqui deve bater com a época que eles travam — qualquer conflito, alinhar com eles.
- **Roteirista:** reação explícita do personagem por clipe (LEARNINGS §1c) é dele; aqui só garanto que a reação é lida no MESMO rosto/corpo travado.

## 6. Checklist de consistência de personagem (QC por clipe)
- [ ] Âncora `CHARACTER (man)` e/ou `CHARACTER (cat)` colada verbatim, idêntica?
- [ ] Rosto do homem na sombra/half-lit/backlit — em TODOS os clipes (inclui 2 e 3)?
- [ ] Mesmo cabelo (castanho-escuro ondulado pra trás), mesma barba por fazer, mesmo casaco escuro — sem virar "outro ator"?
- [ ] Gato preto grande, pelo fosco, **olhos amarelos luminosos**, whiskers claros — consistente nos 9 clipes?
- [ ] Mancha no tempo certo: sutil (4) → omen borrado (5) → caveira cristalina (9), sem queimar o payoff?
- [ ] Nenhum anacronismo na roupa; nada moderno em quadro?
