#!/usr/bin/env node
// ============================================================================
// Wan 2.2 T2V Fast — Segmind text-to-video adapter.  One-shot, ZERO paid
// retries.  No network at install/test time; a real call needs both a
// SEGMIND_API_KEY and the explicit --allow-network flag.
//
//   Provider : Segmind serverless AI Gateway  (https://segmind.com)
//   Model    : Wan 2.2 Text-to-Video FAST (Alibaba Wan 2.2, fast variant).
//              Exact slug used in the endpoint path:
//                  wan-2.2-t2v-fast
//   Endpoint : POST https://api.segmind.com/v1/wan-2.2-t2v-fast   (sync)
//              POST https://api.segmind.com/v2/wan-2.2-t2v-fast   (async V2)
//   Auth     : header  x-api-key: $SEGMIND_API_KEY   (never logged)
//
//   Cost / clip (pay-as-you-go, FLAT per generation — NOT per second):
//     480p -> $0.0625 / generation
//     720p -> $0.125  / generation
//     Source: segmind.com/models/wan-2.2-t2v-fast/pricing (verified 2026-12).
//     NOTE: flat per-clip billing means clip LENGTH does not change the price.
//
//   CLIP LENGTH: Wan 2.2 Fast on Segmind takes num_frames 81-100 at
//     frames_per_second 5-24.  At 16 fps that is ~5.06-6.25 s.  There is NO
//     8 s mode — the brief's "8 s" is clamped to the model's max (100 frames).
//     The adapter maps a requested --duration to num_frames = duration * fps
//     and CLAMPS to [81,100], recording the real resulting seconds.
//
//   SILENT MODEL: Wan 2.2 outputs video with NO audio.  Narration, SFX and
//   music bed are added afterwards in post with tools/add-audio.mjs.  This
//   adapter only produces the mute .mp4.
//
//   Set the key (never paste a secret in chat):
//       export SEGMIND_API_KEY="sk-..."
//
//   Usage:
//     node generators/wan-segmind.mjs \
//       --prompt-file F.txt --output OUT.mp4 \
//       --aspect 9:16 --resolution 720p --duration 6 \
//       [--negative-file N.txt] [--fps 16] [--seed N] [--sample-shift 12] \
//       --allow-network
// ============================================================================
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

export const SEGMIND_SIGNUP_URL = 'https://segmind.com';
const API_MODEL_SLUG = 'wan-2.2-t2v-fast'; // Wan 2.2 T2V FAST variant
const API_BASE = 'https://api.segmind.com';
const SYNC_ENDPOINT = `${API_BASE}/v1/${API_MODEL_SLUG}`;
const ASYNC_ENDPOINT = `${API_BASE}/v2/${API_MODEL_SLUG}`; // // VERIFY async V2 polling flow

// Per Segmind model page: resolution 480p/720p; aspect 16:9 or 9:16 only.
const VALID_RESOLUTIONS = ['480p', '720p'];
const VALID_ASPECTS = ['16:9', '9:16'];
// Wan 2.2 Fast hard limits on Segmind.
const MIN_FRAMES = 81;
const MAX_FRAMES = 100;
const MIN_FPS = 5;
const MAX_FPS = 24;

// Flat per-generation price (NOT per second) — verified from pricing page.
const PRICE_PER_GENERATION = { '480p': 0.0625, '720p': 0.125 };

