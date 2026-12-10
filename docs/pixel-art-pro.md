# Pixel art PROFISSIONAL (grátis) — plano de implementação

Objetivo: sair do pixel stick-man (B7) pra pixel art **bonito e profissional** (personagens/cenários de jogo, iluminação, atmosfera de terror), tudo **grátis + Mac-nativo + integrado ao pipeline Remotion**. (Pesquisa completa num Artifact: https://claude.ai/code/artifact/228f6667-3892-4f4b-9307-6d554829fc60)

## Stack recomendado (PRIMÁRIO)
**Assets CC0 (sem atribuição)** + **PixiJS compositing** + **mood por código**.
- **Assets (baixar, CC0):** 0x72 DungeonTileset II (16×16, tochas/portas + elenco morto-vivo animado) · OpenGameArt "Dungeon Crawl Stone Soup" 32×32 (3000+ tiles/monstros) · Kenney Tiny Dungeon / 1-Bit (atlas XML limpos).
- **Motor (MIT):** PixiJS v8 + pixi-filters v6, montado numa composição Remotion (React), dirigido por `useCurrentFrame()` (determinístico). Filtros: CRTFilter, OldFilmFilter, AdvancedBloom, GodrayFilter, RGBSplit, DisplacementFilter, ColorMatrix.
- **"Pixel de verdade":** light-pools de tocha (gradiente radial, blend multiply/screen) + passe GLSL de **dither Bayer ordenado + quantização de paleta** + grade final via FFmpeg (re-grade sem re-render).

## FASE 2 (opcional) — elenco assinatura por IA local
Draw Things (grátis, Apple-native, ~25-40s/img SDXL, treina LoRA on-device pra personagem consistente) → limpeza obrigatória de pixelização por código (Pillow/Pyxelate/image-q/ImageMagick). Viável no Apple Silicon.

## Ferramentas de apoio
Pixelorama (MIT, recolor/montar personagem) · Tiled (`brew install --cask tiled`) ou LDtk (JSON limpo) pra layout de sala · LibreSprite (backup estilo Aseprite).

## Instalação (macOS) — NÃO rodar sem ok do usuário
```bash
# motor (no projeto motion/)
npm i pixi.js @pixi/react pixi-filters
# ferramentas (opcional)
brew install --cask tiled
# assets: baixar os packs CC0 (0x72 itch.io, OpenGameArt Dungeon Crawl, Kenney) → motion/assets/pixel/
```

## Integração no projeto
Novo motor `motion/src/pixel/` (PixiStage.tsx, atlas.ts, mood.ts, dither.glsl) + `tools/pixel-grade.mjs` + `tools/pixelize.mjs`. Reusa `render.mjs` (ANGLE/WebGL já ligado), as ferramentas de áudio/legenda e os gates de review do B7.

## Licença (crítico)
- Preferir **CC0** (Kenney / 0x72 / Dungeon Crawl) — zero obrigação.
- **Evitar LPC** (CC-BY-SA/GPL — crédito por-artista + share-alike).
- **LoRAs Flux.1-dev = non-commercial** → proibido pra vídeo monetizado; usar SDXL+OpenRAIL ou FLUX.2-klein (Apache).
- Remotion: grátis no nosso porte (≤3 pessoas).

## Veredito da POC (2026-12-10) — honesto
- A engine (PixiJS + dither GLSL em Remotion) funciona, $0. MAS **compor tiles por código numa cena cinematográfica = lamacento/confuso** (luzes aditivas soltas, perspectiva de piso emaranhada, sprite vira "card"). Nem Kenney (fofo) nem 0x72 (turvo) chegaram em "lindo profissional".
- **Próximo passo recomendado = FASE 2 (IA local):** Draw Things + LoRA de pixel SDXL gera cena/personagem coeso num passe → limpeza de pixelização. Produz arte coerente de artista, não amontoado de tiles. A engine Pixi continua útil pra compor/animar/graduar sprites JÁ coesos (ex.: um personagem gerado pela IA + luz/efeitos).
