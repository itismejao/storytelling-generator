// Compõe o áudio FINAL (narração TTS cacheada + bed drone contínuo + 24 SFX
// reais finalizados) sobre o render MUDO do Remotion.
//   1) node render.mjs GatoPreto out/gato-preto-SILENT.mp4
//   2) node assets/mix-audio.mjs   -> out/gato-preto-MOTION.mp4
//
// Narração: assets/narr/01..09.wav (CACHEADA — nunca regerar).
// SFX reais: assets/sfx/*.wav (copiados de projects/.../renders/sfx/FINISHED-*).
//
// RE-TIMING: os SFX são colados nos tempos da MOTION GRAPHICS (SCENE_STARTS
// @30fps), NÃO na antiga grade de 72s/8s. Cenas (start s): 0, 7.5, 14.5, 22.0,
// 28.5, 36.5, 44.0, 51.0, 59.0 (total 67.5s). Cortes internos sincronizados:
// match-cut cena3 @17.67s, impacto/corte-pra-preto cena6 @41.17s, parede
// "responde" cena8 @55.96s, reveal caveira cena9 @63.67s.
//
// Bed drone contínuo sob tudo; SFX 1 causal dominante por beat; TUDO duckado
// sob a narração (sidechaincompress, narração é rei); master loudnorm -14 LUFS.
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const MOTION = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const A = `${MOTION}/assets/sfx`;
const W = `${MOTION}/assets/narr`;
const VID = `${MOTION}/out/gato-preto-SILENT.mp4`;
const OUT = `${MOTION}/out/gato-preto-MOTION.mp4`;

// Narração: início de cada cena + ~0.7s de lead (casa com CAP_AT=22f).
const SCENE_STARTS = [0, 7.5, 14.5, 22.0, 28.5, 36.5, 44.0, 51.0, 59.0];
const NARR = SCENE_STARTS.map((s) => s + 0.7);

// ---------------------------------------------------------------------------
// SFX por beat, re-cronometrados aos tempos da motion graphics.
// gain em dB (preset CONSENSO). at = segundos na timeline final.
// ---------------------------------------------------------------------------
const toVol = (db) => Math.pow(10, db / 20); // dB -> fator linear
const SFX = [
  // cena 1 HOOK (0.0-7.5): ar morto + choro ABAFADO ambíguo (call #1), tardio
  { f: 'wind-cellar.wav',     at: 0.0,  db: -22 },
  { f: 'cry-muffled-b1.wav',  at: 6.0,  db: -14 },
  // cena 2 SETUP (7.5-14.5): drone azedando + tombo da garrafa de vinho
  { f: 'drone-sour-b2.wav',   at: 7.6,  db: -20 },
  { f: 'glass.wav',           at: 11.2, db: -11 },  // garrafa/vinho tomba
  // cena 3 VIRADA (14.5-22.0): batida pré-corte -> STING no match-cut @17.67 -> fogo
  { f: 'heartbeat.wav',       at: 15.0, db: -16 },
  { f: 'sting-cut-b3.wav',    at: 17.5, db: -8  },  // seco no match-cut
  { f: 'fire-b3.wav',         at: 17.8, db: -15 },  // fogo rugindo pós-corte
  // cena 4 GATO (22.0-28.5): vento dos escombros + 1 miado suave distante
  { f: 'wind-ruins-b4.wav',   at: 22.1, db: -19 },
  { f: 'meow-soft-b4.wav',    at: 26.0, db: -16 },
  // cena 5 ODIO (28.5-36.5): garras seguindo + drone ansioso + batida escalando
  { f: 'claws-scuttle-b5.wav',at: 29.0, db: -17 },
  { f: 'anxious-drone-b5.wav',at: 29.2, db: -19 },
  { f: 'heartbeat.wav',       at: 33.0, db: -14 },  // escala no pavor->odio
  // cena 6 CLIMAX (36.5-44.0): batida no pico + hiss + IMPACTO no corte @41.17
  { f: 'heartbeat.wav',       at: 37.0, db: -11 },
  { f: 'cat-hiss-b6.wav',     at: 39.6, db: -13 },
  { f: 'impact-axe-b6.wav',   at: 41.0, db: -5  },  // IMPACTO seco no corte-pra-preto
  // cena 7 EMPAREDA (44.0-51.0): raspar argamassa + tijolo sobre tijolo
  { f: 'mortar-scrape-b7.wav',at: 44.6, db: -16 },
  { f: 'brick-lay-b7.wav',    at: 47.6, db: -14 },
  // cena 8 TENSAO (51.0-59.0): passos + lampiao + QUASE-miado crescendo (call #2) @55.96
  { f: 'police-steps-b8.wav', at: 52.0, db: -17 },
  { f: 'lantern-creak-b8.wav',at: 53.2, db: -18 },
  { f: 'nearmeow-b8.wav',     at: 55.8, db: -11 },  // quase-miado através do tijolo
  // cena 9 PAYOFF (59.0-67.5): reboco + MIADO CLARO (call #3) + STING final no freeze
  { f: 'plaster-crumble-b9.wav', at: 60.5, db: -13 },
  { f: 'meow-clear-b9.wav',   at: 63.7, db: -7  },  // MIADO CLARO (resposta final)
  { f: 'sting-final-b9.wav',  at: 64.2, db: -5  },  // sting sobre o freeze da caveira
];

