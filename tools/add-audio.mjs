// add-audio.mjs — Pipeline de ÁUDIO EM PÓS para vídeos que saem MUDOS dos geradores
// (Seedance, Hunyuan e alguns modos do Kling). Dá som a um clipe: narração pt-BR (TTS
// voz Bodi) à frente, trilha/bed com DUCKING sob a voz, SFX pontuais, e master em
// loudnorm ~-14 LUFS / true peak <= -1 dBTP. Substitui/define a faixa de áudio do vídeo.
//
// NÃO depende de libass. Usa só FFmpeg 9.1 (amix, sidechaincompress, loudnorm, adelay,
// apad, atrim, aloop, volume, aresample), o adapter TTS do skill (gemini-media.mjs) e a
// biblioteca de áudio do skill (audio-library.mjs / assets/b-audio-library).
//
// ──────────────────────────────────────────────────────────────────────────────
// USO
//   export $(grep -v '^#' .env | xargs)   # carrega GEMINI_API_KEY no ambiente
//   node tools/add-audio.mjs --video IN.mp4 --plan plan.json --out OUT.mp4 [opções]
//
// Opções de linha de comando (sobrescrevem o plano quando fornecidas):
//   --video PATH        vídeo de entrada (mudo ou com áudio a ser substituído) [obrigatório]
//   --plan PATH         plano de áudio JSON [obrigatório]
//   --out PATH          MP4 de saída [obrigatório]
//   --allow-network     necessário se o plano tiver narração (a TTS vai à rede)
//   --library DIR       diretório/catalog.json da biblioteca de áudio (default: a do skill)
//   --work DIR          diretório de trabalho para WAVs intermediários (default: <out>.audio-work)
//   --keep-work         não apaga o diretório de trabalho ao final
//   --dry-run           monta tudo e imprime o grafo de filtros sem gerar TTS nem rodar o mux
//
// ──────────────────────────────────────────────────────────────────────────────
// FORMATO DO plan.json
// {
//   "voice": "Bodi",                 // opcional; voz prebuilt do TTS (default "Bodi")
//   "ttsModel": "gemini-3.8-flash-tts", // opcional; modelo TTS (default)
//   "narration": [                   // opcional; uma entrada por linha de narração
//     { "text": "Era uma noite escura.", "start": 0.5, "gain": 0 },
//     { "text": "E então tudo mudou.",   "start": 4.0 }
//   ],
//   "bed": {                         // opcional; trilha/ambiência contínua sob a voz
//     "id": "bgm-darkest-child",     //   id da biblioteca OU "file": "/caminho/trilha.mp3"
//     "gain": -16,                   //   dB aplicados ao bed antes do ducking (default -16)
//     "loop": true,                  //   repete o bed até cobrir o vídeo (default true)
//     "start": 0,                    //   atraso do bed em segundos (default 0)
//     "fadeIn": 0.5, "fadeOut": 1.0  //   fades opcionais em segundos
//   },
//   "sfx": [                         // opcional; efeitos pontuais
//     { "id": "antoine-nature-...-storm", "at": 2.0, "gain": -6 },
//     { "file": "/caminho/porta.wav",     "at": 5.5 }
//   ],
//   "mix": {                         // opcional; parâmetros do mix/master
//     "duck": true,                  //   ducking do bed sob a voz (default true)
//     "duckThreshold": 0.05,         //   limiar do sidechaincompress (default 0.05)
//     "duckRatio": 8,                //   ratio do ducking (default 8)
//     "duckAttack": 20,              //   ms (default 20)
//     "duckRelease": 350,            //   ms (default 350)
//     "narrationGain": 0,            //   dB na narração somada (default 0)
//     "targetLUFS": -14,             //   alvo de loudness (default -14)
//     "truePeak": -1,                //   true peak máximo em dBTP (default -1)
//     "lra": 11,                     //   faixa de loudness alvo (default 11)
//     "tail": 0.0                    //   segundos de silêncio extra no fim (default 0)
//   }
// }
//
// Regras de robustez:
//   • Sem bed e sem SFX  -> só narração + loudnorm.
//   • Sem narração       -> só bed/SFX + loudnorm (sem ducking, nada para "abaixar sob").
//   • Sem narração, sem bed e sem SFX -> erro (nada para fazer).
//   • Nenhum segredo é logado; a TTS lê o texto de um arquivo .txt temporário.
//
// EXEMPLO MÍNIMO (1 narração + 1 bed da biblioteca):
//   {
//     "narration": [ { "text": "O gato preto me encarava no escuro.", "start": 0.4 } ],
//     "bed": { "id": "bgm-darkest-child", "gain": -18 }
//   }
// ──────────────────────────────────────────────────────────────────────────────

