# CONCEPÇÃO — CONSENSO do time criativo · "O Buraco da Fechadura" (horror-suspense #02)

> Processo: `.claude/agents/CONSENSO-roteiro-arte.md`. LIDERA a fase de conceito: `diretor-criativo`. Rascunho: `roteirista-viral`. Crítica/convergência: `diretor-de-arte-viral`, `character-designer`, `environment-designer`, `diretor-som-mixagem`, `revisor-de-legendas`, `diretor-de-pos-producao`.
> Fonte: `scripts/00-SEED-historia-original.md` (história + o TWIST). Base de lições: `.claude/agents/LEARNINGS.md` (TODAS aplicadas). Bíblias-mãe do projeto em `projects/horror-suspense/bibles/` (voz reusada).
> **Esta é a 1ª leva de geração = SÓ engine GRÁTIS ($0).** Sem Flow/Grok/Veo/Seedance/Kling/APIMART-image neste lote. Isso SUSPENDE, só pra este vídeo, o estilo-travado B4 do `RULES.md` (que é pago em imagem APIMART).

---

## 0. Enquadramento — diretor-criativo (fala primeiro)

### TOM geral
Suspense claustrofóbico de "proibição + curiosidade + o que te observa de volta". A emoção-motor NÃO é o susto-jump; é o **dread** de perceber que a coisa que você espiava já sabia de você. A curva é **curiosidade → desconforto → pavor**, e o clímax é um RECONHECIMENTO, não uma correria.

### TOM por beat (famílias)
- **Gancho/proibição (0-3s + recepção):** ameaça fria, institucional, educada. A recepcionista é calma demais — isso é o arrepio. Luz de lobby morta.
- **Tentação/corredor (a porta sem número):** silêncio, passos abafados no carpete, o loop se abrindo. Dread baixo e crescente.
- **1ª espiada (ar frio, a pálida de costas):** o frio no olho é o 1º sinal físico do sobrenatural SEM revelar nada; a mulher é só uma figura pálida de costas, rosto escondido. Confusão do personagem ("quem é essa?").
- **Virada brusca + fuga:** pattern-interrupt de movimento; recuo em pânico.
- **2ª espiada → o VERMELHO (o reveal real):** o campo vermelho parado = o OLHO dela colado no buraco, olhando de volta. É o beat-payoff. Sobrenatural (olho/pele) SÓ aqui.
- **A verdade (recepcionista):** fecha com o backstory do marido que matou a esposa + "brancos por inteiro, olhos completamente vermelhos". Último frame = o olho vermelho enchendo a fechadura.

### FORMA de gerar — ESCOLHA: **Motion Graphics por código (Remotion + Three.js), $0** ✅
Justificativa pelo tom e pelo custo (LEARNINGS §4 custo, diretor-criativo "tom × meio"):
1. **A linguagem do vídeo É geométrica.** O vídeo inteiro pode viver de UMA máscara: a silhueta do buraco de fechadura (um iris/keyhole-matte preto ocupando a tela, com o "mundo" visível só pelo furo). Isso é trivial e PERFEITO em código vetorial/SVG+shader, e é exatamente o tipo de composição que um gerador de IA fotorreal faz MAL (buraco de fechadura mal-formado, POV instável).
2. **O reveal é um valor de cor + escala**, não textura: o campo vermelho que "respira" e então se resolve como um OLHO (íris vermelha + o brilho úmido) enchendo o furo. Controle de timing frame-a-frame = código. Em IA isso derivaria.
3. **$0 e consistência perfeita** (o personagem/figura são silhuetas estilizadas — e terror estilizado por silhueta é abençoado pelo LEARNINGS §2, "personagem sempre em silhueta trava identidade E assusta mais"). Zero drift entre clipes.
4. **Contorna a armadilha "terror em animação vira fofo"** (diretor-criativo): paleta dessaturada fria (lobby âmbar-doente → corredor cinza-esverdeado) + 1 acento (o vermelho só no reveal), low-key duro, silhuetas (nunca faces fofas), grão + vinheta em pós. Nenhuma cor alegre, nenhum olho grande cute, nenhum bounce.