// ---------------------------------------------------------------------------
// Monta os inputs do ffmpeg.
// índice 0 = vídeo; 1 = bed; 2..10 = narração 01..09; 11.. = SFX.
// ---------------------------------------------------------------------------
const inputs = ['-i', VID, '-i', `${A}/bed-drone.wav`];
for (const n of ['01','02','03','04','05','06','07','08','09']) inputs.push('-i', `${W}/${n}.wav`);
for (const s of SFX) inputs.push('-i', `${A}/${s.f}`);

const SR = 'aformat=sample_rates=44100:channel_layouts=mono';
let fc = '';

// Bed contínuo: loopa (bed=25.4s, vídeo=67.5s), fade-in 1s / fade-out 2.5s, baixo.
fc += `[1:a]${SR},aloop=loop=-1:size=2e9,atrim=0:67.5,`;
fc += `volume=${toVol(-20).toFixed(3)},afade=t=in:st=0:d=1,afade=t=out:st=65:d=2.5[bed];`;

// Narração: delay por cena, leve boost (voz é rei).
const narrLabels = [];
NARR.forEach((t, i) => {
  const idx = i + 2;
  const ms = Math.round(t * 1000);
  fc += `[${idx}:a]${SR},adelay=${ms}|${ms},volume=1.6[nar${i}];`;
  narrLabels.push(`[nar${i}]`);
});
// Soma só a narração num barramento (usado como voz + como key do ducking).
fc += `${narrLabels.join('')}amix=inputs=${narrLabels.length}:normalize=0:dropout_transition=0[narr];`;
fc += `[narr]asplit=2[narrOut][narrKey];`;

// SFX: cada um com delay + gain.
const sfxLabels = [];
SFX.forEach((s, i) => {
  const base = 11 + i;
  const ms = Math.round(s.at * 1000);
  fc += `[${base}:a]${SR},adelay=${ms}|${ms},volume=${toVol(s.db).toFixed(3)}[sfx${i}];`;
  sfxLabels.push(`[sfx${i}]`);
});

// Barramento "cama" = bed + todos os SFX (tudo que fica SOB a narração).
const bedBusInputs = `[bed]${sfxLabels.join('')}`;
const bedBusCount = 1 + sfxLabels.length;
fc += `${bedBusInputs}amix=inputs=${bedBusCount}:normalize=0:dropout_transition=0[bedbus];`;

// Ducking: abaixa a cama sob a narração (narração = key). Narração é rei.
fc += `[bedbus][narrKey]sidechaincompress=threshold=0.03:ratio=6:attack=20:release=400:makeup=1[ducked];`;

// Mix final: cama duckada + narração. loudnorm em DOIS PASSOS p/ cravar -14 LUFS.
const preLoud = `[ducked][narrOut]amix=inputs=2:normalize=0:dropout_transition=0[premix]`;

// PASSO 1 — mede o premix (loudnorm print_format=json), sem gravar vídeo.
const measureFc = fc + preLoud + `;[premix]apad,atrim=0:67.5,loudnorm=I=-14:TP=-1:LRA=11:print_format=json[m]`;
const measureArgs = ['-y', '-v', 'info', ...inputs,
  '-filter_complex', measureFc, '-map', '[m]', '-f', 'null', '-'];
const m = spawnSync('ffmpeg', measureArgs, { encoding: 'utf8' });
const jsonMatch = (m.stderr || '').match(/\{[\s\S]*?\}/g);
const meas = jsonMatch ? JSON.parse(jsonMatch[jsonMatch.length - 1]) : null;
if (meas) {
  console.log('[loudnorm pass1]', meas.input_i, 'LUFS ->', 'TP', meas.input_tp);
}

// PASSO 2 — aplica loudnorm linear com os valores medidos (crava -14).
let loud = `loudnorm=I=-14:TP=-1:LRA=11`;
if (meas) {
  loud += `:measured_I=${meas.input_i}:measured_TP=${meas.input_tp}` +
          `:measured_LRA=${meas.input_lra}:measured_thresh=${meas.input_thresh}` +
          `:offset=${meas.target_offset}`;
}
const finalFc = fc + preLoud +
  // apad + atrim garante que o áudio cubra exatamente os 67.5s do vídeo
  // (sidechaincompress encurtava a trilha ~2s; o freeze final fica com silêncio).
  `;[premix]${loud},apad,atrim=0:67.5,aformat=sample_rates=48000:channel_layouts=mono[aout]`;

const args = ['-y', '-v', 'error', ...inputs,
  '-filter_complex', finalFc,
  '-map', '0:v', '-map', '[aout]',
  '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-shortest', OUT];

const r = spawnSync('ffmpeg', args, { stdio: 'inherit' });
console.log('ffmpeg exit:', r.status);
if (r.status !== 0) process.exit(r.status || 1);
