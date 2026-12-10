# Âncora de Narração — projeto horror-suspense

Bloco de direção de voz, dono: `diretor-som-mixagem`. Entra em TODO prompt de clipe dos geradores com **áudio nativo** (Veo 3.1 Lite, Kling), pra manter o MESMO tom de narrador no vídeo todo.

## Política de voz (decisão do usuário, 2026-12-10)
- **PADRÃO: voz NATIVA do Veo 3.1 Lite** (guiada pela âncora abaixo). O usuário gostou dela (grave, pt-BR natural, clima de suspense) — economiza a etapa de narração em pós.
- **ALTERNATIVA (a pedido): voz Bodi via `tools/add-audio.mjs`** — voz 100% fixa/consistente. Usar quando a consistência exata de voz entre clipes importar, ou quando o usuário pedir. A via continua pronta.
- Ressalva: o Veo não trava um ID de voz; a âncora reduz, mas não elimina, variação leve de voz entre clipes.

## Âncora (colar no bloco AUDIO/NARRATION de cada prompt Veo/Kling)
```
NARRATOR: one single off-screen adult male Brazilian Portuguese (pt-BR) narrator across the entire video — deep, grave, low-pitched, slow and restrained, calm but ominous, dry close studio sound, serious horror/suspense tone. Keep the SAME voice, timbre, accent and pace in every clip. Speak the line exactly once, do not shout, no accent drift to European Portuguese.
```

## Notas
- Se um clipe sair com voz destoante, regerar só aquele clipe (barato no Veo, $0,15) OU trocar pra Bodi naquele clipe.
- Para legenda, sempre em pós (`tools/burn-captions.mjs`) — independente da voz.