function printHelp() {
  console.log([
    `Wan 2.2 T2V Fast — Segmind one-shot video adapter (${SEGMIND_SIGNUP_URL})`,
    '',
    'Usage:',
    '  node generators/wan-segmind.mjs --prompt-file F.txt --output OUT.mp4 \\',
    '    --aspect 9:16 --resolution 720p --duration 6 \\',
    '    [--negative-file N.txt] [--fps 16] [--seed N] [--sample-shift 12] \\',
    '    --allow-network',
    '',
    `Model slug : ${API_MODEL_SLUG}`,
    `Endpoint   : POST ${SYNC_ENDPOINT}`,
    'Auth       : x-api-key header from $SEGMIND_API_KEY (never logged)',
    'Cost       : FLAT per generation — $0.0625 @480p, $0.125 @720p (NOT per second)',
    '',
    'Length     : num_frames 81-100 @ fps 5-24. At 16fps => ~5.06-6.25s.',
    '             NO 8s mode; --duration is mapped to frames and CLAMPED to [81,100].',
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

// Pull a video URL out of whatever JSON shape Segmind returns. The sync model
// page describes raw video output; the async V2 flow puts a URL under common
// keys. We probe the common shapes defensively.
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

  const negFile = getVal('--negative-file');
  const negativePrompt = negFile
    ? fs.readFileSync(path.resolve(negFile), 'utf8').trim()
    : getVal('--negative');

  const aspect = getVal('--aspect') || '9:16';
  if (!VALID_ASPECTS.includes(aspect)) {
    throw new Error(`Invalid --aspect; Wan 2.2 Fast supports: ${VALID_ASPECTS.join(', ')}`);
  }
  const resolution = getVal('--resolution') || '720p';
  if (!VALID_RESOLUTIONS.includes(resolution)) {
    throw new Error(`Invalid --resolution; Wan 2.2 Fast supports: ${VALID_RESOLUTIONS.join(', ')}`);
  }

  const fps = parseInt(getVal('--fps') || '16', 10);
  if (!Number.isInteger(fps) || fps < MIN_FPS || fps > MAX_FPS) {
    throw new Error(`--fps must be an integer ${MIN_FPS}-${MAX_FPS}`);
  }

  // Map requested seconds to num_frames, then CLAMP to the model's [81,100].
  const reqDuration = parseFloat(getVal('--duration') || '6');
  if (!(reqDuration > 0) || reqDuration > 60) {
    throw new Error('--duration must be a positive number of seconds (<=60)');
  }
  const rawFrames = Math.round(reqDuration * fps);
  const numFrames = Math.min(MAX_FRAMES, Math.max(MIN_FRAMES, rawFrames));
  const actualSeconds = Math.round((numFrames / fps) * 100) / 100;

  const seedArg = getVal('--seed');
  const seed = seedArg != null ? parseInt(seedArg, 10) : null;
  if (seedArg != null && (!Number.isInteger(seed) || seed < 0 || seed > 2147483647)) {
    throw new Error('--seed must be an integer 0-2147483647');
  }

  const shiftArg = getVal('--sample-shift');
  const sampleShift = shiftArg != null ? parseInt(shiftArg, 10) : null;
  if (shiftArg != null && (!Number.isInteger(sampleShift) || sampleShift < 1 || sampleShift > 20)) {
    throw new Error('--sample-shift must be an integer 1-20');
  }

  const output = path.resolve(outArg);
  const receipt = `${output}.request.json`;
  if (fs.existsSync(output) || fs.existsSync(receipt)) {
    throw new Error('Output or prior request receipt exists; inspect it before any retry');
  }

  // Flat per-generation cost (resolution-based). Informational only.
  const estCostUsd = PRICE_PER_GENERATION[resolution];

  fs.mkdirSync(path.dirname(output), { recursive: true });
  const record = {
    provider: 'segmind',
    model: 'wan-2.2-t2v-fast',
    api_model: API_MODEL_SLUG,
    endpoint: SYNC_ENDPOINT,
    aspect,
    resolution,
    requested_duration_seconds: reqDuration,
    fps,
    num_frames: numFrames,
    actual_duration_seconds: actualSeconds,
    duration_note: `Wan 2.2 Fast is capped at ${MIN_FRAMES}-${MAX_FRAMES} frames; requested ${reqDuration}s @ ${fps}fps => ${numFrames} frames => ${actualSeconds}s`,
    has_negative_prompt: Boolean(negativePrompt),
    seed: seed ?? undefined,
    sample_shift: sampleShift ?? undefined,
    silent: true,
    audio_note: 'Wan 2.2 output is MUTE; add narration/SFX/bed in post with tools/add-audio.mjs',
    est_cost_usd: estCostUsd,
    est_cost_basis: `flat $${estCostUsd}/generation @ ${resolution} (NOT per second)`,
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

  // Request body — field names per Segmind Wan 2.2 T2V Fast model page.
  const payload = {
    prompt,
    num_frames: numFrames,       // integer 81-100
    resolution,                  // "480p" | "720p"
    aspect_ratio: aspect,        // "16:9" | "9:16"
    frames_per_second: fps,      // integer 5-24
    go_fast: true,               // fast variant
  };
  if (negativePrompt) payload.negative_prompt = negativePrompt;
  if (seed != null) payload.seed = seed;
  if (sampleShift != null) payload.sample_shift = sampleShift;

  try {
    const sub = await fetch(SYNC_ENDPOINT, {
      method: 'POST',
      headers,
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
      if (typeof json?.cost === 'number') record.cost_usd = json.cost;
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
      model: 'wan-2.2-t2v-fast',
      aspect,
      resolution,
      num_frames: numFrames,
      fps,
      actual_duration_seconds: actualSeconds,
      bytes: mp4.length,
      silent: true,
      est_cost_usd: estCostUsd,
      cost_usd: record.cost_usd,
      next: 'Add audio in post with tools/add-audio.mjs (Wan is mute)',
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
