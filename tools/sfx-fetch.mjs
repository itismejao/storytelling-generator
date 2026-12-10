#!/usr/bin/env node
// ============================================================================
// sfx-fetch.mjs — baixa efeitos sonoros REAIS da Freesound.org (biblioteca CC,
// grátis).  Busca por texto, filtra por licença e duração, baixa o PREVIEW de
// alta qualidade (token basta — sem OAuth) e transcodifica pra WAV 48 kHz.
// Grava os créditos/licença em credits.json pra você poder gerar a lista de
// atribuição.  Os arquivos saem prontos pro plano do add-audio.mjs via
// { "file": "..." } (opcionalmente passe por sfx-finish.mjs pra "acabamento").
//
//   Requer:  FREESOUND_API_KEY no .env  (crie grátis em
//            https://freesound.org/apiv2/apply/  — registre um app, copie o token)
//            ffmpeg no PATH (já temos).
//   Segurança: exige --allow-network; o token NUNCA é logado.
//
//   Uso:
//     node tools/sfx-fetch.mjs --query "heartbeat slow" \
//       --license cc0 --min-dur 0.2 --max-dur 5 --max 3 \
//       --out projects/horror-suspense/renders/sfx/ --allow-network
//
//   --license  cc0 (default, SEM atribuição) | by (CC-BY, EXIGE crédito)
//   --max      quantos resultados baixar (default 1)
//   --sort     rating_desc (default) | downloads_desc | score
// ============================================================================
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const API = 'https://freesound.org/apiv2/search/text/';
const LICENSE_FILTER = {
  cc0: 'Creative Commons 0',
  by: 'Attribution',
  // CC-BY-NC propositalmente de fora: não usar em conteúdo monetizado.
};

function die(msg) { console.error(msg); process.exit(1); }
function slug(s) { return s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 48); }

async function runCli(argv) {
  const val = (f) => { const i = argv.indexOf(f); return i >= 0 ? argv[i + 1] : undefined; };
  if (argv.includes('--help') || argv.includes('-h')) {
    console.log('node tools/sfx-fetch.mjs --query "..." [--license cc0|by] [--min-dur S] [--max-dur S] [--max N] [--sort rating_desc] --out DIR --allow-network');
    return;
  }
  if (!argv.includes('--allow-network')) die('rede desabilitada; exija --allow-network após autorização do usuário');

  const key = process.env.FREESOUND_API_KEY;
  if (!key) die('defina FREESOUND_API_KEY no .env (token grátis em https://freesound.org/apiv2/apply/); não cole segredo no chat');

  const query = val('--query');
  if (!query) die('--query obrigatório');
  const licenseKey = (val('--license') || 'cc0').toLowerCase();
  if (!LICENSE_FILTER[licenseKey]) die('--license deve ser cc0 ou by');
  const minDur = Number(val('--min-dur') || '0.1');
  const maxDur = Number(val('--max-dur') || '8');
  const max = Math.max(1, parseInt(val('--max') || '1', 10));
  const sort = val('--sort') || 'rating_desc';
  const outDir = val('--out');
  if (!outDir) die('--out DIR obrigatório');
  fs.mkdirSync(path.resolve(outDir), { recursive: true });

  const filter = `license:"${LICENSE_FILTER[licenseKey]}" duration:[${minDur} TO ${maxDur}]`;
  const params = new URLSearchParams({
    query,
    filter,
    sort,
    fields: 'id,name,license,username,previews,duration,avg_rating,url',
    page_size: String(Math.min(Math.max(max, 1), 15)),
  });

  let json;
  try {
    const res = await fetch(`${API}?${params.toString()}`, {
      headers: { Authorization: `Token ${key}` },
      signal: AbortSignal.timeout(30000),
    });
    if (!res.ok) die(`Freesound busca HTTP ${res.status} (corpo omitido)`);
    json = await res.json();
  } catch (err) {
    die(`Freesound busca falhou: ${err.message}`);
  }

  const results = Array.isArray(json.results) ? json.results.slice(0, max) : [];
  if (!results.length) die(`nenhum resultado ${licenseKey.toUpperCase()} para "${query}" em [${minDur},${maxDur}]s`);

  const creditsPath = path.join(path.resolve(outDir), 'credits.json');
  const credits = fs.existsSync(creditsPath) ? JSON.parse(fs.readFileSync(creditsPath, 'utf8')) : [];
  const saved = [];

  for (const r of results) {
    const previewUrl = r.previews?.['preview-hq-ogg'] || r.previews?.['preview-hq-mp3'];
    if (!previewUrl) continue;
    const base = `${slug(query)}-${r.id}`;
    const tmp = path.join(path.resolve(outDir), `${base}.src`);
    const wav = path.join(path.resolve(outDir), `${base}.wav`);
    try {
      // preview acessível com token (header; fallback ?token= se o CDN exigir)
      let dl = await fetch(previewUrl, { headers: { Authorization: `Token ${key}` }, signal: AbortSignal.timeout(60000) });
      if (!dl.ok) dl = await fetch(`${previewUrl}${previewUrl.includes('?') ? '&' : '?'}token=${encodeURIComponent(key)}`, { signal: AbortSignal.timeout(60000) });
      if (!dl.ok) { console.error(`  ! download ${r.id} HTTP ${dl.status} (pulado)`); continue; }
      fs.writeFileSync(tmp, Buffer.from(await dl.arrayBuffer()));
      // transcodifica pra WAV 48 kHz estéreo
      execFileSync('ffmpeg', ['-y', '-i', tmp, '-ar', '48000', '-ac', '2', wav], { stdio: ['ignore', 'ignore', 'ignore'] });
      fs.rmSync(tmp, { force: true });
    } catch (err) {
      console.error(`  ! falha no ${r.id}: ${err.message} (pulado)`);
      fs.rmSync(tmp, { force: true });
      continue;
    }
    const entry = {
      file: path.relative(process.cwd(), wav),
      freesound_id: r.id,
      name: r.name,
      author: r.username,
      license: r.license,
      source_url: r.url || `https://freesound.org/s/${r.id}/`,
      duration: r.duration,
      attribution_required: licenseKey !== 'cc0',
    };
    credits.push(entry);
    saved.push(entry);
  }

  if (!saved.length) die('nada baixado (previews indisponíveis?)');
  fs.writeFileSync(creditsPath, JSON.stringify(credits, null, 2));
  console.log(JSON.stringify({
    query, license: licenseKey, saved: saved.map(s => ({ file: s.file, name: s.name, author: s.author, license: s.license })),
    credits: creditsPath,
    note: licenseKey === 'by' ? 'CC-BY: CREDITE autor+fonte na descrição do vídeo (ver credits.json)' : 'CC0: sem obrigação de atribuição',
  }, null, 2));
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  runCli(process.argv.slice(2)).catch(err => { console.error(err.message); process.exitCode = 1; });
}