Alternativa pura-código considerada e DESCARTADA pra este tom: **B7 Pixel / B3 / B6-puppet** — pixel-art e meme/puppet empurram pro lúdico/retrô, enfraquecem o dread claustrofóbico e o POV-keyhole. Motion Graphics vetorial com máscara de iris é a mais forte. (Se o usuário quiser um "look pixel-horror" no futuro, B7 fica como plano B, mas NÃO é a recomendação.)

### 3 armadilhas TOM × MEIO e mitigação
1. **Animação vira "fofo".** → Silhuetas chapadas, zero traços faciais fofos, paleta fria dessaturada, 1 único acento vermelho, grão+vinheta em pós, movimento lento/parado. O olho do reveal é úmido/orgânico (gradiente radial + specular), não um emoji.
2. **Queimar o reveal do vermelho cedo** (LEARNINGS §2, símbolo-payoff que aparece 2×). → Antes do reveal: ZERO vermelho em quadro; a pálida é só branca-acinzentada de costas, rosto 100% escondido, olhos nunca visíveis. O vermelho estreia no clipe do reveal e só lá vira OLHO.
3. **POV-keyhole fica estático/morto** (LEARNINGS §3 B4 "motion precisa se mexer"). → O matte da fechadura "respira" (micro-breathing scale + leve tremor de mão no enquadramento), o ar frio é um sopro de vapor/partículas cruzando o furo, e o reveal tem push-in. "Motion" tem que se mexer.

**Veredito do criativo:** aprovo Motion Graphics (Remotion+Three.js), $0. Enquadro o roteiro abaixo.

---

## 1. Rascunho — roteirista-viral

Aplicando LEARNINGS §1 (não revelar o objeto-mistério no gancho), §1a (metáfora de sensação resolve com áudio+fonte, não literal — aqui o "ar frio no olho"), §1b (causalidade: a INSISTÊNCIA dela é o gatilho da curiosidade), §1c (reação explícita por beat), §5 (não comprimir beats de suspense).

- **Gancho (0-3s):** abrir o loop com a proibição + a sensação, SEM entregar o twist. Proposta: *"Nesse hotel tem uma porta sem número — e o que está atrás dela te observa de volta."* → aberto, perturbador, não entrega o olho/pele.
- **Estrutura:** 8 beats curtos (motion graphics corta rápido; cada beat ~7-9s), ~64-72s.
- **Reação por beat** escrita explícita (curiosidade → desconforto → pavor).
- **Twist preservado:** o vermelho só aparece no beat 6 e só vira OLHO lá; a fala da recepcionista (beat 8) crava "brancos por inteiro, olhos completamente vermelhos".

(Draft detalhado → virou o FINAL no §3 abaixo após a convergência.)

---

## 2. Crítica ponto a ponto — quem propôs o quê, e o que foi aceito

### diretor-de-arte-viral
- **(A1) O gancho visual tem que ser a MÁSCARA DE FECHADURA já no frame 1** — a silhueta do buraco de fechadura preta com um sliver de luz é um frame-gancho que para o dedo e já comunica o POV. → **ACEITA.** Clipe 1 abre com o matte de fechadura preenchendo a tela, luz âmbar doente vazando pelo furo.
- **(A2) 1 acento de cor = o vermelho, reservado** (LEARNINGS §2c, símbolo-payoff diferenciado). Antes do reveal, ZERO vermelho em quadro; a paleta é âmbar-doente (lobby) → cinza-esverdeado frio (corredor/quartos). → **ACEITA.** Vermelho estreia no clipe 6.
- **(A3) Banda-safe:** compor com o sujeito/furo no terço superior-centro; faixa inferior ~82% limpa pra legenda (LEARNINGS §3). → **ACEITA**, cravado nos prompts e no plano de pós.
- **(A4) Duas texturas do MESMO símbolo (o vermelho):** no clipe 6 o campo vermelho é CHAPADO/ambíguo/parado ("um objeto?"), e só na virada final dentro do mesmo clipe (ou no 7) ele ganha a íris/brilho úmido e se resolve como OLHO. → **ACEITA** — resolvido dentro do clipe 6→7 com o push-in + o surgimento da pupila/úmido. O campo chapado NÃO pode já parecer um olho; o olho é o segundo pagamento.