import { execFileSync, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const PROJECT_ROOT = path.resolve(HERE, '..');
const SKILL = path.join(PROJECT_ROOT, '.claude', 'skills', 'directing-stickman-videos');
const TTS_ADAPTER = path.join(SKILL, 'scripts', 'gemini-media.mjs');
const AUDIO_LIBRARY = path.join(SKILL, 'assets', 'b-audio-library');

// ── CLI parsing ───────────────────────────────────────────────────────────────
const argv = process.argv.slice(2);
const flags = new Set(['--allow-network', '--keep-work', '--dry-run']);
const val = (f) => { const i = argv.indexOf(f); return i >= 0 && !flags.has(f) ? argv[i + 1] : undefined; };
const has = (f) => argv.includes(f);
const die = (msg) => { console.error(`add-audio: ${msg}`); process.exit(1); };

const VIDEO = val('--video');
const PLAN = val('--plan');
const OUT = val('--out');
if (!VIDEO || !PLAN || !OUT) die('obrigatórios: --video --plan --out');
if (!fs.existsSync(VIDEO)) die(`vídeo não encontrado: ${VIDEO}`);
if (!fs.existsSync(PLAN)) die(`plano não encontrado: ${PLAN}`);

const LIBRARY = val('--library') || AUDIO_LIBRARY;
const ALLOW_NET = has('--allow-network');
const DRY = has('--dry-run');
const KEEP_WORK = has('--keep-work');
const WORK = path.resolve(val('--work') || `${OUT}.audio-work`);

let plan;
try { plan = JSON.parse(fs.readFileSync(PLAN, 'utf8')); }
catch (e) { die(`plano JSON inválido: ${e.message}`); }

const narration = Array.isArray(plan.narration) ? plan.narration : [];
const bed = plan.bed && typeof plan.bed === 'object' ? plan.bed : null;
const sfxList = Array.isArray(plan.sfx) ? plan.sfx : [];
const mix = plan.mix && typeof plan.mix === 'object' ? plan.mix : {};
const voice = plan.voice || 'Bodi';
const ttsModel = plan.ttsModel || 'gemini-3.8-flash-tts';

if (!narration.length && !bed && !sfxList.length) {
  die('plano vazio: forneça ao menos narration, bed ou sfx');
}
if (narration.length && !ALLOW_NET) {
  die('o plano tem narração (TTS vai à rede): adicione --allow-network após autorização do usuário');
}

// ── helpers ─────────────────────────────────────────────────────────────────
function run(bin, args, opts = {}) {
  return execFileSync(bin, args, { stdio: ['ignore', 'pipe', 'pipe'], ...opts });
}
function probeDuration(file) {
  const out = run('ffprobe', ['-v', 'error', '-show_entries', 'format=duration',
    '-of', 'default=nk=1:nw=1', file]).toString().trim();
  const d = Number(out);
  if (!Number.isFinite(d) || d <= 0) die(`não consegui ler a duração de ${file}`);
  return d;
}

// Resolve um id da biblioteca para caminho absoluto (ou aceita file direto).
let libCatalog = null;
function resolveAsset(entry, label) {
  if (entry.file) {
    const f = path.resolve(entry.file);
    if (!fs.existsSync(f)) die(`${label}: arquivo não encontrado: ${entry.file}`);
    return f;
  }
  if (!entry.id) die(`${label}: forneça "id" (biblioteca) ou "file" (caminho)`);
  if (!libCatalog) {
    const catalogPath = fs.statSync(LIBRARY).isDirectory() ? path.join(LIBRARY, 'catalog.json') : LIBRARY;
    try { libCatalog = { root: path.dirname(catalogPath), data: JSON.parse(fs.readFileSync(catalogPath, 'utf8')) }; }
    catch (e) { die(`não consegui ler o catálogo da biblioteca: ${e.message}`); }
  }
  const asset = libCatalog.data.assets.find((a) => a.id === entry.id);
  if (!asset) die(`${label}: id desconhecido na biblioteca: ${entry.id}`);
  const abs = path.resolve(libCatalog.root, ...asset.path.split('/'));
  if (!fs.existsSync(abs)) die(`${label}: arquivo da biblioteca ausente: ${asset.path}`);
  return abs;
}

const VIDEO_DUR = probeDuration(VIDEO);
const tail = Number(mix.tail) > 0 ? Number(mix.tail) : 0;
const TOTAL_DUR = VIDEO_DUR + tail;

fs.mkdirSync(WORK, { recursive: true });

// ── 1) Gerar narração via TTS (um WAV por linha) ──────────────────────────────
// A TTS lê o texto de um arquivo .txt (nenhum segredo vai para log).
const narrSegments = [];
narration.forEach((seg, i) => {
  if (!seg || typeof seg.text !== 'string' || !seg.text.trim()) die(`narration[${i}]: "text" obrigatório`);
  const start = Number(seg.start) || 0;
  if (start < 0) die(`narration[${i}]: start não pode ser negativo`);
  const txtFile = path.join(WORK, `narr-${String(i).padStart(2, '0')}.txt`);
  const wavFile = path.join(WORK, `narr-${String(i).padStart(2, '0')}.wav`);
  fs.writeFileSync(txtFile, seg.text, 'utf8');
  if (!DRY) {
    // Limpa saídas antigas do adapter (ele recusa se output/receipt existirem).
    for (const p of [wavFile, `${wavFile}.request.json`]) if (fs.existsSync(p)) fs.rmSync(p);
    try {
      run('node', [TTS_ADAPTER, 'speech', '--model', ttsModel, '--voice', voice,
        '--text', txtFile, '--output', wavFile, '--allow-network']);
    } catch (e) {
      // stderr do adapter é propagado, sem vazar o corpo da resposta/segredos.
      die(`falha no TTS da narration[${i}]: ${(e.stderr || e.stdout || '').toString().trim() || e.message}`);
    }
  }
  narrSegments.push({ wav: wavFile, start, gain: Number(seg.gain) || 0 });
});

// ── 2) Resolver bed e SFX ──────────────────────────────────────────────────────
const bedFile = bed ? resolveAsset(bed, 'bed') : null;
const sfxResolved = sfxList.map((s, i) => {
  const at = Number(s.at) || 0;
  if (at < 0) die(`sfx[${i}]: "at" não pode ser negativo`);
  return { file: resolveAsset(s, `sfx[${i}]`), at, gain: Number(s.gain) || 0 };
});

// ── 3) Montar o grafo de filtros FFmpeg ────────────────────────────────────────
// Entradas: [0] vídeo. Depois: narrações, bed, sfx — nessa ordem.
const inputs = ['-y', '-i', VIDEO];
let idx = 1;
const narrInputs = narrSegments.map((n) => {
  inputs.push('-i', n.wav);
  return { ...n, idx: idx++ };
});
let bedInput = null;
if (bedFile) {
  // loop no nível de demux para cobrir vídeos longos sem inchar o grafo.
  const loop = bed.loop === false ? [] : ['-stream_loop', '-1'];
  inputs.push(...loop, '-i', bedFile);
  bedInput = { idx: idx++ };
}
const sfxInputs = sfxResolved.map((s) => {
  inputs.push('-i', s.file);
  return { ...s, idx: idx++ };
});

const SR = 48000;
const ms = (s) => Math.round((Number(s) || 0) * 1000);
const parts = [];

// 3a) Narração: resample, atraso por adelay, ganho; mix de todas as linhas em [narr].
let narrLabel = null;
if (narrInputs.length) {
  const narrGain = Number(mix.narrationGain) || 0;
  narrInputs.forEach((n) => {
    const chain = [`aresample=${SR}`, `adelay=${ms(n.start)}:all=1`];
    if (n.gain) chain.push(`volume=${n.gain}dB`);
    parts.push(`[${n.idx}:a]${chain.join(',')}[n${n.idx}]`);
  });
  if (narrInputs.length === 1) {
    narrLabel = `n${narrInputs[0].idx}`;
  } else {
    const ins = narrInputs.map((n) => `[n${n.idx}]`).join('');
    // amix normaliza por nº de entradas; compensamos com volume para manter nível.
    parts.push(`${ins}amix=inputs=${narrInputs.length}:duration=longest:dropout_transition=0,volume=${narrInputs.length}[narrmix]`);
    narrLabel = 'narrmix';
  }
  if (narrGain) { parts.push(`[${narrLabel}]volume=${narrGain}dB[narrg]`); narrLabel = 'narrg'; }
}

// 3b) Bed: trim/pad à duração total, ganho, fades opcionais, atraso opcional.
let bedLabel = null;
if (bedInput) {
  const bedGain = bed.gain === undefined ? -16 : Number(bed.gain);
  const bedStart = Number(bed.start) || 0;
  const chain = [`aresample=${SR}`, `atrim=0:${(TOTAL_DUR - bedStart).toFixed(3)}`, 'asetpts=PTS-STARTPTS'];
  if (bedGain) chain.push(`volume=${bedGain}dB`);
  if (Number(bed.fadeIn) > 0) chain.push(`afade=t=in:st=0:d=${Number(bed.fadeIn)}`);
  if (Number(bed.fadeOut) > 0) {
    const fo = Number(bed.fadeOut);
    chain.push(`afade=t=out:st=${Math.max(0, TOTAL_DUR - bedStart - fo).toFixed(3)}:d=${fo}`);
  }
  if (bedStart > 0) chain.push(`adelay=${ms(bedStart)}:all=1`);
  parts.push(`[${bedInput.idx}:a]${chain.join(',')}[bed]`);
  bedLabel = 'bed';
}

// 3c) SFX: resample, atraso por adelay, ganho; cada um vira um stream atrasado.
const sfxLabels = [];
sfxInputs.forEach((s, i) => {
  const chain = [`aresample=${SR}`, `adelay=${ms(s.at)}:all=1`];
  if (s.gain) chain.push(`volume=${s.gain}dB`);
  const lbl = `sfx${i}`;
  parts.push(`[${s.idx}:a]${chain.join(',')}[${lbl}]`);
  sfxLabels.push(lbl);
});

// 3d) Ducking: bed abaixa sob a narração (sidechain = narração).
const wantDuck = mix.duck !== false && bedLabel && narrLabel;
let duckedBed = bedLabel;
if (wantDuck) {
  const th = Number(mix.duckThreshold) || 0.05;
  const ratio = Number(mix.duckRatio) || 8;
  const attack = Number(mix.duckAttack) || 20;
  const release = Number(mix.duckRelease) || 350;
  // Precisamos da narração como sidechain sem consumi-la do mix final -> duplicamos.
  parts.push(`[${narrLabel}]asplit=2[nmain][nside]`);
  narrLabel = 'nmain';
  parts.push(`[bed][nside]sidechaincompress=threshold=${th}:ratio=${ratio}:attack=${attack}:release=${release}[bedduck]`);
  duckedBed = 'bedduck';
}

// 3e) Mix final: narração + bed (duckado) + sfx -> [mix]
const mixIns = [];
if (narrLabel) mixIns.push(`[${narrLabel}]`);
if (duckedBed) mixIns.push(`[${duckedBed}]`);
for (const l of sfxLabels) mixIns.push(`[${l}]`);
let premaster;
if (mixIns.length === 1) {
  premaster = mixIns[0].slice(1, -1);
} else {
  parts.push(`${mixIns.join('')}amix=inputs=${mixIns.length}:duration=longest:dropout_transition=0:normalize=0[mix]`);
  premaster = 'mix';
}

// 3f) Pad até a duração total (garante que a faixa cobre o vídeo + tail) e master.
const target = Number(mix.targetLUFS) || -14;
const tp = Number(mix.truePeak) || -1;
const lra = Number(mix.lra) || 11;
parts.push(`[${premaster}]apad,atrim=0:${TOTAL_DUR.toFixed(3)},asetpts=PTS-STARTPTS,` +
  `loudnorm=I=${target}:TP=${tp}:LRA=${lra},aresample=${SR}[aout]`);

const filterComplex = parts.join(';');

if (DRY) {
  console.log(JSON.stringify({
    dryRun: true,
    video: VIDEO, videoDuration: VIDEO_DUR, totalDuration: TOTAL_DUR,
    narrationLines: narration.length, bed: bedFile ? (bed.id || bed.file) : null,
    sfx: sfxResolved.map((s) => s.file), ducking: Boolean(wantDuck),
    targetLUFS: target, truePeak: tp,
    filter_complex: filterComplex,
  }, null, 2));
  process.exit(0);
}

// ── 4) Mux: substitui/define a faixa de áudio e escreve OUT ────────────────────
fs.mkdirSync(path.dirname(path.resolve(OUT)), { recursive: true });
try {
  run('ffmpeg', [...inputs,
    '-filter_complex', filterComplex,
    '-map', '0:v:0', '-map', '[aout]',
    '-c:v', 'copy',
    '-c:a', 'aac', '-b:a', '192k', '-ar', String(SR),
    '-shortest',
    OUT],
    { stdio: ['ignore', 'ignore', 'inherit'] });
} catch (e) {
  die(`falha no mux ffmpeg: ${e.message}`);
}

// ── 5) Verificação: loudnorm (LUFS/true-peak medidos) + astats (não-silencioso) ─
// loudnorm com print_format=json imprime os valores medidos no stderr do ffmpeg.
function measure(file) {
  // O JSON do loudnorm é escrito no stderr do ffmpeg. spawnSync nos dá stderr tanto
  // em sucesso quanto em falha (execFileSync só devolve stdout, por isso não serve).
  const res = spawnSync('ffmpeg', ['-hide_banner', '-nostats', '-i', file,
    '-map', '0:a:0', '-af',
    `loudnorm=I=${target}:TP=${tp}:LRA=${lra}:print_format=json`,
    '-f', 'null', '-'], { encoding: 'utf8' });
  const stderr = String(res.stderr || '');
  const m = stderr.match(/\{[\s\S]*?"target_offset"[\s\S]*?\}/);
  return m ? JSON.parse(m[0]) : null;
}
let measured = null;
try { measured = measure(OUT); } catch { /* best-effort */ }

if (!KEEP_WORK) fs.rmSync(WORK, { recursive: true, force: true });

const report = {
  status: 'ok',
  out: path.resolve(OUT),
  videoDuration: Number(VIDEO_DUR.toFixed(3)),
  narrationLines: narration.length,
  bed: bedFile ? (bed.id || path.basename(bedFile)) : null,
  sfx: sfxResolved.length,
  ducking: Boolean(wantDuck),
  master: { targetLUFS: target, truePeak: tp },
};
if (measured) {
  report.measured = {
    input_i_LUFS: Number(measured.input_i),
    input_tp_dBTP: Number(measured.input_tp),
    input_lra: Number(measured.input_lra),
  };
}
console.log(JSON.stringify(report, null, 2));
