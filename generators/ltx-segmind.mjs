#!/usr/bin/env node
// ============================================================================
// LTX-2-19B (Lightricks) — Segmind video adapter.  One-shot, ZERO paid
// retries.  No network at install/test time; a real call needs both a
// SEGMIND_API_KEY and the explicit --allow-network flag.  Mirrors the
// conventions of generators/seedance-segmind.mjs (same provider, Segmind).
//
//   Provider : Segmind serverless AI Gateway  (https://segmind.com)
//   Model    : LTX-2-19B — diffusion-based AUDIO+VIDEO foundation model.
//              Slugs: ltx-2-19b-t2v (text-to-video), ltx-2-19b-i2v (image).
//   Endpoint : POST https://api.segmind.com/v1/<slug>
//   Auth     : header  x-api-key: $SEGMIND_API_KEY   (never logged)
//
//   *** NATIVE SYNCHRONIZED AUDIO ***  Unlike Seedance (mute), LTX-2 outputs
//   VIDEO *WITH* audio in one pass — ambient sound, SFX and lip-synced speech
//   are generated together, DERIVED FROM THE PROMPT.  There is NO separate
//   audio flag/field: write the audio intent (narration lines, SFX, meow)
//   INTO the prompt text.  Audio is included at no extra cost.
//
//   COST — billed PER GPU-SECOND, NOT per output second:
//       ~$0.0043 / GPU-second   (Segmind pay-as-you-go)
//     GPU-seconds scale with resolution AND num_frames, so the ONLY way to
//     know the real cost is to CALIBRATE: run small first and read the actual
//     figure from the response/receipt.  Segmind's own example quoted
//     ~76.63 GPU-s -> ~$0.129 for one generation.  // VERIFY per run via
//     the `cost` field the gateway returns (captured into the receipt).
//
//   Request schema (Segmind LTX-2-19B model/API page):
//       prompt (req), negative_prompt, width 256-1280, height 256-1280,
//       num_frames 1-400 (default 161), fps 1-30 (default 24),
//       guidance_scale 1-20 (default 4), seed.  For i2v: + image (data URI
//       or URL).  // VERIFY exact image field name (image) at submit time.
//
//   Set the key (never paste a secret in chat):
//       export SEGMIND_API_KEY="sk-..."
//
//   Usage:
//     node generators/ltx-segmind.mjs \
//       --prompt-file F.txt --output OUT.mp4 \
//       --width 480 --height 854 --num-frames 97 --fps 24 \
//       [--negative-prompt-file N.txt] [--seed N] [--guidance-scale 4] \
//       [--image REF.png] --allow-network
// ============================================================================
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

export const SEGMIND_SIGNUP_URL = 'https://segmind.com';
const API_BASE = 'https://api.segmind.com';
const SLUG_T2V = 'ltx-2-19b-t2v';
const SLUG_I2V = 'ltx-2-19b-i2v';
const GPU_SECOND_USD = 0.0043; // Segmind pay-as-you-go; actual cost is read from the response.

// width/height bounds per Segmind LTX-2-19B page.
const MIN_DIM = 256;
const MAX_DIM = 1280;
const MIN_FRAMES = 1;
const MAX_FRAMES = 400;
const MIN_FPS = 1;
const MAX_FPS = 30;

function printHelp() {
  console.log([
    `LTX-2-19B — Segmind one-shot audio+video adapter (${SEGMIND_SIGNUP_URL})`,
    '',
    'Usage:',
    '  node generators/ltx-segmind.mjs --prompt-file F.txt --output OUT.mp4 \\',
    '    --width 480 --height 854 --num-frames 97 --fps 24 \\',
    '    [--negative-prompt-file N.txt] [--seed N] [--guidance-scale 4] \\',
    '    [--image REF.png] --allow-network',
    '',
    `Slug (t2v) : ${SLUG_T2V}   (i2v: ${SLUG_I2V} when --image given)`,
    `Endpoint   : POST ${API_BASE}/v1/<slug>`,
    'Auth       : x-api-key header from $SEGMIND_API_KEY (never logged)',
    `Cost       : ~$${GPU_SECOND_USD}/GPU-second (NOT per output sec) — CALIBRATE small first`,
    '',
    'NATIVE AUDIO: output .mp4 includes synchronized audio DERIVED FROM THE',
    'PROMPT (ambient/SFX/lip-synced speech). No audio flag — write audio intent',
    'into the prompt text. Audio at no extra cost.',
    '',
    'Safety: requires explicit --allow-network; one submission only, writes',
    '<output>.request.json receipt, performs ZERO automatic paid retries.',
  ].join('\n'));
}

function detectVideoMime(buf) {
  // ISO-BMFF (.mp4): bytes 4..8 == "ftyp".
  if (buf.length > 12 && buf.toString('ascii', 4, 8) === 'ftyp') return 'mp4';
  return null;
}