### character-designer
- **(C1) A pálida/ocupante é silhueta estilizada, NUNCA rosto fofo** — branca-acinzentada, de costas, cabeça na parede, cabelo liso escorrido escondendo o perfil. Olhos JAMAIS visíveis antes do reveal. → **ACEITA.** Negativos cravados na bíblia (NOT a normal person; skin pure chalk-white; eyes fully red no iris/pupil detail — SÓ no reveal).
- **(C2) O marcador sobrenatural (pele branca total + olhos 100% vermelhos) é RESERVADO ao reveal** (LEARNINGS §1b/§2, "marcador só no/após o beat"). Antes: só "incrivelmente pálida de costas". → **ACEITA.**
- **(C3) O homem = hóspede curioso, silhueta/half-lit** pra travar identidade e caber no tom (LEARNINGS §6). Em motion graphics ele é uma silhueta limpa (sobretudo/mala no check-in; depois só mão+perfil no furo). → **ACEITA.**
- **(C4) A recepcionista "sabe do segredo"** — postura rígida, sorriso educado-frio, lê como institucional. Silhueta atrás do balcão, meia-luz âmbar. → **ACEITA.**

### environment-designer
- **(E1) O hotel precisa de 3 locações travadas:** recepção (balcão, chaveiro de parede, sino), o corredor (carpete padronado, luminárias fracas, a PORTA SEM NÚMERO), e o quarto-além (idêntico ao dele — espelho-de-cena que vende o "igual ao meu"). → **ACEITA**, detalhado na environment-bible.
- **(E2) Época/paleta:** hotel antigo atemporal anos 1960-70 (papel de parede, carpete vermelho-escuro desbotado no corredor — CUIDADO: esse vermelho do carpete é desbotado/amarronzado, NÃO o vermelho-acento; cravar como "faded maroon, desaturated, NOT the pure red accent" pra não queimar o payoff). → **ACEITA e reforçada** (LEARNINGS §2c): o carpete é marrom-avermelhado sujo, o acento é o vermelho puro saturado SÓ do olho.
- **(E3) A porta sem número + o buraco de fechadura são a âncora de continuidade** — mesma porta, mesmo furo, mesma luminária ao lado, nas duas espiadas. → **ACEITA.**
- **(E4) Motivo do ar frio:** vapor/respiração visível saindo do furo (o quarto-além é mais frio) — resolve a sensação "ar frio no olho" como IMAGEM da fonte + áudio (whoosh), não literal (LEARNINGS §1a). → **ACEITA.**

### diretor-som-mixagem
- **(S1) Call-and-response do "ar frio":** sopro frio/whoosh na 1ª espiada (ambíguo, quase hálito) → responde no reveal como o mesmo sopro + um "wet blink" orgânico quando o olho pisca. 1 sample, texturas diferentes (LEARNINGS §2b/§4, regra das 3 texturas). → **ACEITA** (ver `audio/sfx-plan.md`).
- **(S2) STING cola no CORTE** (LEARNINGS §2b): a virada brusca da mulher (clipe 4) = sting seco no frame do giro; o reveal do olho (clipe 6→7) = sting final sobre o freeze do olho. → **ACEITA.**
- **(S3) Bed contínuo** (drone grave de lobby morto) atravessa todos os cortes; silêncio proposital antes do reveal. → **ACEITA.**
- **(S4) Voz:** narrador grave pt-BR (âncora do projeto reusada) + a FALA da recepcionista como 2ª voz (feminina, calma, institucional). → **ACEITA** (ver `bibles/voice-anchor.md`). Como o engine é motion graphics (MUDO), a narração entra 100% em pós via `tools/add-audio.mjs` (Bodi) + a 2ª voz pra recepcionista.
- **(S5) Heartbeat** sobe na tentação e no reveal; pico no reconhecimento. → **ACEITA.**

