# SFX + Bed — plano de som · "O Buraco da Fechadura" (horror-suspense #02)

> Dono: `diretor-som-mixagem`. Fonte: `scripts/01-buraco-FINAL.md` (8 beats ≈ 68s), `bibles/voice-anchor.md`, consenso em `../CONCEPCAO-CONSENSO.md`. Lições: LEARNINGS §1a (metáfora de sensação → áudio + fonte), §2b (SFX reais Freesound + SoX; layering), §2b/§4 (3 texturas do mesmo som; sting no corte; bed contínuo; densidade controlada), §6 (silêncio proposital; som assina a última imagem).
> Pipeline: `tools/sfx-fetch.mjs` (Freesound CC0 — SFX REAIS, grátis, sem atribuição) → `tools/sfx-finish.mjs` (acabamento SoX: drone/sting/heartbeat/whisper/creak/drip/ambience) → referenciar no `plan.json` → `tools/add-audio.mjs` (narração Bodi + SFX + bed + ducking + -14 LUFS). Engine de vídeo é MUDO (motion graphics) → preencher `narration[]` com os timecodes da tabela de legenda.

---

## Enquadramento (diretor-criativo)
TOM por família: proibição fria (1-2) · tentação/dread (3-4) · pattern-interrupt (5) · reconhecimento/payoff (6-8). O terror NÃO pode ficar ruidoso: máx ~2-3 camadas por beat, escalonadas; silêncio antes do pico. "Mudo-first": a legenda carrega, o som recompensa quem liga.

## Bed contínuo
`FINISHED-bed-drone.wav` — drone grave de lobby morto, contínuo, -20 dB, loop, fade-in 1s / fade-out 2.5s. Atravessa TODOS os cortes (não pulsa a cada beat). LEARNINGS §4.

## Call-and-response do "AR FRIO" (3 texturas do MESMO sopro — LEARNINGS §2b)
- **b4 `cold-whoosh-soft`** = sopro de ar frio ABAFADO/ambíguo quando ele espia (quase um hálito). Preset `whisper` (pitch-down + treble -6). NÃO entrega nada — só "um ar gelado".
- **b6 `cold-whoosh-mid`** = o MESMO sopro, mais presente, no 2º olhar (preset `ambience`/highpass) — "ainda está frio... e parado".
- **b7 `wet-blink`** = o acabamento do call: um som orgânico ÚMIDO de piscar/colar-se ao furo (preset `creak`/`drip`-textura, NÃO água) sincronizado ao blink do olho. É a resposta: a fonte do "frio" era um OLHO vivo o tempo todo.

---

## Desenho por beat