function encodeLocalImageDataUri(filePath) {
  const ext = path.extname(filePath).toLowerCase();
  const mime = ext === '.png' ? 'image/png' : (ext === '.webp' ? 'image/webp' : 'image/jpeg');
  const b64 = fs.readFileSync(filePath).toString('base64');
  return `data:${mime};base64,${b64}`;
}

// Pull a video URL out of whatever JSON shape Segmind returns.
function extractVideoUrl(json) {
  if (!json || typeof json !== 'object') return null;
  const candidates = [
    json.output,
    json.video,
    json.video_url,
    json.url,
    json.data?.output,
    json.data?.url,
    json.result?.url,
    Array.isArray(json.videos) ? json.videos[0]?.url || json.videos[0] : null,
    Array.isArray(json.output) ? json.output[0] : null,
  ];
  for (const c of candidates) {
    if (typeof c === 'string' && /^https?:\/\//.test(c)) return c;
  }
  return null;
}

// Pull the billed cost (USD or GPU-seconds) out of common gateway shapes.
function extractCost(json) {
  if (!json || typeof json !== 'object') return {};
  const out = {};
  const num = v => (typeof v === 'number' && isFinite(v) ? v : null);
  out.cost_usd = num(json.cost) ?? num(json.data?.cost) ?? num(json.usage?.cost) ?? undefined;
  out.gpu_seconds = num(json.gpu_seconds) ?? num(json.inference_time)
    ?? num(json.data?.gpu_seconds) ?? num(json.usage?.gpu_seconds) ?? undefined;
  return out;
}

async function runCli(args) {
  if (args.includes('--help') || args.includes('-h')) {
    printHelp();
    return;
  }
  if (!args.includes('--allow-network')) {
    throw new Error('Network disabled; require explicit --allow-network after user authorization');
  }
  const apiKey = process.env.SEGMIND_API_KEY;
  if (!apiKey) {
    throw new Error(`Set SEGMIND_API_KEY in the environment (${SEGMIND_SIGNUP_URL}); do not paste it in chat`);
  }

  const getVal = flag => {
    const i = args.indexOf(flag);
    return i >= 0 && args[i + 1] && !args[i + 1].startsWith('--') ? args[i + 1] : null;
  };

  const promptFile = getVal('--prompt-file');
  const prompt = promptFile
    ? fs.readFileSync(path.resolve(promptFile), 'utf8').trim()
    : getVal('--prompt');
  const outArg = getVal('--output');
  if (!prompt) throw new Error('Required --prompt-file (or --prompt)');
  if (!outArg) throw new Error('Required --output');
  if (!/\.mp4$/i.test(outArg)) throw new Error('Output path must end with .mp4');

  const negFile = getVal('--negative-prompt-file');
  const negativePrompt = negFile
    ? fs.readFileSync(path.resolve(negFile), 'utf8').trim()
    : getVal('--negative-prompt');

  const parseDim = (flag, def) => {
    const v = getVal(flag);
    const n = v != null ? parseInt(v, 10) : def;
    if (!Number.isInteger(n) || n < MIN_DIM || n > MAX_DIM) {
      throw new Error(`${flag} must be an integer ${MIN_DIM}-${MAX_DIM}`);
    }
    return n;
  };
  const width = parseDim('--width', 720);
  const height = parseDim('--height', 1280);

  const numFrames = parseInt(getVal('--num-frames') || '97', 10);
  if (!Number.isInteger(numFrames) || numFrames < MIN_FRAMES || numFrames > MAX_FRAMES) {
    throw new Error(`--num-frames must be an integer ${MIN_FRAMES}-${MAX_FRAMES}`);
  }
  const fps = parseInt(getVal('--fps') || '24', 10);
  if (!Number.isInteger(fps) || fps < MIN_FPS || fps > MAX_FPS) {
    throw new Error(`--fps must be an integer ${MIN_FPS}-${MAX_FPS}`);
  }

  const gsArg = getVal('--guidance-scale');
  const guidanceScale = gsArg != null ? parseFloat(gsArg) : 4;
  if (!(guidanceScale >= 1 && guidanceScale <= 20)) {
    throw new Error('--guidance-scale must be a number 1-20');
  }

  const seedArg = getVal('--seed');
  const seed = seedArg != null ? parseInt(seedArg, 10) : null;
  if (seedArg != null && (!Number.isInteger(seed) || seed < 0)) {
    throw new Error('--seed must be a non-negative integer');
  }

  const imageArg = getVal('--image');
  let imageUri = null;
  if (imageArg) {
    const resolved = path.resolve(imageArg);
    if (!/\.(png|jpe?g|webp)$/i.test(resolved) || fs.statSync(resolved).size > 20 * 1024 * 1024) {
      throw new Error('--image must be an existing PNG/JPEG/WEBP up to 20 MiB');
    }
    imageUri = encodeLocalImageDataUri(resolved);
    // // VERIFY whether the field accepts a data: URI or requires a public URL.
  }

  const slug = imageArg ? SLUG_I2V : SLUG_T2V;
  const endpoint = `${API_BASE}/v1/${slug}`;

  const output = path.resolve(outArg);
  const receipt = `${output}.request.json`;
  if (fs.existsSync(output) || fs.existsSync(receipt)) {
    throw new Error('Output or prior request receipt exists; inspect it before any retry');
  }

  // Rough GPU-second estimate is NOT reliable (depends on server GPU + load);
  // the REAL figure is read from the response. We record only output duration.
  const outputSeconds = Math.round((numFrames / fps) * 100) / 100;

  fs.mkdirSync(path.dirname(output), { recursive: true });
  const record = {
    provider: 'segmind',
    model: 'ltx-2-19b',
    api_model: slug,
    endpoint,
    width,
    height,
    num_frames: numFrames,
    fps,
    output_seconds: outputSeconds,
    guidance_scale: guidanceScale,
    image_to_video: Boolean(imageArg),
    seed: seed ?? undefined,
    native_audio: true,
    audio_note: 'LTX-2 outputs native synchronized audio DERIVED FROM THE PROMPT (no audio flag)',
    gpu_second_usd_rate: GPU_SECOND_USD,
    cost_note: 'Billed PER GPU-SECOND; real cost read from response `cost`/`gpu_seconds` if present',
    requested_at: new Date().toISOString(),
    request_id: crypto.randomUUID(),
    status: 'submitted_or_unknown',
    warning: 'One submission only; inspect receipt/provider dashboard before retrying (paid)',
  };
  fs.writeFileSync(receipt, JSON.stringify(record, null, 2), { flag: 'wx' });

  const headers = {
    'x-api-key': apiKey,
    'Content-Type': 'application/json',
  };

  const payload = {
    prompt,
    width,
    height,
    num_frames: numFrames,
    fps,
    guidance_scale: guidanceScale,
  };
  if (negativePrompt) payload.negative_prompt = negativePrompt;
  if (seed != null) payload.seed = seed;
  if (imageUri) payload.image = imageUri; // // VERIFY key name `image` for i2v

  try {
    const sub = await fetch(endpoint, {
      method: 'POST',
      headers,
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(900000), // 15 min, single attempt
    });
    if (!sub.ok) {
      // Capture a short body snippet to aid debugging — never the key (not echoed back).
      let bodySnippet = '';
      try { bodySnippet = (await sub.text()).slice(0, 300); } catch { /* ignore */ }
      record.http_status = sub.status;
      record.error_body = bodySnippet;
      throw new Error(`Segmind submit HTTP ${sub.status}: ${bodySnippet}`);
    }

    const ctype = (sub.headers.get('content-type') || '').toLowerCase();
    let mp4 = null;

    if (ctype.includes('application/json')) {
      const json = await sub.json();
      Object.assign(record, extractCost(json));
      const url = extractVideoUrl(json);
      if (!url) {
        throw new Error('Segmind JSON returned no video URL; inspect provider dashboard (no retry)');
      }
      record.video_url = url;
      const dl = await fetch(url, { signal: AbortSignal.timeout(300000) });
      if (!dl.ok) throw new Error(`Video download HTTP ${dl.status}`);
      mp4 = Buffer.from(await dl.arrayBuffer());
    } else {
      // Raw binary MP4. Cost/GPU-seconds may ride in headers on this provider.
      const hdrCost = parseFloat(sub.headers.get('x-cost') || sub.headers.get('x-inference-cost') || '');
      const hdrGpu = parseFloat(sub.headers.get('x-inference-time') || sub.headers.get('x-gpu-seconds') || '');
      if (isFinite(hdrCost)) record.cost_usd = hdrCost;
      if (isFinite(hdrGpu)) record.gpu_seconds = hdrGpu;
      record.remaining_credits = sub.headers.get('x-remaining-credits') || undefined;
      mp4 = Buffer.from(await sub.arrayBuffer());
    }

    if (!mp4 || mp4.length < 1024 || !detectVideoMime(mp4)) {
      throw new Error('Response was not a valid .mp4 (no ftyp box); inspect provider dashboard (no retry)');
    }

    fs.writeFileSync(output, mp4, { flag: 'wx' });
    Object.assign(record, {
      status: 'complete',
      output,
      bytes: mp4.length,
      sha256: crypto.createHash('sha256').update(mp4).digest('hex'),
    });
    console.log(JSON.stringify({
      output,
      receipt,
      model: 'ltx-2-19b',
      api_model: slug,
      width,
      height,
      num_frames: numFrames,
      fps,
      output_seconds: outputSeconds,
      bytes: mp4.length,
      native_audio: true,
      cost_usd: record.cost_usd,
      gpu_seconds: record.gpu_seconds,
      remaining_credits: record.remaining_credits,
    }));
  } catch (err) {
    record.status = 'failed_or_unknown';
    record.error = err.message;
    throw err;
  } finally {
    fs.writeFileSync(receipt, JSON.stringify(record, null, 2));
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  runCli(process.argv.slice(2)).catch(err => {
    console.error(err.message);
    process.exitCode = 1;
  });
}

export { extractVideoUrl, extractCost, detectVideoMime, SLUG_T2V, SLUG_I2V };
