# Âncora de Narração — "O Buraco da Fechadura" (horror-suspense #02)

> Dono: `diretor-som-mixagem`. Herda a política do projeto (`projects/horror-suspense/bibles/voice-anchor.md`).
> ENGINE DESTA LEVA = Motion Graphics por código = **MUDO** → a narração entra 100% em PÓS via `tools/add-audio.mjs` (voz Bodi, `gemini-3.8-flash-tts`), com SFX + bed + ducking + loudnorm -14 LUFS. (A âncora "Veo nativo" do projeto fica reservada pra quando usarmos gerador com áudio nativo.)

## Vozes
São DUAS vozes:
1. **NARRADOR** (fio condutor, clipes 1-8): masculino, grave, pt-BR.
2. **RECEPCIONISTA** (fala citada no clipe 8): feminina, calma, institucional, fria.

## Âncora do NARRADOR (colar na direção de TTS / bloco de narração)
```
NARRATOR: one single off-screen adult male Brazilian Portuguese (pt-BR) narrator across the entire video — deep, grave, low-pitched, slow and restrained, calm but ominous, dry close studio sound, serious horror/suspense tone. Keep the SAME voice, timbre, accent and pace in every clip. Speak each line exactly once, do not shout, no accent drift to European Portuguese.
```

## Âncora da RECEPCIONISTA (só a fala do clipe 8)
```
RECEPTIONIST VOICE: one adult female Brazilian Portuguese (pt-BR) speaker — calm, composed, institutional and cold, almost gentle, lower volume than the narrator, a tired sigh before the line. She states the horror plainly, without fear, as if reciting a house rule. No shouting. Line: "Mas eles não eram gente — eram brancos por inteiro, e os olhos, completamente vermelhos."
```

## Entrega da fala da recepcionista (direção)
- Precede com um SUSPIRO audível (o "ela suspirou" do roteiro).
- Ritmo LENTO, pausa antes de "completamente vermelhos" — é o frame do payoff; a fala "assina" o freeze do olho.
- Volume um pouco abaixo do narrador (intimista); o bed faz ducking sob ela.

## Notas / fallback
- Se o TTS não entregar uma 2ª voz feminina convincente (D1 do consenso), fallback: o NARRADOR diz a fala como citação ("...e disse: eles não eram gente...") — não bloqueia.
- Legenda sempre em pós (`tools/burn-captions.mjs`), independente da voz.
- Mapa de narração (timecodes) = a tabela de legenda do `scripts/01-buraco-FINAL.md`; alimentar `narration[]` do `plan.json` no `add-audio.mjs`.
