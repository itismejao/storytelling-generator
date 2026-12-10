# Bíblia de Ambientes — "O Gato Preto" (horror-suspense)

> **Dono:** environment-designer. **Trava:** ONDE e QUANDO a história acontece — época, paleta/luz, cada locação recorrente (arquitetura/materiais/texturas) e os props-chave, pra que o MESMO lugar pareça o MESMO em todo clipe e em toda regeração.
> **Base:** roteiro `scripts/01-o-gato-preto-FLOW-FINAL.md` (9 clipes) + inspeção dos frames renderizados (`renders/veo-clips/*`, `renders/seedance-clips/*`, `renders/frames/*`). Fonte: "The Black Cat", E.A. Poe (domínio público).
> **Como usar:** cole o bloco `SETTING` da locação do clipe LOGO ABAIXO do bloco `STYLE` do art-director e do bloco `CHARACTER` do character-designer. Ordem no prompt: **STYLE (arte) → CHARACTER (personagem) → SETTING (este doc) → TIMED ACTION → REACTION → AUDIO → CONSTRAINTS.**
> **Não duplicar a bíblia visual.** Paleta/luz/lente/grão/época são do art-director (bloco `STYLE` no topo do FINAL). Aqui só o que é de AMBIENTE: época como regra dura, e a descrição física fixa de cada lugar/prop. Onde houver sobreposição, este doc SOMA (materiais, arquitetura), não repete a direção de fotografia.

---

## 0. REGRAS DURAS (valem em todos os clipes)

### 0.1 Época — 1840s vitoriano (regra dura, zero exceção)
Nada moderno em quadro. Lista de proibição verbatim (cole no CONSTRAINTS quando o clipe tiver risco):

```
ERA LOCK (1840s Victorian): no modern objects of any kind — no electric light/bulbs/wiring/switches, no plastic, no glass windows with modern frames, no modern bricks/cinder-blocks/concrete-block, no power tools, no modern clothing/zippers/sneakers, no printed labels/barcodes, no vehicles, no phones, no plastic buckets/tools. Period-correct only: tallow/wax candles, oil lanterns, hand tools (trowel, axe), hand-made clay bricks, lime mortar, timber, cast iron, burlap/hessian, wool/linen clothing.
```

- **Materiais de época que vendem o período:** tijolo de barro feito à mão (irregular, cor terracota desbotada), argamassa/cal cinza fresca aplicada à mão, pedra bruta, madeira envelhecida, ferro fundido (lampião), estopa/juta (mortalha), cera/sebo (vela). 
- **Iluminação SÓ por fogo:** vela e lampião a óleo são as ÚNICAS fontes em quadro. Nunca uma fonte que leia como elétrica/moderna.
- **Polícia (clipe 8/9):** uniforme vitoriano 1840s — casaca escura, cartucheira/correias cruzadas no peito, cartola/chapéu alto de constable, lampião de mão a óleo. Nunca farda/boné/lanterna moderna. (Detalhe de figurino é do character-designer; aqui trava-se o lampião e a época.)

### 0.2 Paleta + luz (ALINHADO com o art-director — ver `STYLE` no FINAL; NÃO duplicar, referenciar)
A direção de fotografia é do art-director. Resumo-ponte pra o ambiente ler consistente:
- **Low-key, alto contraste, chave única dura.** Negro carvão dominante; muita queda pra sombra; vinheta natural.
- **Âmbar baixo de vela/lampião = ÚNICO calor** em quadro. Tudo que não é tocado pela chama cai pra **cinza-azulado frio dessaturado**.
- **Grão de filme 16mm fino, halation leve nas luzes quentes, bruma/haze volumétrica.** Materiais sempre envelhecidos/úmidos.
- **Exteriors (ruínas, casa):** luz fria de amanhecer/noite; o fogo (clipe 3) é a exceção quente (laranja/vermelho-ferrugem).
> Qualquer ajuste de paleta/lente pede alinhamento com o art-director — este doc não é a fonte da fotografia.

### 0.3 Formato
9:16 vertical 1080p. Sujeito/ação no terço central. Nada crítico nos 15% do topo nem nos 25% da base (UI das plataformas).

---

## 1. LOCAÇÕES RECORRENTES (cada uma = âncora congelada)