| Beat | Tempo | SFX causal (preset SoX) | gain | Função |
|---|---|---|---|---|
| 1 HOOK | 0.0s | `hotel-lobby-amb` (ambience) | -22 | ambiência morta de lobby |
| 1 HOOK | 3.5s | `key-handover` (creak) | -16 | chave tilintando/entregue no balcão |
| 1 HOOK | 5.0s | `desk-bell` (sting leve) | -18 | sino de balcão (frio, institucional) |
| 2 PROIBIÇÃO | 8.0s | `corridor-amb` (ambience) | -21 | ar parado do corredor |
| 3 TENTAÇÃO | 16.0s | `carpet-steps` (creak) | -18 | passos abafados no carpete |
| 3 TENTAÇÃO | 20.0s | `lock-rattle` (creak) | -14 | maçaneta chacoalhando — trancada |
| 3 TENTAÇÃO | 22.0s | `heartbeat` | -17 | tensão sobe ao se abaixar |
| 4 1ª ESPIADA | 25.0s | **`cold-whoosh-soft` (whisper)** | -13 | **ar frio pelo furo — call #1** |
| 4 1ª ESPIADA | 28.0s | `heartbeat` | -15 | confusão/contenção |
| 5 VIRADA | 36.0s | `head-turn-swish` (creak) | -16 | o giro brusco da cabeça |
| 5 VIRADA | 36.2s | **`sting-turn` (sting)** | -7 | **STING seco no frame do giro** |
| 5 VIRADA | 37.0s | `flinch-steps` (creak) | -17 | ele pula pra trás / passos de fuga |
| 6 2ª ESPIADA | 41.0s | **`cold-whoosh-mid` (ambience)** | -12 | **o frio ainda ali — call #2** |
| 6 2ª ESPIADA | 43.0s | `heartbeat` | -13 | batida escalando (ambíguo → entender) |
| 7 RECONHECIMENTO | 50.0s | `push-in-drone` (drone) | -16 | drone sobe no push-in |
| 7 RECONHECIMENTO | 53.0s | **`wet-blink` (creak/drip-textura)** | -9 | **o OLHO pisca — resposta do call** |
| 7 RECONHECIMENTO | 53.2s | **`sting-reveal` (sting)** | -5 | **STING sobre o blink (o reveal)** |
| 7 RECONHECIMENTO | 54.0s | (silêncio proposital) | — | respiro pós-choque, só o bed |
| 8 VERDADE | 58.0s | `clerk-sigh` (gravado na narração) | — | o suspiro da recepcionista (vem da voz) |
| 8 VERDADE | 60.5s | `flashback-hit` (sting abafado) | -12 | hit curto e surdo no flashback-silhueta |
| 8 VERDADE | 65.5s | **`sting-final` (sting)** | -5 | **STING final sobre o FREEZE do olho (cover)** |

(*) O preset `drip` do `sfx-finish` é só um filtro de textura de sala (highpass+reverb) — usado pelo caráter úmido/orgânico do `wet-blink`, NUNCA como gotejar/água. ZERO água no projeto (coerência com a "metáfora de sensação" do ar frio).

---

## Densidade / dinâmica
- Máx ~2-3 SFX por beat, escalonados no tempo (ex.: b7 = push-in-drone → wet-blink → sting, sequenciais).
- Silêncio proposital em 54-57s (pós-reveal, só bed) e abertura quase-silenciosa — o vazio é o efeito.
- Os dois STINGS maiores PUNCH no corte/freeze: giro @36.2s e reveal @53.2s + final @65.5s.

## Mix / master
- **Narração é rei:** voz à frente; bed e SFX fazem ducking sob a voz (`duck:true` no plan; sidechain). A fala da recepcionista (clipe 8) abaixa o bed.
- **Loudness alvo:** -14 LUFS integrado, true peak ≤ -1 dBTP (LEARNINGS §2b/diretor-som).
- **Tail:** segurar ~1.5s de respiro no master sobre o freeze do olho pra a imagem fechar o vídeo.

## Direitos
- Só Freesound CC0 (sem atribuição) por padrão; se algum CC-BY, registrar em `credits.json`. (LEARNINGS §2b.)

## Como plugar (quando o render de motion existir)
```bash
cd stickman-storyteller
set -a; . ./.env; set +a
node tools/sfx-fetch.mjs ...      # baixar os crus da Freesound
node tools/sfx-finish.mjs ...     # acabamento SoX -> renders/sfx/FINISHED-*.wav
node tools/add-audio.mjs \
  --video projects/horror-suspense/stories/02-buraco-da-fechadura/renders/<RENDER>.mp4 \
  --plan  projects/horror-suspense/stories/02-buraco-da-fechadura/audio/plan.json \
  --out   .../renders/buraco-COM-SOM.mp4 --allow-network
# narration[] preenchido com os 12 cues da tabela de legenda (engine mudo). Depois: burn-captions.mjs.
```

## Divergências p/ o usuário
- **(D-som-1) 2ª voz da recepcionista** (ver voice-anchor D1): feminina via TTS vs. citação pelo narrador. Recomendação: feminina se o TTS entregar bem.
- Os `at` acima assumem beats de ~8s; ao existir o render real, reescalar por beat se algum clipe não fechar exato (trivial).
