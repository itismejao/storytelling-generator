#!/usr/bin/env node
// =============================================================================
// Kling 4.0 (via kie.ai) one-shot text/image -> video adapter.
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
//   Docs        : https://docs.kie.ai/market/kling/v4-reference-to-video
//                 https://docs.kie.ai/market/common/get-task-detail
//
// MODEL
//   kling-4.0/reference-to-video  (used here for BOTH text->video and
//   image->video; reference stills go in input.image_urls, cited in the
//   prompt as @image_1, @image_2, ...). This path keeps NATIVE AUDIO on by
//   default (native audio is enabled whenever no reference *video* is given).
//   Supported aspect_ratio: 16:9, 9:16, 1:1, 21:9, 4:3, 3:4, auto.
//   Supported duration: 3-30 s (integer). Resolution: 720p (default), 1080p, 4k.
//
// NATIVE AUDIO
//   YES. Kling 4.0 reference-to-video outputs native two-channel stereo audio
//   by default (improved lip-sync), so narration/SFX can be generated in the
//   clip itself. If you prefer a silent clip + your own narration track, add it
//   in post with the project's audio tool (e.g. tools/add-audio.mjs) over the
//   rendered MP4 -- that tool is only needed when native audio is unwanted or
//   a model without audio is used.
//
// COST (per second, as of 2026-12 -- source: https://kie.ai/kling-4-0)
//   720p : 28.5 credits/s  = $0.1425/s  (17 cr/s = $0.085/s with video input)
//   1080p: 42.5 credits/s  = $0.2125/s  (25.5 cr/s = $0.1275/s with video input)
//   4k   : 99   credits/s  = $0.495/s   (59 cr/s = $0.295/s with video input)
//   HDR adds 8.5 cr/s ($0.0425) at 1080p or 14 cr/s ($0.07) at 4k.
//   => e.g. an 8 s 720p 9:16 clip ~= 228 credits ~= $1.14 (no video input).
//   Actual credits charged are recorded as creditsConsumed in the receipt.
//
// SETUP
//   Put your key in the project .env (never paste it in chat):
//     KIE_API_KEY=sk-...            # get it at https://kie.ai
//   Then run with the key exported, e.g.:
//     export $(grep -v '^#' .env | xargs)   # or use your own dotenv loader
//
// USAGE
//   node generators/kling-kie.mjs \
//     --prompt-file F.txt --output OUT.mp4 \
//     --aspect 9:16 --duration 8 [--image REF.png] \
//     [--resolution 720p|1080p|4k] [--no-sound] --allow-network
// =============================================================================
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

export const KIE_SIGNUP_URL = 'https://kie.ai';
const API_BASE = 'https://api.kie.ai/api/v1';
const MODEL = 'kling-4.0/reference-to-video';

// aspect_ratio values accepted by Kling 4.0 reference-to-video.
const ASPECTS = ['16:9', '9:16', '1:1', '21:9', '4:3', '3:4', 'auto'];
const RESOLUTIONS = ['720p', '1080p', '4k'];

// Per-second USD list price (no video input) for a rough estimate in the receipt.
// Source: https://kie.ai/kling-4-0 (2026-12).
const USD_PER_SECOND = { '720p': 0.1425, '1080p': 0.2125, '4k': 0.495 };

function printHelp() {
  console.log([
    `Kling 4.0 one-shot video adapter via kie.ai (${KIE_SIGNUP_URL})`,
    'Usage:',
    '  node generators/kling-kie.mjs --prompt-file F.txt --output OUT.mp4 \\',
    '    --aspect 9:16 --duration 8 [--image REF.png] \\',
    '    [--resolution 720p|1080p|4k] [--no-sound] --allow-network',
    '',
    `Model: ${MODEL} (native stereo audio on by default).`,
    'Cost (720p): ~$0.1425/s list, e.g. 8 s ~= $1.14. See file header for 1080p/4k.',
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
  if (!args.includes('--allow-network')) {
    throw new Error('Network disabled; require explicit --allow-network after user authorization');
  }
  const apiKey = process.env.KIE_API_KEY;
  if (!apiKey) {
    throw new Error(`Set KIE_API_KEY in the environment / .env (${KIE_SIGNUP_URL}); do not paste it in chat`);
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
  if (!prompt || !outArg) throw new Error('Required --prompt-file (or --prompt) and --output');
  if (prompt.length > 8000) throw new Error('Prompt exceeds Kling 4.0 limit of 8000 characters');
  if (!/\.mp4$/i.test(outArg)) throw new Error('Output path must end with .mp4');

  const aspect = getVal('--aspect') || '9:16';
  if (!ASPECTS.includes(aspect)) {
    throw new Error(`Invalid --aspect; supported: ${ASPECTS.join(', ')}`);
  }

  const durationRaw = getVal('--duration') || '5';
  const duration = Number(durationRaw);
  if (!Number.isInteger(duration) || duration < 3 || duration > 30) {
    throw new Error('Invalid --duration; integer seconds between 3 and 30');
  }

  const resolution = (getVal('--resolution') || '720p').toLowerCase();
  if (!RESOLUTIONS.includes(resolution)) {
    throw new Error(`Invalid --resolution; supported: ${RESOLUTIONS.join(', ')}`);
  }

  // Native audio is on by default; --no-sound asks for a silent clip.
  const sound = !args.includes('--no-sound');

  let imagePath = null;
  const imageArg = getVal('--image');
  if (imageArg) {
    imagePath = path.resolve(imageArg);
    if (!/\.(png|jpe?g|webp)$/i.test(imagePath) || fs.statSync(imagePath).size > 20 * 1024 * 1024) {
      throw new Error('--image must be an existing PNG/JPEG/WEBP up to 20 MiB');
    }
  }

  const output = path.resolve(outArg);
  const receipt = `${output}.request.json`;
  if (fs.existsSync(output) || fs.existsSync(receipt)) {
    throw new Error('Output or prior request receipt exists; inspect it before any retry');
  }

  const estimatedUsd = +(USD_PER_SECOND[resolution] * duration).toFixed(4);

  fs.mkdirSync(path.dirname(output), { recursive: true });
  const record = {
    provider: 'kie.ai',
    model: MODEL,
    aspect_ratio: aspect,
    duration,
    resolution,
    sound,
    has_reference_image: Boolean(imagePath),
    estimated_cost_usd: estimatedUsd,
    estimated_cost_note: 'List price at 720p/1080p/4k per second, no video input; actual credits in creditsConsumed',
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
    const input = {
      prompt,
      duration,              // integer seconds, 3-30
      aspect_ratio: aspect,
      resolution,
      sound,                 // VERIFY: field name for toggling native audio on reference-to-video (docs show `sound` on kling-3.0/video; keep default true)
    };
    if (imagePath) {
      // Reference stills are cited in the prompt as @image_1 etc.; the adapter
      // supplies one image, so authors may reference @image_1 in --prompt-file.
      input.image_urls = [encodeLocalImageDataUri(imagePath)]; // VERIFY: data: URI accepted; if the API rejects it, upload the file first and pass an https URL.
    }

    const sub = await fetch(`${API_BASE}/jobs/createTask`, {
      method: 'POST',
      headers,
      body: JSON.stringify({ model: MODEL, input }),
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
      model: MODEL,
      aspect,
      duration,
      resolution,
      sound,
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