> Convenção: **IDs de continuidade** entre parênteses. A mesma locação tem SEMPRE os mesmos materiais, cor, arquitetura e props. Se um clipe for regerado, cola-se o MESMO `SETTING`.

---

### LOC-A · A PAREDE RECÉM-CIMENTADA  — *ponto de continuidade CRÍTICO: clipe 1 = clipe 7 = clipe 9*
O nicho de tijolo onde o corpo é emparedado. É o MESMO pedaço de parede em três tempos: **clipe 7** = sendo construída; **clipe 1** = recém-selada, intacta (o gancho); **clipe 9** = arrombada pela polícia. Tem que ler como o mesmo lugar.

**Arquitetura/materiais fixos:**
- Parede de **tijolo de barro feito à mão**, cor terracota/ferrugem desbotada, faces irregulares e porosas, algumas tijolas lascadas. Fiadas levemente tortas (trabalho manual, não industrial).
- **Argamassa/cal cinza FRESCA** entre os tijolos — cinza-úmido escuro, aplicada à mão com colher de pedreiro, textura grossa e irregular transbordando das juntas; onde fresca, brilha úmida; nunca cal branca seca industrial.
- O nicho/reentrância fica numa parede de **pedra bruta + tijolo** do porão (ver LOC-B); dentro, uma **forma vertical coberta por mortalha de estopa/juta** (burlap/hessian) — vulto, NUNCA corpo visível.
- Recém-construída = **SECA e sólida** na superfície (a "parede que chora" é ÁUDIO; a parede não escorre água — ver drift D-1).

**Props em quadro:** lampião a óleo pendurado (clipe 7) OU vela baixa na base (clipe 1); colher de pedreiro, tijolos soltos e balde de cal (clipe 7); no clipe 9 os tijolos arrancados viram entulho (cacos de tijolo + pó de cal) na base do nicho.

**SETTING verbatim — clipe 1 (parede recém-selada, intacta):**
```
SETTING (LOC-A, sealed wall): 1840s Victorian cellar. A freshly sealed niche in a wall of hand-made clay bricks (irregular, faded terracotta, some chipped) with thick FRESH grey lime mortar hand-troweled between the courses — the surface DRY and solid, recently built, slightly uneven hand-laid courses. Set into a rough stone-and-brick cellar wall. A single low candle at the base is the only warm light; cold blue-grey falls into shadow around it; damp stone, drifting dust, haze. No person — the wall is the subject.
```

**SETTING verbatim — clipe 7 (construindo o emparedamento):**
```
SETTING (LOC-A, bricking up): the SAME 1840s cellar niche mid-construction. Hand-made clay bricks (irregular terracotta) laid course by course; FRESH wet grey lime mortar troweled thick and oozing from the joints; a burlap/hessian-shrouded upright form stands in the recess behind the rising wall (covered shape only, NO visible body). A period oil lantern (cast iron, warm amber flame) hangs at upper right as the single light source; rough stone-and-brick around; cold shadow, damp, haze.
```

**SETTING verbatim — clipe 9 (arrombada, reveal):**
```
SETTING (LOC-A, broken open): the SAME wall now torn open — a ragged dark cavity punched through the hand-made clay bricks, broken terracotta bricks and grey lime-mortar dust spilling out as rubble at the base. Inside the black cavity, atop a burlap-shrouded upright form (covered shape only, NO visible body). A single harsh oil-lantern beam from frame edge; deep blacks, drifting plaster dust, haze. Same cellar stone-and-brick around the niche.
```

**Nota de referência (image-to-video):**
- **Trave UMA imagem-mestra da parede** e derive as três do mesmo plate, pra travar textura/cor do tijolo e da cal. Base disponível: `renders/_build/art/bg-wall.png` (o fundo-parede do build local) e o frame real do gancho `renders/frames/f-hook.png` / `renders/veo-clips/01.mp4`. Para o reveal, `renders/seedance-clips/frame-09-skull.png`.
- Fluxo recomendado: gerar a parede do **clipe 7 primeiro** (construção) → extrair o frame final (parede inteira) → usar esse frame como **imagem de referência i2v** para o clipe 1 (mesma parede selada) → danificá-la digitalmente (ou gerar) pro clipe 9. Veo/Kling/Seedance/Grok aceitam `--image`. Isso é o que impede o tijolo de "virar outra parede" entre os três clipes.

---

