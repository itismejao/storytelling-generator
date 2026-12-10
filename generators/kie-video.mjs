#!/usr/bin/env node
// =============================================================================
// Generalized kie.ai text/image -> video adapter (unified Jobs API).
//
// One CLI, several models. Pick a model with --model <friendly-name>; the names
// below map to the real kie.ai slugs. Reuses the exact submit/poll/download flow
// of generators/kling-kie.mjs.
//
// No network calls happen during install or tests. A single paid submission is
// made only when you pass --allow-network explicitly, and there is ZERO
// automatic paid retry: on any failure/timeout you inspect the receipt and the
// kie.ai task history before deciding to run again.
//
// PROVIDER / ENDPOINTS (kie.ai unified Jobs API)
//   Create task : POST  https://api.kie.ai/api/v1/jobs/createTask
//   Poll task   : GET   https://api.kie.ai/api/v1/jobs/recordInfo?taskId=...
//   Auth        : Authorization: Bearer $KIE_API_KEY
//   Docs        : https://docs.kie.ai/veo3-api/generate-veo-3-video
//                 https://docs.kie.ai/market/grok-imagine/text-to-video
//                 https://docs.kie.ai/market/grok-imagine/image-to-video
//                 https://docs.kie.ai/market/kling/v4-reference-to-video
//                 https://docs.kie.ai/market/common/get-task-detail
//
// CREDIT -> USD: 1 credit ~= $0.005 (10000 credits ~= $50). Source: kie.ai
// pricing + https://www.bitdoze.com/kie-ai-video-generation/ (2026-12).
//
// =====================  SUPPORTED MODELS (confirmed 2026-12)  =================
// friendly        top-level slug   input.model   price (confirmed)            resolutions        native audio   notes
// --------------  ---------------  ------------  ---------------------------  -----------------  -------------  ---------------------------------
// veo-3.1-lite    veo-3-1          veo3_lite     PER CLIP: 720p 30cr=$0.15,   720p/1080p/4k      YES            Durations 4/6/8s. 9:16 OK. I2V via
//                                                1080p 35cr=$0.175,                                             image_urls + generation_type.
//                                                4k 150cr=$0.75                                                 Source: kie.ai/veo-3-1 (clip, not /s).
// grok-imagine    grok-imagine/    (n/a)         PER SECOND: 480p 2.4cr,      480p/720p/1080p    YES (cannot    Dur 6-30s @720p, <=15s @1080p.
//                 text-to-video                  720p 4.5cr=$0.0225/s,        (default 480p!)    be disabled)   8s@720p = 36cr = $0.18. I2V uses a
//                 OR                             1080p 8cr=$0.04/s                                              DIFFERENT slug (grok-imagine/
//                 grok-imagine/                                                                                 image-to-video). Default aspect 2:3.
//                 image-to-video
// kling-4.0       kling-4.0/       (n/a)         PER SECOND: 720p 28.5cr      720p/1080p/4k      YES            Dur 3-30s. Reused from kling-kie.mjs.
//                 reference-to-                  =$0.1425/s, 1080p $0.2125/s,                                   Reference stills cited @image_1 in
//                 video                          4k $0.495/s                                                   prompt.
// =============================================================================
// CONFIRMED vs expected (per the task):
//   Veo 3.1 Lite : expected ~$0.15 @720p / ~$0.175 @1080p, PER CLIP. CONFIRMED.
//   Grok 1.5     : expected ~$0.0225/s -> ~$0.18 for 8s @720p. CONFIRMED
//                  (4.5 cr/s * $0.005 = $0.0225/s; 8s = 36cr = $0.18).
// =============================================================================
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

export const KIE_SIGNUP_URL = 'https://kie.ai';
const API_BASE = 'https://api.kie.ai/api/v1';
const USD_PER_CREDIT = 0.005; // 1 credit ~= $0.005. // VERIFY: confirm against your account's top-up tier (high-tier top-ups ~10% cheaper).

