// Compõe o áudio FINAL de "O Buraco da Fechadura" (narração TTS cacheada +
// bed drone contínuo + SFX reais finalizados) sobre o render MUDO do Remotion.
//   1) node render.mjs BuracoDaFechadura out/buraco-SILENT.mp4
//   2) node assets/mix-buraco.mjs   -> out/buraco-da-fechadura.mp4
//
// Narração: assets/narr-buraco/01..08 (narrador Bodi) + 08b (recepcionista,
// 2ª voz). SFX reais finalizados: assets/sfx-buraco/*.wav.
//
// TEMPO (motion graphics @30fps): 8 cenas, starts (s): 0, 8, 16, 24, 32, 40,
// 48, 58. Cena 8 = 13s (abriga as duas falas + o reveal final + freeze).
// Total 71.0s.
// REESTRUTURA (LEARNINGS §1d — reveal é a ÚLTIMA imagem): cena 7 = A VERGONHA /
// A CONSULTA (sem olho; vermelho ainda ambíguo). O OLHO só resolve no FIM da
// cena 8, na palavra "...VERMELHOS" da recepcionista, em freeze.
// Cortes internos: giro cena5 ~35.5s + corte ~36.3s; vermelho-in cena6 ~40.9s;
// recuo+corte-balcão cena7 ~52.4s; flashback cena8 ~63.0s; REVEAL do olho +
// blink + STING ~70.0s (frame local 360 da cena 8) = freeze/última imagem.
//
// Call-and-response do AR FRIO (3 texturas do MESMO sopro): cold-whoosh-soft
// (b4, whisper) -> cold-whoosh-mid (b6, ambience) -> wet-blink (b8 REVEAL, drip).
// Bed contínuo sob tudo; SFX duckados sob a narração; master loudnorm -14 LUFS.
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const MOTION = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const A = `${MOTION}/assets/sfx-buraco`;
const W = `${MOTION}/assets/narr-buraco`;
// Entrada/saída opcionais por CLI: node mix-buraco.mjs [silentIn] [out].
// Padrões = Motion Graphics limpo. Para a B3: passar o SILENT-CRT e o out da B3.
// O ÁUDIO é IDÊNTICO nas duas versões (mesma narração/SFX cacheados).
const argv = process.argv.slice(2);
const VID = argv[0]
  ? (path.isAbsolute(argv[0]) ? argv[0] : path.join(MOTION, argv[0]))
  : `${MOTION}/out/buraco-SILENT.mp4`;
const OUT = argv[1]
  ? (path.isAbsolute(argv[1]) ? argv[1] : path.join(MOTION, argv[1]))
  : `${MOTION}/out/buraco-da-fechadura.mp4`;
const DUR = 71.0; // segundos do vídeo

// Narração: início de cada beat + ~0.7s de lead (casa com capAt=22f).
// 9 falas: 01..08 (narrador) + 08b (recepcionista, sobre o freeze do olho).
const NARR = [
  { f: '01.wav',  at: 0.7 },
  { f: '02.wav',  at: 8.7 },
  { f: '03.wav',  at: 16.7 },
  { f: '04.wav',  at: 24.7 },
  { f: '05.wav',  at: 32.7 },
  { f: '06.wav',  at: 40.7 },
  { f: '07.wav',  at: 48.7 }, // narrador: "Ele achou que tinham bloqueado o furo..."
  { f: '08.wav',  at: 58.6 }, // recepcionista: "Você olhou pelo buraco? Um homem matou..."
  { f: '08b.wav', at: 64.9 }, // recepcionista: "...completamente VERMELHOS" dispara o reveal
];

const toVol = (db) => Math.pow(10, db / 20);

// ---------------------------------------------------------------------------
// SFX por beat, re-cronometrados aos tempos da motion graphics (gain em dB).
// ---------------------------------------------------------------------------
const SFX = [
  // cena 1 HOOK (0-8): ambiência morta de lobby + entrega da chave + sino
  { f: 'hotel-amb.wav',        at: 0.0,  db: -22 },
  { f: 'key-handover.wav',     at: 4.2,  db: -15 },
  { f: 'desk-bell.wav',        at: 5.4,  db: -17 },
  // cena 2 PROIBIÇÃO (8-16): ar parado do corredor
  { f: 'corridor-amb.wav',     at: 8.2,  db: -21 },
  // cena 3 TENTAÇÃO (16-24): passos no carpete + maçaneta trancada + batida
  { f: 'carpet-steps.wav',     at: 16.3, db: -17 },
  { f: 'lock-rattle.wav',      at: 19.4, db: -13 },  // trancada (micro-chacoalho)
  { f: 'heartbeat.wav',        at: 22.0, db: -16 },
  // cena 4 1ª ESPIADA / AR FRIO (24-32): cold-whoosh-soft = CALL #1 + batida
  { f: 'cold-whoosh-soft.wav', at: 25.0, db: -12 },  // ar frio pelo furo (call #1)
  { f: 'heartbeat.wav',        at: 28.0, db: -15 },
  // cena 5 VIRADA / FUGA (32-40): giro + STING no corte + passos de fuga
  { f: 'carpet-steps.wav',     at: 35.2, db: -18 },  // o giro / movimento
  { f: 'sting-turn.wav',       at: 36.3, db: -6  },  // STING seco no corte do giro
  { f: 'carpet-steps.wav',     at: 37.2, db: -16 },  // pula pra trás / fuga
  // cena 6 2ª ESPIADA / VERMELHO (40-48): cold-whoosh-mid = CALL #2 + batida
  { f: 'cold-whoosh-mid.wav',  at: 41.0, db: -12 },  // o frio ainda ali (call #2)
  { f: 'heartbeat.wav',        at: 43.5, db: -13 },  // escala (ambíguo -> entender)
  // cena 7 VERGONHA / CONSULTA (48-58): recuo constrangido + passos até o balcão
  // (SEM reveal aqui — o vermelho segue ambíguo). Batida calma de tensão.
  { f: 'heartbeat.wav',        at: 49.5, db: -14 },
  { f: 'carpet-steps.wav',     at: 52.6, db: -18 },  // ele cruza até o balcão
  // cena 8 VERDADE / GUT-PUNCH (58-71): backstory -> flashback surdo -> REVEAL
  // do olho + blink + STING = ÚLTIMA imagem (freeze). Aqui mora o call-response.
  { f: 'heartbeat.wav',        at: 66.5, db: -12 },  // escala rumo ao reveal
  { f: 'flashback-hit.wav',    at: 63.0, db: -13 },  // hit surdo no flashback-silhueta
  { f: 'wet-blink.wav',        at: 70.0, db: -8  },  // o OLHO pisca (resposta do call do ar frio)
  { f: 'sting-reveal.wav',     at: 70.0, db: -5  },  // STING sobre o blink (o reveal)
  { f: 'sting-final.wav',      at: 70.2, db: -4  },  // STING final sobre o FREEZE do olho (última imagem)
];