### LOC-B · O PORÃO (cellar) — clipes 6, 7, 8, 9 (e o ambiente do 1)
O palco do crime e da revelação. Abóbada de pedra úmida, lampião a óleo como única luz.

**Arquitetura/materiais fixos:**
- **Teto em abóbada de berço (barrel vault) de pedra bruta** — arco de pedra irregular por cima, musgo/sais nas juntas. É a assinatura do porão (aparece no 6 e no 8); mantenha o arco.
- Paredes de **pedra bruta + reboco de cal descascando** (lime plaster flaking), manchas de umidade, **teias de aranha** nos cantos e vãos.
- **Piso de laje de pedra úmida**, reflexos da chama na água parada; poças rasas.
- Ambiente **claustrofóbico, baixo**, breu dominante; a única luz quente é o lampião/vela, recortando silhuetas.

**Props em quadro:** lampião a óleo (de chão no clipe 6 — caído e tremeluzindo depois do corte; de mão nos clipes 8/9 — polícia; pendurado no clipe 7). Machado (clipe 6). Vela baixa.

**SETTING verbatim — porão (genérico, clipes 6/8):**
```
SETTING (LOC-B, cellar): a cramped 1840s Victorian cellar with a rough-stone BARREL-VAULT ceiling (irregular stone arch, mossy salt-stained joints), walls of rough stone and flaking lime plaster with cobwebs in the corners, a wet flagstone floor with shallow puddles reflecting the flame. A single oil lantern (cast iron, warm amber) is the ONLY light, carving hard silhouettes out of near-total blackness; cold blue-grey shadow, damp air, drifting dust, haze. Oppressive, low, claustrophobic.
```

**Nota de referência (image-to-video):**
- Base: `renders/_build/art/bg-basement.png`, e os frames reais `renders/frames/f-machado.png` (clipe 6, abóbada + silhueta + lampião no chão) e `renders/seedance-clips/frame-06-axe.png`; o clipe 8 (`renders/veo-clips/08.mp4`) tem o melhor plate da abóbada + parede de cal descascando + teias.
- Trave UM plate da abóbada e reuse como i2v nos clipes 6→7→8→9 pra a arquitetura do teto/parede não mudar. O arco de pedra é o detalhe que mais "trai" o lugar se variar.

---

### LOC-C · O INTERIOR DA CASA (sala à luz de vela) — clipe 2 (e o corredor do 5)
A casa habitada, antes do fogo. Calor doméstico vitoriano que depois azeda.

**Arquitetura/materiais fixos:**
- **Sala vitoriana 1840s:** poltrona de madeira entalhada escura com estofado damasco claro, mesa redonda de madeira polida (nogueira), **cortinas pesadas de veludo**, candelabro de bronze com velas de cera.
- Luz quente de **vela/candelabro** drenando pra cinza-frio conforme o beat vira.
- **Corredor (clipe 5):** derivação do mesmo interior, agora **decadente** — corredor estreito, **papel de parede descascando** em tiras, piso com folhas/pó, portas vitorianas; vela no chão. (É a casa já tomada pela ruína psicológica dele.)

**Props em quadro:** candelabro de bronze + velas de cera; **garrafa de vinho de vidro escuro** (verde) na mesa (clipe 2 — o gatilho da bebida); taça de vinho; vela.

**SETTING verbatim — sala (clipe 2):**
```
SETTING (LOC-C, parlour): a warm 1840s Victorian parlour — dark carved-wood armchair with pale damask upholstery, a polished round walnut table, heavy velvet drapes behind, a brass candelabra with wax candles as the single warm light. A dark-green glass WINE BOTTLE and a wine glass sit on the table. Warm amber candlelight drains toward cold blue-grey as the mood sours; low-key, shallow DoF, haze, 16mm grain.
```

**SETTING verbatim — corredor decadente (clipe 5):**
```
SETTING (LOC-C, derelict hall): a narrow, claustrophobic 1840s hallway of the SAME house now gone to ruin — peeling wallpaper hanging in strips, bare boards with scattered dust and debris, period doors, deep shadow. A single candle low in frame is the only warm light, flickering; cold blue-grey elsewhere, haze, 16mm grain. Cramped, oppressive.
```

