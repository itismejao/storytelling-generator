#!/usr/bin/env node
// ============================================================================
// fal.ai image adapter — dois modos no mesmo padrão dos outros adapters:
//   --model z-image   Z-Image-Turbo (Alibaba 6B)   ~$0.005/img   (BARATO = default)
//   --model seedream  Seedream 4.0 (ByteDance)      ~$0.025/img   (QUALIDADE, >nano-banana)
//
// Suporta IMAGEM DE REFERÊNCIA (image-to-image / style anchor) — essencial pro
// pipeline B4/B6/B8 (ancorar a arte numa referência de estilo):
//   z-image  : 1 referência (image_url + --strength de denoise)
//   seedream : até 6 referências (image_urls) via o endpoint de edit
//
//   Provider : fal.ai   Auth: header  Authorization: Key $FAL_KEY   (nunca logado)
//   Endpoint : POST https://fal.run/<model-id>   (síncrono; devolve JSON com images[])
//
//   REGRA DE CUSTO DO PROJETO: por padrão use o mais BARATO (z-image). Só use
//   seedream (ou outro mais caro) quando o usuário pedir QUALIDADE explicitamente.
//
//   Set the key (free em https://fal.ai):  export FAL_KEY="..."
//
//   Uso:
//     node generators/fal-image.mjs --model z-image --prompt "..." --output OUT.png \
//       [--reference REF.png] [--strength 0.4] [--aspect 9:16 | --size 1080x1920] \
//       [--seed N] --allow-network
//     node generators/fal-image.mjs --model seedream --prompt-file P.txt --output OUT.png \
//       --reference a.png --reference b.png --aspect 9:16 --allow-network
// ============================================================================
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

export const FAL_SIGNUP_URL = 'https://fal.ai';
const FAL_BASE = 'https://fal.run';

// model -> { t2i endpoint, i2i/edit endpoint, refKey, est $/img }
const MODELS = {
  'z-image': {
    t2i: 'fal-ai/z-image/turbo',
    i2i: 'fal-ai/z-image/turbo/image-to-image',
    refKey: 'image_url',       // single reference
    multiRef: false,
    estCost: 0.005,
  },
  seedream: {
    t2i: 'fal-ai/bytedance/seedream/v4/text-to-image',
    i2i: 'fal-ai/bytedance/seedream/v4/edit',
    refKey: 'image_urls',      // up to 6 references
    multiRef: true,
    estCost: 0.025,
  },
};

// fal image_size presets por aspecto (ou {width,height} via --size)
const ASPECT_PRESET = { '9:16': 'portrait_16_9', '16:9': 'landscape_16_9', '1:1': 'square_hd', '3:4': 'portrait_4_3', '4:3': 'landscape_4_3' };

function die(m) { console.error(m); process.exit(1); }

function dataUri(file) {
  const ext = path.extname(file).toLowerCase();
  const mime = ext === '.jpg' || ext === '.jpeg' ? 'image/jpeg' : (ext === '.webp' ? 'image/webp' : 'image/png');
  return `data:${mime};base64,${fs.readFileSync(file).toString('base64')}`;
}

function detectImageMime(buf) {
  if (buf.length > 8 && buf[0] === 0x89 && buf[1] === 0x50) return 'png';
  if (buf.length > 3 && buf[0] === 0xff && buf[1] === 0xd8) return 'jpg';
  if (buf.length > 12 && buf.toString('ascii', 8, 12) === 'WEBP') return 'webp';
  return null;
}

