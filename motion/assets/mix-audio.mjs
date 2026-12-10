// Compõe o áudio (narração TTS + drone + SFX) sobre o render MUDO do Remotion.
//   1) node render.mjs GatoPreto out/gato-preto-SILENT.mp4
//   2) node assets/mix-audio.mjs
// Assets vivem em assets/narr (9 narrações) e assets/sfx (drone/fire/impact/glass/meow).
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const MOTION = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const A = `${MOTION}/assets/sfx`;
const W = `${MOTION}/assets/narr`;
const VID = `${MOTION}/out/gato-preto-SILENT.mp4`;
const OUT = `${MOTION}/out/gato-preto-MOTION.mp4`;

// narration start times (seconds) — scene start + ~0.7s lead
const N = [0.7, 8.2, 15.2, 22.7, 29.2, 37.2, 44.7, 51.7, 59.7];

const inputs = ['-i', VID, '-i', `${A}/drone.wav`];
for (const n of ['01','02','03','04','05','06','07','08','09']) inputs.push('-i', `${W}/${n}.wav`);
inputs.push('-i', `${A}/glass.wav`, '-i', `${A}/fire.wav`, '-i', `${A}/impact.wav`, '-i', `${A}/meow.wav`);

let fc = '[1:a]volume=0.5,aformat=sample_rates=44100:channel_layouts=mono[drone];';
let mix = '[drone]';
N.forEach((t, i) => {
  const idx = i + 2;
  const ms = Math.round(t * 1000);
  fc += `[${idx}:a]aformat=sample_rates=44100:channel_layouts=mono,adelay=${ms}|${ms},volume=1.6[nar${i}];`;
  mix += `[nar${i}]`;
});
// sfx: glass@11.0s, fire@17.5s, impact@41.1s, meow@63.7s
const sfx = [
  [11, 11000, 0.5],
  [12, 17500, 0.7],
  [13, 41100, 1.1],
  [14, 63700, 0.9],
];
sfx.forEach(([inp, ms, vol], i) => {
  fc += `[${inp}:a]aformat=sample_rates=44100:channel_layouts=mono,adelay=${ms}|${ms},volume=${vol}[sfx${i}];`;
  mix += `[sfx${i}]`;
});
const total = 2 + 9 + 4 - 1; // drone+9 narr+4 sfx = 14 streams into amix
fc += `${mix}amix=inputs=14:normalize=0:dropout_transition=0,loudnorm=I=-14:TP=-1:LRA=11[aout]`;

const args = ['-y', '-v', 'error', ...inputs,
  '-filter_complex', fc,
  '-map', '0:v', '-map', '[aout]',
  '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-shortest', OUT];

const r = spawnSync('ffmpeg', args, { stdio: 'inherit' });
console.log('ffmpeg exit:', r.status);
