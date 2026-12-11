# Motor de motion graphics — veredito (2026-12) e o que adicionar

Pergunta: existe algo melhor que Three.js pro nosso pipeline (Remotion, render headless Chromium/WebGL)?
**Resposta: não como NÚCLEO.** Já rodamos **react-three-fiber** (`@remotion/three`; ex.: `motion/src/components/BrickWall3D.tsx`, animado por `useCurrentFrame()`). Os ganhos são ADITIVOS, por eixo.

## Ranking (pro nosso caso)
1. **Blender headless (Cycles/EEVEE Next), Python** — ÚNICO salto de QUALIDADE real: GI, volumetria (névoa/god-rays oclusos), sombra suave, SSS — o que WebGL não faz. Fluxo: renderiza PNG/EXR offline → compõe no Remotion (`<Img>`+`staticFile`) / FFmpeg. **Lento** (minutos/frame no Mac M-series; rápido na GPU do Windows) → só **hero shots**, não todo frame. GPL (grátis).
2. **drei + GSAP** sobre o R3F atual — maior ganho de DX, risco ~zero. drei (MIT): helpers/câmeras/`<Text>`/efeitos. **GSAP 100% grátis desde 2025** (easing/timeline/tipografia cinética) — determinístico com timeline pausada + `.seek(frame/fps)`; ver `remotion-gsap`.
3. **PixiJS v8** (MIT, já temos) — 2D chapado (sprites/filtros/partículas/texto), sem overhead 3D. v8 default = WebGL (estável headless).
4. **Rive / Lottie** (opcional) — vetor 2D, pacotes nativos `@remotion/rive` e `@remotion/lottie` (determinísticos). Rive editor free tem splash (pago remove); Lottie free = Glaxnimate/Cavalry (expressões do AE quebram determinismo).
5. **Theatre.js** — segurar (core Apache-2.0 mas upstream incerto; Studio AGPL).

## NÃO trocar
- **Babylon.js / PlayCanvas** — rewrite completo, **sem integração Remotion**, bundle ~3×. Pós-FX deles a gente reproduz.
- **WebGPU** (Three WebGPURenderer / `@remotion/three/webgpu`) — **esperar**: ainda "experimental", flags headless + risco de divergência de render (determinismo).

## Plano de ação
- **Fácil/agora ($0, baixo risco):** instalar `@react-three/drei` + `gsap` no `motion/` e usar nos próximos vídeos (tipografia cinética + easing).
- **Salto de qualidade (hero shots):** montar um render Blender headless scriptado (melhor na **GPU do Windows**) → sequência de frames → Remotion/FFmpeg. Adicionar ao TODO do Windows.
- Núcleo segue **Three.js via R3F**; Pixi pro 2D; Rive/Lottie se precisar de vetor.

Fontes: @remotion/three, drei (npm), gsap.com/pricing, blender.org, @remotion/rive, @remotion/lottie, pixijs v8.
