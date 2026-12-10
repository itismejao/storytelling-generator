# CATÁLOGO — biblioteca de sprites pixel art (CC0)

Dono: agente `diretor-de-pixel-art`. Cresce conforme precisamos de novos elementos. **Só CC0** (ou licença clara, sem share-alike). Registrar pack, licença, conteúdo e URL. Sprites usados são copiados pra `motion/public/pixel/` (p/ `staticFile()`).

| Pack | Licença | Conteúdo | Pasta | URL |
|---|---|---|---|---|
| Kenney "Tiny Dungeon" | CC0 | 16×16 tiles/personagens limpos (fofo) | `kenney_tiny-dungeon/` | https://kenney.nl/assets/tiny-dungeon |
| 0x72 DungeonTileset II | CC0 | 16×16 ANIMADO — zumbis, cavaleiros, necromante, lagartos, paredes, piso, portas, buraco-na-parede | `0x72_dungeon/` | https://0x72.itch.io/dungeontileset-ii |
| Cat sprites (Shepardskin) | **CC0** | gato pequeno de perfil — sentado, em pé, andando, correndo (sprite sheet 137×50). **Recolorido** aqui: corpo → preto, olhos → amarelo-luminoso. 11 poses + skull_fur + mancha em `cat_shepardskin_cc0/` e `public/pixel/cat/` | `cat_shepardskin_cc0/` | https://opengameart.org/content/cat-sprites |

## Derivados / procedurais (feitos neste projeto)
- `cat_shepardskin_cc0/skull_fur.png` — marca de **pelo branco em forma de caveira** (16×18, plana, 2 órbitas + nariz + dentes; NÃO é osso 3D) — reveal do clipe 9. Feito com Pillow.
- `cat_shepardskin_cc0/mancha_0..2.png` — mancha branca/cinza instável, SEM caveira (presságio clipe 5). Feito com Pillow.
- **O "homem" (vitoriano, cartola/sobretudo), vela/lampião, FOGO, FUMAÇA/NÉVOA, parede de tijolos, polícia e todas as LUZES** são **procedurais** no motor `GatoPretoPixelScene.tsx` (Pixi Graphics + texturas) — silhueta controlada (bíblia: homem sempre em silhueta/contraluz) evita drift e dá controle cinematográfico total.

## Faltando (buscar quando a história pedir)
- **Gato preto** (sprite/anim) — pro "O Gato Preto".
- **Figura humana de época** (cavalheiro 1840s, cartola/sobretudo) — recolorir uma silhueta escura serve.
- **Tocha/vela/lampião** standalone (0x72 não tem fonte de luz diegética).
- **Efeitos:** fumaça/névoa, fogo, fagulhas (podem ser por código no motor Pixi).

## Regras
- Preferir **CC0** (sem atribuição). EVITAR LPC (CC-BY-SA/GPL) e LoRAs Flux (non-commercial).
- Packs diretos (zip/raw): baixar via curl/WebFetch. Packs só-itch.io: pedir pro agente principal baixar no navegador.
- Quando faltar peça COESA (personagem assinatura), sinalizar Fase 2 (IA local gera) — ver `docs/pixel-art-pro.md`.
