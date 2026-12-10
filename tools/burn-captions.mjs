// Queima legendas (estilo TikTok bold) em um MP4 — pensado para os vídeos do Flow (estilos A),
// que não trazem legenda queimada. Não depende de libass: canvas -> PNG -> overlay (ffmpeg).
//
// Uso:
//   node tools/burn-captions.mjs --video IN.mp4 --srt LEGENDA.srt --out OUT.mp4 [--style tiktok]
//
// O SRT pode vir de: (a) whisper via o skill (scripts/align_captions.py), ou
// (b) escrito à mão a partir do roteiro (sabemos a narração), ou (c) silencedetect do ffmpeg.
import { createCanvas, GlobalFonts } from '@napi-rs/canvas';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const args = process.argv.slice(2);
const val = (f) => { const i = args.indexOf(f); return i >= 0 ? args[i + 1] : undefined; };
const VIDEO = val('--video'), SRT = val('--srt'), OUT = val('--out');
const STYLE = val('--style') || 'tiktok';
if (!VIDEO || !SRT || !OUT) { console.error('Required: --video --srt --out'); process.exit(1); }

GlobalFonts.registerFromPath('/System/Library/Fonts/Supplemental/Arial Black.ttf', 'ArialBlack');
GlobalFonts.registerFromPath('/System/Library/Fonts/Supplemental/Arial.ttf', 'Arial');

// probe resolution
const probe = execFileSync('ffprobe', ['-v', 'error', '-select_streams', 'v:0',
  '-show_entries', 'stream=width,height', '-of', 'csv=p=0', VIDEO]).toString().trim();
const [W, H] = probe.split(',').map(Number);

// parse SRT (supports , or . in timestamps)
function toSec(t) { const m = t.replace(',', '.').match(/(\d+):(\d+):([\d.]+)/); return (+m[1]) * 3600 + (+m[2]) * 60 + (+m[3]); }
const blocks = fs.readFileSync(SRT, 'utf8').replace(/\r/g, '').trim().split(/\n\n+/);
const cues = blocks.map(b => {
  const lines = b.split('\n');
  const tl = lines.find(l => l.includes('-->'));
  if (!tl) return null;
  const [a, z] = tl.split('-->').map(s => toSec(s.trim()));
  const text = lines.slice(lines.indexOf(tl) + 1).join(' ').trim();
  return text ? { start: a, end: z, text } : null;
}).filter(Boolean);

const ASSETS = path.join(path.dirname(OUT), '.caption-assets');
fs.rmSync(ASSETS, { recursive: true, force: true });
fs.mkdirSync(ASSETS, { recursive: true });

function wrap(ctx, text, maxW) {
  const words = text.split(' '); const lines = []; let line = '';
  for (const w of words) { const t = line ? line + ' ' + w : w; if (ctx.measureText(t).width > maxW && line) { lines.push(line); line = w; } else line = t; }
  if (line) lines.push(line); return lines;
}
function renderTikTok(text, file) {
  const c = createCanvas(W, H), ctx = c.getContext('2d');
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const MAXW = W * 0.86;
  // Legenda ENXUTA: fonte bem menor que antes (era 0.085) pra dar destaque ao vídeo,
  // e encolhe sozinha até caber em no máximo 2 linhas (legenda não domina a imagem).
  let fs1 = Math.round(W * 0.056);
  const FLOOR = Math.round(W * 0.042);
  let lines;
  for (;;) {
    ctx.font = `${fs1}px ArialBlack`;
    lines = wrap(ctx, text.toUpperCase(), MAXW);
    if (lines.length <= 2 || fs1 <= FLOOR) break;
    fs1 -= 2;
  }
  ctx.font = `${fs1}px ArialBlack`;
  const lh = fs1 * 1.12;
  // Banda baixa reservada: última linha ~82% da altura — abaixo do sujeito, acima da UI nativa.
  const lastY = H * 0.82;
  const startY = lastY - ((lines.length - 1) * lh);
  ctx.lineJoin = 'round'; ctx.lineWidth = Math.max(5, fs1 * 0.15); ctx.strokeStyle = '#000';
  ctx.fillStyle = '#fff';
  for (let i = 0; i < lines.length; i++) { const y = startY + i * lh; ctx.strokeText(lines[i], W / 2, y); ctx.fillText(lines[i], W / 2, y); }
  fs.writeFileSync(file, c.toBuffer('image/png'));
}

const inputs = ['-y', '-i', VIDEO];
const segs = [];
cues.forEach((cue, i) => {
  const f = path.join(ASSETS, `c${String(i).padStart(3, '0')}.png`);
  renderTikTok(cue.text, f);
  inputs.push('-loop', '1', '-framerate', '30', '-t', String(cue.end), '-i', f);
  segs.push({ idx: i + 1, start: cue.start, end: cue.end });
});
let prev = '0:v'; const parts = [];
segs.forEach((s, k) => {
  const label = k === segs.length - 1 ? 'vout' : `v${s.idx}`;
  parts.push(`[${prev}][${s.idx}:v]overlay=0:0:enable=between(t\\,${s.start}\\,${s.end})[${label}]`);
  prev = label;
});
const fc = parts.join(';');
execFileSync('ffmpeg', [...inputs, '-filter_complex', fc, '-map', '[vout]', '-map', '0:a?',
  '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-r', '30', '-c:a', 'copy', OUT],
  { stdio: ['ignore', 'ignore', 'inherit'] });
console.log('wrote', OUT, `(${W}x${H}, ${cues.length} legendas, estilo ${STYLE})`);