// -----------------------------------------------------------------------------
// Model registry. Each friendly name resolves to a kie.ai slug plus a
// buildInput(ctx) that returns BOTH the input object and an estimated credit
// cost. ctx = { prompt, aspect, duration, resolution, imagePath, imageDataUri }.
// Pricing fields drive only the receipt estimate; actual charge is creditsConsumed.
// -----------------------------------------------------------------------------
const MODELS = {
  'veo-3.1-lite': {
    slug: 'veo-3-1',                              // top-level model slug (Jobs API)
    aspects: ['16:9', '9:16', 'Auto'],
    resolutions: ['720p', '1080p', '4k'],
    durations: [4, 6, 8],                         // fixed set, not a range
    nativeAudio: true,
    // Per-CLIP credit price (not per second). Source: kie.ai/veo-3-1 (2026-12).
    creditsForClip: ({ resolution }) => ({ '720p': 30, '1080p': 35, '4k': 150 }[resolution]),
    buildInput: ({ prompt, aspect, duration, resolution, imageDataUri }) => {
      const input = {
        prompt,
        model: 'veo3_lite',                       // input-level tier selector
        aspect_ratio: aspect,
        resolution,
        duration,                                 // 4 | 6 | 8
      };
      if (imageDataUri) {
        input.image_urls = [imageDataUri];        // VERIFY: data: URI accepted; else upload first and pass an https URL.
        input.generation_type = 'REFERENCE_2_VIDEO'; // VERIFY: FIRST_AND_LAST_FRAMES_2_VIDEO vs REFERENCE_2_VIDEO for single-still I2V.
      }
      return input;
    },
  },

  'grok-imagine': {
    // Path-style slug differs for text vs image input.
    slug: 'grok-imagine/text-to-video',
    slugWithImage: 'grok-imagine/image-to-video',
    aspects: ['2:3', '3:2', '1:1', '16:9', '9:16'],
    resolutions: ['480p', '720p', '1080p'],
    durationRange: [6, 30],                       // integer seconds; 1080p effectively <=15s // VERIFY: API may reject >15s @1080p.
    nativeAudio: true,                            // audio always on; cannot be disabled.
    // Per-SECOND credits. Source: kie.ai/grok-imagine (2026-12).
    creditsForClip: ({ resolution, duration }) =>
      ({ '480p': 2.4, '720p': 4.5, '1080p': 8 }[resolution]) * duration,
    buildInput: ({ prompt, aspect, duration, resolution, imageDataUri }) => {
      const input = { prompt, aspect_ratio: aspect, duration, resolution };
      if (imageDataUri) input.image_urls = [imageDataUri]; // VERIFY: data: URI accepted; else upload first and pass an https URL.
      return input;
    },
  },

  'kling-4.0': {
    slug: 'kling-4.0/reference-to-video',         // same slug for text & image (reuses kling-kie.mjs logic)
    aspects: ['16:9', '9:16', '1:1', '21:9', '4:3', '3:4', 'auto'],
    resolutions: ['720p', '1080p', '4k'],
    durationRange: [3, 30],
    nativeAudio: true,
    // Per-SECOND credits (no video input). Source: kie.ai/kling-4-0 (2026-12).
    creditsForClip: ({ resolution, duration }) =>
      ({ '720p': 28.5, '1080p': 42.5, '4k': 99 }[resolution]) * duration,
    buildInput: ({ prompt, aspect, duration, resolution, imageDataUri }) => {
      const input = { prompt, duration, aspect_ratio: aspect, resolution, sound: true }; // VERIFY: `sound` toggle on reference-to-video.
      if (imageDataUri) input.image_urls = [imageDataUri]; // cited as @image_1 in the prompt. // VERIFY: data: URI accepted.
      return input;
    },
  },
};

function printHelp() {
  console.log([
    `Generalized kie.ai video adapter (${KIE_SIGNUP_URL})`,
    'Usage:',
    '  node generators/kie-video.mjs --model <name> \\',
    '    --prompt-file F.txt --output OUT.mp4 \\',
    '    --aspect 9:16 --duration 8 [--resolution 720p] [--image REF.png] \\',
    '    --allow-network',
    '',
    `Models: ${Object.keys(MODELS).join(', ')}`,
    '  veo-3.1-lite : per-CLIP pricing (720p 30cr=$0.15, 1080p 35cr=$0.175). Durations 4/6/8.',
    '  grok-imagine : per-SECOND pricing (720p 4.5cr=$0.0225/s -> 8s=$0.18). Dur 6-30.',
    '  kling-4.0    : per-SECOND pricing (720p 28.5cr=$0.1425/s). Dur 3-30.',
    '',
    'Environment: set KIE_API_KEY in .env (never paste the secret in chat).',
    'Safety: requires explicit --allow-network; ZERO automatic paid retries;',
    '        writes <output>.request.json receipt with task_id, estimate & status.',
  ].join('\n'));
}

