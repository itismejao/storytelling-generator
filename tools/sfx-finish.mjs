#!/usr/bin/env node
// ============================================================================
// sfx-finish.mjs — "acabamento" de efeito sonoro com SoX (pitch/reverb/EQ).
// É onde o SFX fica BEM-FEITO: pega um sample cru (do Freesound, da biblioteca,
// ou gravado) e aplica uma cadeia de preset — grave/escuro/reverberado, no tom
// de terror/suspense. Saída WAV 48 kHz, pronta pro plano do add-audio.mjs via
// { "file": "..." }.  NÃO usa rede.  Requer `sox` no PATH (brew install sox).
//
//   Uso:
//     node tools/sfx-finish.mjs --in CRU.wav --preset drone --out PRONTO.wav
//     node tools/sfx-finish.mjs --in bricks.wav --preset sting --gain -2 --out sting.wav
//
//   Presets (tom terror/suspense):
//     drone      grave contínuo de pavor  (octava abaixo + reverb longo + lowpass)
//     sting      impacto/pancada seca      (sub + saturação + reverb curto)
//     heartbeat  coração grave/abafado     (pitch down + lowpass + corpo de grave)
//     whisper    sussurro/multidão         (pitch down + reverb + corte de agudo)
//     creak      rangido/estalo com sala   (reverb médio)
//     drip       gota/pingo com sala       (highpass + reverb)
//     ambience   ambiência sombria genérica(reverb amplo suave)
//
//   --gain N   ajuste fino em dB ao final (ex.: -3). Opcional.
// ============================================================================
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

// Cada preset = efeitos SoX aplicados APÓS o arquivo de entrada, antes do rate final.
const PRESETS = {
  drone:     ['gain', '-3', 'pitch', '-1200', 'reverb', '70', '50', '100', '100', '20', '0', 'lowpass', '800'],
  sting:     ['pitch', '-500', 'overdrive', '8', '20', 'bass', '+8', '80', 'reverb', '60', '40', '90', '100', '15', '0', 'lowpass', '1300'],
  heartbeat: ['pitch', '-250', 'lowpass', '260', 'bass', '+6', '70', 'reverb', '20', '40', '60', '100', '8', '0'],
  whisper:   ['pitch', '-700', 'highpass', '280', 'reverb', '55', '50', '100', '100', '10', '0', 'treble', '-6', '2000'],
  creak:     ['reverb', '40', '50', '100', '100', '10', '0'],
  drip:      ['highpass', '200', 'reverb', '45', '50', '100', '100', '10', '0'],
  ambience:  ['pitch', '-300', 'reverb', '65', '40', '100', '100', '25', '0', 'lowpass', '1200'],
};

function die(msg) { console.error(msg); process.exit(1); }

function haveSox() {
  try { execFileSync('sox', ['--version'], { stdio: 'ignore' }); return true; }
  catch { return false; }
}

function runCli(argv) {
  const val = (f) => { const i = argv.indexOf(f); return i >= 0 ? argv[i + 1] : undefined; };
  if (argv.includes('--help') || argv.includes('-h')) {
    console.log('node tools/sfx-finish.mjs --in CRU.wav --preset <' + Object.keys(PRESETS).join('|') + '> --out PRONTO.wav [--gain dB]');
    return;
  }
  if (!haveSox()) die('sox não encontrado no PATH — instale com: brew install sox');

  const input = val('--in');
  const preset = val('--preset');
  const out = val('--out');
  const gainArg = val('--gain');

  if (!input || !fs.existsSync(input)) die('--in: arquivo de entrada inexistente');
  if (!preset || !PRESETS[preset]) die(`--preset inválido; use um de: ${Object.keys(PRESETS).join(', ')}`);
  if (!out || !/\.wav$/i.test(out)) die('--out deve terminar em .wav');
  if (gainArg != null && Number.isNaN(Number(gainArg))) die('--gain deve ser um número em dB');

  fs.mkdirSync(path.dirname(path.resolve(out)), { recursive: true });

  // Cadeia: entrada -> efeitos do preset -> gain opcional -> normaliza (gain -n -1)
  // -> padroniza em 48 kHz estéreo. (gain -n -1 = normaliza deixando -1 dB de teto.)
  const effects = [...PRESETS[preset]];
  if (gainArg != null) effects.push('gain', String(Number(gainArg)));
  effects.push('gain', '-n', '-1', 'rate', '48000', 'channels', '2');

  try {
    execFileSync('sox', [path.resolve(input), path.resolve(out), ...effects], { stdio: ['ignore', 'ignore', 'pipe'] });
  } catch (err) {
    die(`sox falhou: ${(err.stderr || err.message || '').toString().trim()}`);
  }
  const bytes = fs.statSync(out).size;
  console.log(JSON.stringify({ out: path.resolve(out), preset, gain_db: gainArg != null ? Number(gainArg) : null, bytes, sr: 48000 }));
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  runCli(process.argv.slice(2));
}

export { PRESETS };
