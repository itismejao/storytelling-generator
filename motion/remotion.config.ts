import { Config } from '@remotion/cli/config';

// Config aplicado quando se usa a CLI (remotion studio / remotion render).
// A API de render (@remotion/renderer, usado em render.mjs) NÃO lê este arquivo;
// lá os parâmetros são passados explicitamente.
Config.setVideoImageFormat('jpeg');
Config.setConcurrency(null); // auto (usa os cores disponíveis)
Config.setChromiumOpenGlRenderer('angle'); // melhor p/ WebGL (Three.js) em headless