### revisor-de-legendas
- **(L1) Estilo TÓPICO, SEM ponto final** (LEARNINGS §3, regra do usuário), máx 2 linhas, acento pt-BR inegociável em caixa alta (VOCÊ/NÃO/PROIBIDO/VERMELHO). → **ACEITA e aplicada** na tabela do FINAL.
- **(L2) Não paráfrase:** o cue tem que bater com a narração falada. → **ACEITA** — tabela espelha a narração.
- **(L3) Banda ~82%, CPS ~15-17.** → **ACEITA.** Cues curtos; nenhum cue com o twist antes do beat 6.
- **(L4) A palavra-chave por beat pode ganhar acento de cor vermelho** (nice-to-have, LEARNINGS §6) — mas o vermelho na legenda NÃO pode aparecer antes do beat do reveal, pra não vazar o payoff mesmo no texto. → **ACEITA como regra:** se usar pop vermelho, só do beat 6 em diante (palavra VERMELHO / OLHO / VERMELHOS).

### diretor-de-pos-producao
- **(P1) Geração (motion/código) entrega os PLATES animados limpos; pós faz grade fria dessaturada + grão 16mm + vinheta + legenda queimada (banda 82%) + mux de áudio (narração+bed+SFX, -14 LUFS).** Nenhuma legenda/transição baked no render de código. → **ACEITA.**
- **(P2) Transição entre espiadas = crossfade com feather** (nunca corte-duro de box), e o fechar/abrir do matte de fechadura é uma máscara radial SUAVE (iris wipe), não um retângulo. → **ACEITA.**
- **(P3) Pagar o payoff na ÚLTIMA imagem** (LEARNINGS §6): segurar o freeze do OLHO vermelho enchendo a fechadura até o fim (freeze-frame), é o cover/thumbnail. → **ACEITA.**

---

## 3. Convergência / status

**CONVERGIDO.** Os sete ratificam. O roteiro FINAL está em `scripts/01-buraco-FINAL.md`; bíblias em `bibles/`; som em `audio/sfx-plan.md`.

### FORMA final e engine recomendado
- **Engine: Motion Graphics por código (Remotion + Three.js) — $0.** Recomendação única do diretor-criativo para esta leva grátis. Motivo-chave: o vídeo é um POV através de um buraco de fechadura (máscara/iris) com um reveal que é cor+escala+brilho úmido — território nativo de motion graphics vetorial, péssimo em IA fotorreal; consistência perfeita e custo zero; terror estilizado por silhueta (LEARNINGS §2).

### Divergências que precisam de decisão do usuário
1. **(D1) Voz da recepcionista:** 2ª voz feminina (Bodi tem timbre único) — opções: (a) mesma engine TTS com direção "feminina calma"; (b) manter tudo no narrador grave e marcar a fala dela como citação ("ela suspirou e disse:"). Recomendação do som: (a) se o TTS entregar bem; senão (b). Não bloqueia a geração do vídeo (visual).
2. **(D2) Pop de cor vermelho na legenda** (L4) — nice-to-have; `burn-captions.mjs` hoje só renderiza branco (LEARNINGS §6). Fazer exige markup de palavra. Recomendação: lançar em branco+contorno (já lê no mudo) e, se quiser, adicionar o pop vermelho só nos cues do reveal numa iteração de pós grátis.
3. **(D3) Duração** — alvo ~64-72s (8 beats). Dentro das 3 plataformas (LEARNINGS §4, sem teto de 60s). Se o usuário quiser mais punchy, dá pra fundir os beats 2-3 (recepção) e fechar em ~56s. Recomendação: manter 8 beats (o suspense da proibição PAGA; LEARNINGS §5 "não comprimir beats de suspense").
