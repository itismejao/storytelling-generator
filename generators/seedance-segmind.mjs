#!/usr/bin/env node
// ============================================================================
// Seedance 1.0 Pro Fast (ByteDance) — Segmind video adapter.  One-shot, ZERO
// paid retries.  No network at install/test time; a real call needs both a
// SEGMIND_API_KEY and the explicit --allow-network flag.
//
//   Provider : Segmind serverless AI Gateway  (https://segmind.com)
//   Model    : Seedance 1.0 Pro Fast  — NOT the pricey flagship "Seedance 2.5
//              Pro / 1.5 Pro".  Exact slug used in the endpoint path:
//                  seedance-1.0-pro-fast
//              (ByteDance id: doubao-seedance-1-0-pro-fast)
//   Endpoint : POST https://api.segmind.com/v1/seedance-1.0-pro-fast
//   Auth     : header  x-api-key: $SEGMIND_API_KEY   (never logged)
//
//   Cost / clip (pay-as-you-go, billed per output second):
//     ~$0.022 / s @ 720p   and   ~$0.048 / s @ 1080p
//       -> 8 s @ 1080p  ≈  $0.38     (0.048 * 8)
//       -> 8 s @ 720p   ≈  $0.18     (0.022 * 8)
//     Segmind's own calculator showed ≈ $0.1038 for a 5 s / 720p clip.
//     Sources: segmind.com/models/seedance-1.0-pro-fast/pricing ,
//              getimg.ai/developers/seedance-v1-pro-fast (per-second rates).
//     // VERIFY exact Segmind per-second rate at submit time — above are the
//     // publicly quoted figures (the ~$0.048/s @1080p in the task brief).
//
//   SILENT MODEL: Seedance outputs video with NO audio.  Narration, SFX and
//   music bed are added afterwards in post with tools/add-audio.mjs
//   (narração + SFX + bed + mix + loudnorm).  This adapter only produces the
//   mute .mp4.
//
//   Set the key (never paste a secret in chat):
//       export SEGMIND_API_KEY="sk-..."
//
//   Usage:
//     node generators/seedance-segmind.mjs \
//       --prompt-file F.txt --output OUT.mp4 \
//       --aspect 9:16 --duration 8 [--resolution 1080p] [--image REF.png] \
//       --allow-network
// ============================================================================
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

export const SEGMIND_SIGNUP_URL = 'https://segmind.com';
const API_MODEL_SLUG = 'seedance-1.0-pro-fast'; // 1.0 Pro Fast — avoid flagship 2.5/1.5 Pro
const API_BASE = 'https://api.segmind.com';
const SYNC_ENDPOINT = `${API_BASE}/v1/${API_MODEL_SLUG}`;
const ASYNC_ENDPOINT = `${API_BASE}/v2/${API_MODEL_SLUG}`; // // VERIFY fallback async flow

// Per Segmind model page: 480p / 720p / 1080p and 16:9, 4:3, 1:1, 3:4, 9:16.
const VALID_RESOLUTIONS = ['480p', '720p', '1080p'];
const VALID_ASPECTS = ['16:9', '4:3', '1:1', '3:4', '9:16'];
// Segmind quotes durations of 5 or 10 s; we accept the integer range it spans
// so a brief's "8" still submits. // VERIFY whether 8 is accepted or is snapped
// to 5/10 server-side (some Seedance tiers only allow 5 or 10).
const MIN_DURATION = 3;
const MAX_DURATION = 12;