// Minimal mp4 sanity check: ISO-BMFF files carry an "ftyp" box near the start.
function looksLikeMp4(buf) {
  if (buf.length < 12) return false;
  return buf.toString('latin1', 4, 8) === 'ftyp';
}

function encodeLocalImageDataUri(filePath) {
  const ext = path.extname(filePath).toLowerCase();
  const mime = ext === '.png' ? 'image/png' : (ext === '.webp' ? 'image/webp' : 'image/jpeg');
  const b64 = fs.readFileSync(filePath).toString('base64');
  return `data:${mime};base64,${b64}`;
}

export async function runCli(args) {
  if (args.includes('--help') || args.includes('-h')) {
    printHelp();
    return;
  }

  const getVal = flag => {
    const i = args.indexOf(flag);
    return i >= 0 && args[i + 1] && !args[i + 1].startsWith('--') ? args[i + 1] : null;
  };

  // --- Model selection (validated before any network / env check) ------------
  const modelName = getVal('--model');
  if (!modelName) throw new Error(`Required --model; one of: ${Object.keys(MODELS).join(', ')}`);
  const spec = MODELS[modelName];
  if (!spec) throw new Error(`Unknown --model "${modelName}"; one of: ${Object.keys(MODELS).join(', ')}`);

  // --- Network / key guards --------------------------------------------------
  if (!args.includes('--allow-network')) {
    throw new Error('Network disabled; require explicit --allow-network after user authorization');
  }
  const apiKey = process.env.KIE_API_KEY;
  if (!apiKey) {
    throw new Error(`Set KIE_API_KEY in the environment / .env (${KIE_SIGNUP_URL}); do not paste it in chat`);
  }

  // --- Prompt + output -------------------------------------------------------
  const promptFile = getVal('--prompt-file');
  const prompt = promptFile
    ? fs.readFileSync(path.resolve(promptFile), 'utf8').trim()
    : getVal('--prompt');
  const outArg = getVal('--output');
  if (!prompt || !outArg) throw new Error('Required --prompt-file (or --prompt) and --output');
  if (prompt.length > 8000) throw new Error('Prompt exceeds 8000 characters');
  if (!/\.mp4$/i.test(outArg)) throw new Error('Output path must end with .mp4');

  // --- Aspect ----------------------------------------------------------------
  const aspect = getVal('--aspect') || '9:16';
  if (!spec.aspects.includes(aspect)) {
    throw new Error(`Invalid --aspect for ${modelName}; supported: ${spec.aspects.join(', ')}`);
  }

  // --- Duration (fixed set OR range, per model) ------------------------------
  const durationRaw = getVal('--duration') || '8';
  const duration = Number(durationRaw);
  if (!Number.isInteger(duration)) {
    throw new Error('Invalid --duration; must be an integer number of seconds');
  }
  if (spec.durations && !spec.durations.includes(duration)) {
    throw new Error(`Invalid --duration for ${modelName}; supported: ${spec.durations.join(', ')}`);
  }
  if (spec.durationRange) {
    const [lo, hi] = spec.durationRange;
    if (duration < lo || duration > hi) {
      throw new Error(`Invalid --duration for ${modelName}; integer seconds between ${lo} and ${hi}`);
    }
  }

  // --- Resolution ------------------------------------------------------------
  const resolution = (getVal('--resolution') || '720p').toLowerCase();
  if (!spec.resolutions.includes(resolution)) {
    throw new Error(`Invalid --resolution for ${modelName}; supported: ${spec.resolutions.join(', ')}`);
  }

  // --- Optional reference image ---------------------------------------------
  let imagePath = null;
  const imageArg = getVal('--image');
  if (imageArg) {
    imagePath = path.resolve(imageArg);
    if (!/\.(png|jpe?g|webp)$/i.test(imagePath) || fs.statSync(imagePath).size > 20 * 1024 * 1024) {
      throw new Error('--image must be an existing PNG/JPEG/WEBP up to 20 MiB');
    }
  }

  // --- Refuse to clobber existing output / receipt --------------------------
  const output = path.resolve(outArg);
  const receipt = `${output}.request.json`;
  if (fs.existsSync(output) || fs.existsSync(receipt)) {
    throw new Error('Output or prior request receipt exists; inspect it before any retry');
  }

  // --- Cost estimate ---------------------------------------------------------
  const estimatedCredits = spec.creditsForClip({ resolution, duration });
  const estimatedUsd = +(estimatedCredits * USD_PER_CREDIT).toFixed(4);

  // --- Resolve effective slug (grok swaps slug when an image is supplied) ----
  const effectiveSlug = (imagePath && spec.slugWithImage) ? spec.slugWithImage : spec.slug;

  fs.mkdirSync(path.dirname(output), { recursive: true });
  const record = {
    provider: 'kie.ai',
    model_friendly: modelName,
    model: effectiveSlug,
    aspect_ratio: aspect,
    duration,
    resolution,
    native_audio: spec.nativeAudio,
    has_reference_image: Boolean(imagePath),
    estimated_credits: estimatedCredits,
    estimated_cost_usd: estimatedUsd,
    estimated_cost_note: `${estimatedCredits} credits @ $${USD_PER_CREDIT}/credit; actual charge in creditsConsumed`,
    requested_at: new Date().toISOString(),
    request_id: crypto.randomUUID(),
    status: 'submitted_or_unknown',
    warning: 'One submission only; inspect receipt/kie.ai task history before retrying',
  };
  fs.writeFileSync(receipt, JSON.stringify(record, null, 2), { flag: 'wx' });

  const headers = {
    Authorization: `Bearer ${apiKey}`,
    'Content-Type': 'application/json',
  };

  try {
    const imageDataUri = imagePath ? encodeLocalImageDataUri(imagePath) : null;
    const input = spec.buildInput({ prompt, aspect, duration, resolution, imagePath, imageDataUri });

    const sub = await fetch(`${API_BASE}/jobs/createTask`, {
      method: 'POST',
      headers,
      body: JSON.stringify({ model: effectiveSlug, input }),
      signal: AbortSignal.timeout(60000),
    });
    if (!sub.ok) throw new Error(`kie.ai createTask HTTP ${sub.status}; response body deliberately omitted`);
    const subJson = await sub.json();
    if (subJson?.code && subJson.code !== 200) {
      throw new Error(`kie.ai createTask returned code ${subJson.code}; inspect kie.ai task history`);
    }
    const taskId = subJson?.data?.taskId || subJson?.data?.task_id;
    if (!taskId) throw new Error('No taskId returned; inspect kie.ai task history before retrying');
    record.task_id = String(taskId);

    // Poll recordInfo. Video jobs are slow; ~5 s * 240 = up to ~20 min.
    let outUrl = null;
    for (let poll = 0; poll < 240; poll++) {
      await new Promise(res => setTimeout(res, 5000));
      const pr = await fetch(`${API_BASE}/jobs/recordInfo?taskId=${encodeURIComponent(taskId)}`, {
        headers: { Authorization: `Bearer ${apiKey}` },
        signal: AbortSignal.timeout(30000),
      });
      if (!pr.ok) continue;
      const pj = await pr.json();
      const task = pj?.data || {};
      const state = task.state; // waiting | queuing | generating | success | fail
      if (typeof task.creditsConsumed === 'number') record.credits_consumed = task.creditsConsumed;

      if (state === 'success') {
        let parsed = {};
        try {
          parsed = typeof task.resultJson === 'string' ? JSON.parse(task.resultJson) : (task.resultJson || {});
        } catch { parsed = {}; }
        const urls = parsed.resultUrls;
        outUrl = Array.isArray(urls) ? urls[0] : urls;
        if (!outUrl) throw new Error('Task succeeded but no resultUrls found; inspect kie.ai task history');
        break;
      }
      if (state === 'fail') {
        throw new Error(`kie.ai task failed (failCode=${task.failCode ?? 'n/a'}); inspect kie.ai task history`);
      }
      // waiting/queuing/generating -> keep polling
    }
    if (!outUrl) throw new Error('kie.ai task poll timed out; inspect task_id in receipt before retrying');

    const dl = await fetch(outUrl, { signal: AbortSignal.timeout(180000) });
    if (!dl.ok) throw new Error(`Video download HTTP ${dl.status}`);
    const bytes = Buffer.from(await dl.arrayBuffer());
    if (!looksLikeMp4(bytes)) throw new Error('Downloaded bytes are not a valid MP4 (missing ftyp box)');

    fs.writeFileSync(output, bytes, { flag: 'wx' });
    Object.assign(record, {
      status: 'complete',
      output,
      bytes: bytes.length,
      sha256: crypto.createHash('sha256').update(bytes).digest('hex'),
    });
    console.log(JSON.stringify({
      output,
      receipt,
      model_friendly: modelName,
      model: effectiveSlug,
      aspect,
      duration,
      resolution,
      estimated_cost_usd: estimatedUsd,
      credits_consumed: record.credits_consumed ?? null,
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