**Nota de referência (image-to-video):**
- Base: `renders/_build/art/bg-room.png`; frame real do clipe 2 em `renders/veo-clips/02.mp4`. A garrafa de vinho verde e o candelabro de bronze são os props-âncora — travar a mesma garrafa (mesmo formato/cor) se a sala reaparecer.
- O corredor (clipe 5) deve ler como a MESMA casa degradada, não um lugar novo: reusar madeira/portas do plate da sala, só adicionar o papel de parede descascando.

---

### LOC-D · A FACHADA / CASA EM CHAMAS — clipe 3
A punição do destino. Casarão vitoriano totalmente tomado pelo fogo.

**Arquitetura/materiais fixos:**
- **Casarão vitoriano 1840s de dois andares** — madeira/tábua (clapboard), telhado de duas águas com **frontão/gable agudo e torreões (dormers)**, varanda com colunata e grades de ferro, janelas altas estreitas.
- **Totalmente engolfado em chamas laranja rugindo**, brasas subindo, fumaça preta contra o céu noturno; janelas vazando luz de fogo.
- Única cena com calor dominante (laranja/vermelho-ferrugem); o resto do mundo é frio — o contraste é intencional.

**Props em quadro:** nenhum prop de mão; a silhueta do homem (de costas) assistindo é o único sujeito. Nada moderno (sem carro de bombeiro, mangueira, etc.).

**SETTING verbatim — casa em chamas (clipe 3):**
```
SETTING (LOC-D, burning house): a two-storey 1840s Victorian clapboard house fully engulfed in roaring orange flames at night — steep gabled roof with dormers/turrets, a columned porch with iron railings, tall narrow windows pouring firelight, black smoke and rising embers against the dark sky. Violent orange firelight is the dominant source here (the one warm exception); deep blacks around, 16mm grain, smoke, haze. Period-correct — no modern firefighting equipment or vehicles.
```

**Nota de referência (image-to-video):**
- Base: `renders/_build/art/bg-fire.png`; frame real em `renders/frames/f-fogo.png` e `renders/veo-clips/03.mp4` (ótima silhueta de costas contra o casarão em chamas).
- Trave a SILHUETA da casa (frontão + torreões) como referência — é o que liga este clipe aos ESCOMBROS (LOC-E): os escombros devem ler como ESTA casa queimada.

---

### LOC-E · OS ESCOMBROS AO AMANHECER — clipe 4
A manhã seguinte ao fogo, onde o 2º gato aparece. Continuidade com LOC-D (é a mesma casa, agora cinzas).

**Arquitetura/materiais fixos:**
- **Escombros carbonizados ao amanhecer frio e nublado** — vigas de madeira queimadas, enegrecidas e rachadas (padrão de crocodilo/alligatored char), montes de cinza cinza-clara e carvão, **brasas laranja ainda vivas** aqui e ali, fumaça/vapor subindo.
- **Céu cinza-pálido dessaturado**, luz fria plana de amanhecer; névoa à deriva.
- Ao fundo, um **fragmento de parede de pedra/tijolo** de pé (o que sobrou da casa — liga a LOC-D).
- Paleta mais fria e lavada de todo o vídeo (amanhecer cinza), contrastando com o fogo quente do clipe anterior (match-cut 3→4).

**Props em quadro:** nenhum prop de mão; vigas queimadas e cinzas são o cenário. O gato idêntico (olhos amarelos) é o sujeito.

**SETTING verbatim — escombros (clipe 4):**
```
SETTING (LOC-E, charred ruins at dawn): the burned-out remains of the Victorian house the morning after the fire — blackened, alligatored charred timber beams, heaps of pale grey ash and charcoal, a few live orange embers still glowing, drifting smoke/steam. A remnant stone-and-brick wall fragment stands in the background. Cold, overcast, desaturated grey dawn light, pale grey sky, drifting mist; washed-out and bleak, 16mm grain. The coldest, palest palette of the film.
```

**Nota de referência (image-to-video):**
- Base: `renders/_build/art/bg-tree.png` (ambiente externo) e o frame real em `renders/veo-clips/04.mp4`. Para continuidade, derivar os escombros do plate da casa em chamas (LOC-D): mesmas proporções/fragmento de parede, só carbonizado + amanhecer frio.

---

## 2. OBJETOS / PROPS-CHAVE (travar formato, material e época)

