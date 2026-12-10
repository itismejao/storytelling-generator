// Render programático via API @remotion/renderer.
// Via reutilizável: Claude escreve uma composição -> este script bundla e renderiza MP4.
//
// Uso:
//   node render.mjs [compId] [outFile]
//   node render.mjs HorrorIntro out/demo.mp4
//
// Props extras podem ser passadas via --props '{"line1":"..."}'.
import { bundle } from '@remotion/bundler';
import { renderMedia, selectComposition } from '@remotion/renderer';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const argv = process.argv.slice(2);
const compId = argv[0] || 'HorrorIntro';
const outFile = argv[1] || 'out/demo.mp4';
const propsIdx = argv.indexOf('--props');
const inputProps = propsIdx >= 0 ? JSON.parse(argv[propsIdx + 1]) : {};

const outPath = path.isAbsolute(outFile) ? outFile : path.join(__dirname, outFile);

const t0 = Date.now();
console.log(`[motion] Bundling...`);
const bundleLocation = await bundle({
  entryPoint: path.join(__dirname, 'src', 'index.ts'),
  // webpackOverride opcional aqui se precisar.
});
console.log(`[motion] Bundle pronto (${((Date.now() - t0) / 1000).toFixed(1)}s)`);

console.log(`[motion] Selecionando composição "${compId}"...`);
const composition = await selectComposition({
  serveUrl: bundleLocation,
  id: compId,
  inputProps,
});

console.log(
  `[motion] Render ${composition.width}x${composition.height} @ ${composition.fps}fps, ${composition.durationInFrames} frames -> ${outPath}`
);

await renderMedia({
  composition,
  serveUrl: bundleLocation,
  codec: 'h264',
  outputLocation: outPath,
  inputProps,
  // WebGL (Three.js) em headless: ANGLE é o renderer mais estável.
  chromiumOptions: { gl: 'angle' },
  onProgress: ({ progress }) => {
    process.stdout.write(`\r[motion] ${Math.round(progress * 100)}%   `);
  },
});

console.log(
  `\n[motion] OK em ${((Date.now() - t0) / 1000).toFixed(1)}s -> ${outPath}`
);