function extractImageUrl(json) {
  const imgs = json?.images || json?.data?.images || (json?.image ? [json.image] : null);
  if (Array.isArray(imgs) && imgs[0]) {
    const u = typeof imgs[0] === 'string' ? imgs[0] : imgs[0].url;
    if (typeof u === 'string' && /^https?:\/\//.test(u)) return u;
  }
  return null;
}

async function runCli(args) {
  if (args.includes('--help') || args.includes('-h')) {
    console.log([
      'node generators/fal-image.mjs --model z-image|seedream --prompt "..."|--prompt-file F --output OUT.png \\',
      '  [--reference REF.png (repetível; z-image=1, seedream=até 6)] [--strength 0.4] \\',
      '  [--aspect 9:16|16:9|1:1] [--size WxH] [--seed N] --allow-network',
      '',
      'REGRA: default = mais barato (z-image ~$0.005). seedream (~$0.025) só quando pedirem QUALIDADE.',
    ].join('\n'));
    return;
  }
  if (!args.includes('--allow-network')) die('rede desabilitada; exija --allow-network após autorização');
  const key = process.env.FAL_KEY;
  if (!key) die(`defina FAL_KEY no .env (grátis em ${FAL_SIGNUP_URL}); não cole segredo no chat`);

  const val = (f) => { const i = args.indexOf(f); return i >= 0 && args[i + 1] && !args[i + 1].startsWith('--') ? args[i + 1] : null; };
  const allVals = (f) => args.reduce((acc, a, i) => (a === f && args[i + 1] && !args[i + 1].startsWith('--') ? [...acc, args[i + 1]] : acc), []);

  const model = val('--model') || 'z-image';
  if (!MODELS[model]) die(`--model inválido; use: ${Object.keys(MODELS).join(', ')}`);
  const cfg = MODELS[model];

  const promptFile = val('--prompt-file');
  const prompt = promptFile ? fs.readFileSync(path.resolve(promptFile), 'utf8').trim() : val('--prompt');
  if (!prompt) die('requer --prompt ou --prompt-file');
  const outArg = val('--output');
  if (!outArg) die('requer --output');

  const refs = allVals('--reference').map(r => { const p = path.resolve(r); if (!fs.existsSync(p)) die(`--reference inexistente: ${r}`); return p; });
  if (refs.length && !cfg.multiRef && refs.length > 1) console.error(`  ! ${model} usa só 1 referência; usando a 1ª`);
  if (cfg.multiRef && refs.length > 6) die('seedream aceita no máximo 6 referências');

  const aspect = val('--aspect') || '9:16';
  const sizeArg = val('--size'); // WxH
  const seedArg = val('--seed');
  const strength = val('--strength');

  const out = path.resolve(outArg);
  const receipt = `${out}.request.json`;
  if (fs.existsSync(out) || fs.existsSync(receipt)) die('saída ou recibo já existe; inspecione antes de refazer (pago)');
  fs.mkdirSync(path.dirname(out), { recursive: true });

  // monta body
  const useRef = refs.length > 0;
  const endpoint = useRef ? cfg.i2i : cfg.t2i;
  const body = { prompt };
  if (sizeArg && /^\d+x\d+$/.test(sizeArg)) { const [w, h] = sizeArg.split('x').map(Number); body.image_size = { width: w, height: h }; }
  else body.image_size = ASPECT_PRESET[aspect] || 'portrait_16_9';
  if (seedArg != null) body.seed = parseInt(seedArg, 10);
  if (useRef) {
    if (cfg.multiRef) body[cfg.refKey] = refs.map(dataUri);
    else { body[cfg.refKey] = dataUri(refs[0]); if (strength != null) body.strength = Number(strength); }
  }

  const record = {
    provider: 'fal.ai', model, endpoint, image_to_image: useRef, references: refs.length,
    aspect: sizeArg || aspect, seed: seedArg != null ? Number(seedArg) : undefined,
    est_cost_usd: cfg.estCost, requested_at: new Date().toISOString(),
    request_id: crypto.randomUUID(), status: 'submitted_or_unknown',
    warning: 'Uma submissão só; inspecione recibo/dashboard antes de refazer (pago)',
  };
  fs.writeFileSync(receipt, JSON.stringify(record, null, 2), { flag: 'wx' });

  try {
    const res = await fetch(`${FAL_BASE}/${endpoint}`, {
      method: 'POST',
      headers: { Authorization: `Key ${key}`, 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(300000),
    });
    if (!res.ok) throw new Error(`fal HTTP ${res.status} (corpo omitido)`);
    const json = await res.json();
    const url = extractImageUrl(json);
    if (!url) throw new Error('fal não devolveu URL de imagem; inspecione o dashboard (sem retry)');
    record.image_url = url;
    if (typeof json?.timings?.inference === 'number') record.inference_s = json.timings.inference;
    const dl = await fetch(url, { signal: AbortSignal.timeout(120000) });
    if (!dl.ok) throw new Error(`download HTTP ${dl.status}`);
    const buf = Buffer.from(await dl.arrayBuffer());
    if (!buf.length || !detectImageMime(buf)) throw new Error('resposta não é imagem válida (png/jpg/webp)');
    fs.writeFileSync(out, buf, { flag: 'wx' });
    Object.assign(record, { status: 'complete', output: out, bytes: buf.length, sha256: crypto.createHash('sha256').update(buf).digest('hex') });
    console.log(JSON.stringify({ output: out, model, endpoint, references: refs.length, bytes: buf.length, est_cost_usd: cfg.estCost }));
  } catch (err) {
    record.status = 'failed_or_unknown'; record.error = err.message; throw err;
  } finally {
    fs.writeFileSync(receipt, JSON.stringify(record, null, 2));
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  runCli(process.argv.slice(2)).catch(err => { console.error(err.message); process.exitCode = 1; });
}

export { MODELS, extractImageUrl, detectImageMime };