| Prop | Aparece em | Descrição fixa (1840s) | Âncora verbatim |
|---|---|---|---|
| **Vela** | 1, 2, 5 | Vela de **cera/sebo**, chama âmbar baixa tremeluzente, castiçal de latão/ferro simples ou pingando na base. Único calor em interiores pequenos. | `a single tallow/wax candle, low flickering amber flame, simple period holder` |
| **Lampião** | 6, 7, 8, 9 | **Lampião a óleo de ferro fundido** com vidro/chaminé, alça de arame, chama âmbar quente. De mão (polícia), de chão (porão), ou pendurado (emparedamento). NUNCA lanterna moderna. | `a cast-iron oil lantern with a glass chimney and wire handle, warm amber flame` |
| **Machado** | 6 | Machado de lenhador vitoriano: **cabeça de ferro forjado + cabo de madeira**. Visto só em SILHUETA (violência sugerida). | `a Victorian forged-iron felling axe with a wooden haft, seen in silhouette only` |
| **Corda (enforcamento)** | — (referência Poe; não encenado em quadro no corte atual) | Corda de cânhamo grossa e áspera, fibra natural bege/marrom, laço. Se usada: só sugerida/sombra, sem corpo. **Nota:** o corte de 9 clipes NÃO encena o enforcamento do 1º gato; se um clipe futuro pedir, travar aqui. | `a thick rough hemp rope, natural beige fibre, a noose — suggested/shadow only, no body` |
| **Tijolos / cal** | 1, 7, 9 | **Tijolo de barro à mão** (terracota irregular, lascado) + **cal/argamassa cinza fresca** aplicada com colher de pedreiro. Base da continuidade da LOC-A. | `hand-made clay bricks (irregular terracotta) and fresh wet grey lime mortar, hand-troweled` |
| **Garrafa de vinho** | 2 | **Garrafa de vidro verde-escuro** soprada à mão (base irregular), + taça de pé. O gatilho da bebida. | `a dark-green hand-blown glass wine bottle and a wine glass` |

- **Props cutout do build local** (referência de formato/cor, já geradas): `renders/_build/art/cut-man-axe.png`, `cut-cat-black.png`, `cut-cat-mark.png`, `cut-wife.png`, `cut-man-drunk.png`, `cut-man-calm.png`.

---

## 3. CONTINUIDADE — matriz locação × clipe

| Clipe | Locação | Props-chave | Continuidade crítica |
|---|---|---|---|
| 1 Hook | LOC-A (parede selada) + LOC-B (porão) | vela, tijolo+cal (seca) | **= clipe 7 = clipe 9** (a MESMA parede) |
| 2 Setup | LOC-C (sala) | garrafa de vinho, candelabro, vela | garrafa travada se reaparecer |
| 3 Virada | LOC-C (silhueta) → LOC-D (casa em chamas) | vela, (machado sugerido) | casa = os escombros do 4 |
| 4 Novo gato | LOC-E (escombros) | — | = a casa queimada do 3 |
| 5 Ódio | LOC-C (corredor decadente) | vela | a MESMA casa, degradada |
| 6 Clímax | LOC-B (porão) | **machado**, lampião (chão) | abóbada = clipes 7/8/9 |
| 7 Emparedamento | LOC-A (construindo) + LOC-B | **tijolo+cal (fresca)**, lampião (pendurado), colher | **= clipe 1 = clipe 9** |
| 8 Tensão | LOC-B (porão) + LOC-A (parede intacta) | lampião (polícia, de mão) | parede ainda selada e intacta |
| 9 Payoff | LOC-A (arrombada) + LOC-B | lampião (polícia), tijolos como entulho | **= clipe 1 = clipe 7**, agora aberta |

---

## 4. REVISÃO DE DRIFT DE CENÁRIO (frames renderizados — `renders/veo-clips/*`, `seedance-clips/*`)

> Estes são drifts de AMBIENTE observados nos frames atuais. Documentados pra corrigir na próxima geração. Drift de IDENTIDADE/rosto é do character-designer (alinhado abaixo).