// ---------------------------------------------------------------------------
const inputs = ['-i', VID, '-i', `${A}/bed-drone.wav`];
for (const n of NARR) inputs.push('-i', `${W}/${n.f}`);
for (const s of SFX) inputs.push('-i', `${A}/${s.f}`);

const SR = 'aformat=sample_rates=44100:channel_layouts=mono';
let fc = '';

// Bed contínuo: loopa, fade-in 1s / fade-out 2.5s, baixo, atravessa os cortes.
fc += `[1:a]${SR},aloop=loop=-1:size=2e9,atrim=0:${DUR},`;
fc += `volume=${toVol(-20).toFixed(3)},afade=t=in:st=0:d=1,afade=t=out:st=${DUR - 2.5}:d=2.5[bed];`;

// Narração: delay por fala, leve boost (voz é rei). Recepcionista um pouco
// abaixo do narrador (intimista) — mas aqui tratamos todas iguais e deixamos o
// ducking do bed/SFX dar o espaço.
const narrLabels = [];
NARR.forEach((n, i) => {
  const idx = i + 2;
  const ms = Math.round(n.at * 1000);
  // 08 + 08b = recepcionista (intimista, um tom abaixo do narrador)
  const vol = (n.f === '08.wav' || n.f === '08b.wav') ? 1.45 : 1.6;
  fc += `[${idx}:a]${SR},adelay=${ms}|${ms},volume=${vol}[nar${i}];`;
  narrLabels.push(`[nar${i}]`);
});
fc += `${narrLabels.join('')}amix=inputs=${narrLabels.length}:normalize=0:dropout_transition=0[narr];`;
fc += `[narr]asplit=2[narrOut][narrKey];`;

// SFX: cada um com delay + gain.
const sfxBase = 2 + NARR.length;
const sfxLabels = [];
SFX.forEach((s, i) => {
  const base = sfxBase + i;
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

const preLoud = `[ducked][narrOut]amix=inputs=2:normalize=0:dropout_transition=0[premix]`;

// PASSO 1 — mede o premix (loudnorm print_format=json).
const measureFc = fc + preLoud + `;[premix]apad,atrim=0:${DUR},loudnorm=I=-14:TP=-1:LRA=11:print_format=json[m]`;
const measureArgs = ['-y', '-v', 'info', ...inputs,
  '-filter_complex', measureFc, '-map', '[m]', '-f', 'null', '-'];
const m = spawnSync('ffmpeg', measureArgs, { encoding: 'utf8' });
const jsonMatch = (m.stderr || '').match(/\{[\s\S]*?\}/g);
const meas = jsonMatch ? JSON.parse(jsonMatch[jsonMatch.length - 1]) : null;
if (meas) console.log('[loudnorm pass1]', meas.input_i, 'LUFS -> TP', meas.input_tp);

// PASSO 2 — aplica loudnorm linear com os valores medidos.
let loud = `loudnorm=I=-14:TP=-1:LRA=11`;
if (meas) {
  loud += `:measured_I=${meas.input_i}:measured_TP=${meas.input_tp}` +
          `:measured_LRA=${meas.input_lra}:measured_thresh=${meas.input_thresh}` +
          `:offset=${meas.target_offset}`;
}
const finalFc = fc + preLoud +
  `;[premix]${loud},apad,atrim=0:${DUR},aformat=sample_rates=48000:channel_layouts=mono[aout]`;

const args = ['-y', '-v', 'error', ...inputs,
  '-filter_complex', finalFc,
  '-map', '0:v', '-map', '[aout]',
  '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-shortest', OUT];

const r = spawnSync('ffmpeg', args, { stdio: 'inherit' });
console.log('ffmpeg exit:', r.status, '->', OUT);
if (r.status !== 0) process.exit(r.status || 1);