function printHelp() {
  console.log([
    `Seedance 1.0 Pro Fast — Segmind one-shot video adapter (${SEGMIND_SIGNUP_URL})`,
    '',
    'Usage:',
    '  node generators/seedance-segmind.mjs --prompt-file F.txt --output OUT.mp4 \\',
    '    --aspect 9:16 --duration 8 [--resolution 720p|1080p|480p] [--image REF.png] \\',
    '    [--seed N] [--camera-fixed] --allow-network',
    '',
    `Model slug : ${API_MODEL_SLUG}  (1.0 Pro Fast — NOT the costly 2.5/1.5 Pro)`,
    `Endpoint   : POST ${SYNC_ENDPOINT}`,
    'Auth       : x-api-key header from $SEGMIND_API_KEY (never logged)',
    'Cost       : ~$0.022/s @720p, ~$0.048/s @1080p  (8s@1080p ≈ $0.38)',
    '',
    'SILENT model: output .mp4 has NO audio. Add narration/SFX/bed in post',
    'with tools/add-audio.mjs.',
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

// Pull a video URL out of whatever JSON shape Segmind returns. // VERIFY: the
// sync model page describes "model output (e.g. video URL)"; the async V2 flow
// puts it under "output". We probe the common shapes defensively.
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

  const aspect = getVal('--aspect') || '9:16';
  if (!VALID_ASPECTS.includes(aspect)) {
    throw new Error(`Invalid --aspect; supported: ${VALID_ASPECTS.join(', ')}`);
  }
  const resolution = getVal('--resolution') || '1080p';
  if (!VALID_RESOLUTIONS.includes(resolution)) {
    throw new Error(`Invalid --resolution; supported: ${VALID_RESOLUTIONS.join(', ')}`);
  }
  const duration = parseInt(getVal('--duration') || '8', 10);
  if (!Number.isInteger(duration) || duration < MIN_DURATION || duration > MAX_DURATION) {
    throw new Error(`--duration must be an integer ${MIN_DURATION}-${MAX_DURATION} seconds`);
  }

  const seedArg = getVal('--seed');
  const seed = seedArg != null ? parseInt(seedArg, 10) : null;
  if (seedArg != null && (!Number.isInteger(seed) || seed < 1 || seed > 999999)) {
    throw new Error('--seed must be an integer 1-999999');
  }
  const cameraFixed = args.includes('--camera-fixed');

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

  const output = path.resolve(outArg);
  const receipt = `${output}.request.json`;
  if (fs.existsSync(output) || fs.existsSync(receipt)) {
    throw new Error('Output or prior request receipt exists; inspect it before any retry');
  }

  // Estimated cost (per-second rate * duration). Informational only.
  const perSecond = resolution === '1080p' ? 0.048 : (resolution === '720p' ? 0.022 : 0.018); // // VERIFY 480p rate
  const estCostUsd = Math.round(perSecond * duration * 1000) / 1000;

  fs.mkdirSync(path.dirname(output), { recursive: true });
  const record = {
    provider: 'segmind',
    model: 'seedance-1.0-pro-fast',
    api_model: API_MODEL_SLUG,
    endpoint: SYNC_ENDPOINT,
    aspect,
    resolution,
    duration_seconds: duration,
    image_to_video: Boolean(imageArg),
    seed: seed ?? undefined,
    camera_fixed: cameraFixed,
    silent: true,
    audio_note: 'Seedance output is MUTE; add narration/SFX/bed in post with tools/add-audio.mjs',
    est_cost_usd: estCostUsd,
    est_cost_basis: `${perSecond}/s * ${duration}s @ ${resolution}`,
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

  // Request body — field names per Segmind Seedance 1.0 Pro Fast model page.
  const payload = {
    prompt,
    duration,            // integer seconds        // VERIFY accepts 8 (vs only 5/10)
    resolution,          // "480p" | "720p" | "1080p"
    aspect_ratio: aspect, // // VERIFY exact key name (aspect_ratio)
  };
  if (seed != null) payload.seed = seed;
  if (cameraFixed) payload.camera_fixed = true;
  if (imageUri) payload.image_url = imageUri; // // VERIFY key name image_url for image-to-video

  try {
    const sub = await fetch(SYNC_ENDPOINT, {
      method: 'POST',
      headers,
      // Segmind video models may run long; the sync endpoint can hold the
      // connection open. Generous timeout, single attempt.
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(900000), // 15 min  // VERIFY sync hold vs async V2
    });
    if (!sub.ok) {
      throw new Error(`Segmind submit HTTP ${sub.status}; response body deliberately omitted`);
    }

    // Response is either raw MP4 bytes (sync) or JSON pointing at a video URL
    // (async/gateway). Branch on content-type, verify, download if needed.
    const ctype = (sub.headers.get('content-type') || '').toLowerCase();
    let mp4 = null;

    if (ctype.includes('application/json')) {
      const json = await sub.json();
      const url = extractVideoUrl(json);
      if (typeof json?.cost === 'number') record.cost_usd = json.cost; // // VERIFY cost field
      if (!url) {
        throw new Error('Segmind JSON returned no video URL; inspect provider dashboard (no retry)');
      }
      record.video_url = url;
      const dl = await fetch(url, { signal: AbortSignal.timeout(300000) });
      if (!dl.ok) throw new Error(`Video download HTTP ${dl.status}`);
      mp4 = Buffer.from(await dl.arrayBuffer());
    } else {
      // Treat as raw binary MP4.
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
      model: 'seedance-1.0-pro-fast',
      aspect,
      resolution,
      duration,
      bytes: mp4.length,
      silent: true,
      est_cost_usd: estCostUsd,
      next: 'Add audio in post with tools/add-audio.mjs (Seedance is mute)',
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

export { extractVideoUrl, detectVideoMime, API_MODEL_SLUG, SYNC_ENDPOINT, ASYNC_ENDPOINT };