- **D-1 · "A parede chora" virou ÁGUA ESCORRENDO (clipes 1 e 6) — ERRO.** No frame do gancho (`veo-clips/01.mp4`, ~5s) e no porão (`frames/f-machado.png`) a parede/teto aparece com **cimento úmido escorrendo / água pingando**. O gancho "a parede chorou" é AUDITIVO (o choro do gato preso atrás) — a parede deve ficar **SECA e sólida** (LEARNINGS §1a). **Correção:** manter o `CONSTRAINTS` anti-água do clipe 1 do FINAL ("NO water, NO moisture, NO liquid, NO dripping, NO tears on the wall — the crying is strictly AUDIO; the wall stays dry and solid") e replicar no porão. Não ilustrar a metáfora ao pé da letra.
- **D-2 · Caveira do clipe 9 saiu como ADESIVO/EMOJI chapado (`seedance-clips/frame-09-skull.png`, `renders/frames/f-caveira.png`).** A mancha-caveira no peito do gato apareceu como um **sticker de caveira estilo cartoon/emoji sobreposto**, violando "photoreal only, no cartoon look". **Correção:** o reveal do 9 deve ser uma mancha de **pelo branco** real, nítida/brilhante mas ORGÂNICA (bright-white fur patch, sharp-edged, lit by the lantern), não um ícone grafico. Reforçar `no sticker / no emoji / no graphic overlay / fur-textured white patch` no CONSTRAINTS do 9. (Diferença de nitidez vs. o omen borrado do clipe 5 continua valendo — LEARNINGS §2.)
- **D-3 · Época — polícia OK, mas conferir modernidades.** A polícia dos frames (`veo-clips/08.mp4`) está **certa** (cartola + correias cruzadas + lampião a óleo = 1840s). Manter. Varrer cada clipe por qualquer objeto que leia moderno (puxador, interruptor, plástico) — nenhum detectado nos frames atuais, mas é a regra dura (§0.1).
- **D-4 · Arquitetura do porão é consistente nos frames (bom).** A abóbada de berço de pedra aparece coerente nos clipes 6 e 8. Travar via i2v pra não variar nos regenerados (LOC-B).
- **D-5 · (contexto p/ character-designer) Rosto do homem TOTALMENTE iluminado** nos clipes 4, 5, 6-pré-corte, 7 (`veo-clips/04,05,07.mp4`) — viola "face in shadow" (LEARNINGS §6). **Não é meu escopo** (identidade/figurino), mas afeta o ambiente: nas locações onde o rosto deve ficar na sombra, o SETTING assume **chave única dura recortando silhueta** (porão/parede) — a luz do cenário já favorece a silhueta se a câmera ficar em contraluz. Encaminhado ao character-designer.

---

## 5. ALINHAMENTO COM OS OUTROS ESPECIALISTAS

- **Art-director (diretor-de-arte-viral):** a bíblia visual (paleta, lente, grão, luz, composição 9:16) é dele e vive no bloco `STYLE` do FINAL. Este doc NÃO a duplica — referencia (§0.2). Ordem no prompt: STYLE → CHARACTER → SETTING.
- **Character-designer:** `bibles/character-bible.md` (a criar — bibles/ está vazio) trava o homem, o gato e a mancha-caveira. **Fronteira:** eu travo o LUGAR e os PROPS do cenário (lampião, tijolo, cal, garrafa, machado-como-objeto, abóbada, escombros); ele trava o CORPO/rosto/roupa e a mancha no peito do gato. **Props compartilhados:** a mancha-caveira do gato é dele (marca do personagem); eu só garanto que a LUZ do cenário (feixe do lampião no 9) a revela. O machado é dele como arma empunhada / meu como objeto de época. Alinhar o bloco `SETTING` logo abaixo do `CHARACTER` nos prompts.
- **Som (diretor-som-mixagem):** o "choro" do clipe 1, o quase-miado do 8 e o miado do 9 são ÁUDIO (call-and-response) — por isso a parede fica visualmente SECA e SILENCIOSA (D-1). O ambiente sustenta o som, não o ilustra.
- **Roteirista:** beats de ambiente que pagam o roteiro — parede selada (1) → construída (7) → aberta (9); casa viva (2) → em chamas (3) → escombros (4). Continuidade dessas transições é o que vende a história.

## 6. NOTA DE PRODUÇÃO
- NÃO regerar agora (créditos baixos — LEARNINGS §4). Este doc é a âncora pra quando houver créditos.
- **Prioridade de referência i2v:** 1º travar os plates das locações CRÍTICAS (LOC-A parede, LOC-B porão) e derivar os três tempos da parede de um único plate — é o maior risco de drift de cenário.
