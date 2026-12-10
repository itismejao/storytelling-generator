#!/usr/bin/env node
// Optional one-shot HOSTED HunyuanVideo-1.5 text-to-video adapter (fal.ai queue API).
// HunyuanVideo-1.5 is Linux/CUDA-only; it does NOT run on Apple Silicon (see hunyuan-SETUP.md).
// This adapter calls a cloud-hosted endpoint instead, so it works from any machine (incl. Mac).
// No network calls are performed by installation or tests. Hunyuan output is SILENT video:
// add narration/music afterwards with tools/add-audio.mjs.
//
// Usage:
//   node generators/hunyuan-hosted.mjs \
//     --prompt prompt.txt --output clip01.mp4 \
//     --aspect 9:16 --resolution 480p --allow-network
//
// Env: set FAL_KEY (fal.ai dashboard -> Keys). Never paste the key into chat.
//      HUNYUAN_API_KEY is accepted as an alias if you prefer that name.

import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const ENDPOINT = 'fal-ai/hunyuan-video-v1.5/text-to-video';
const QUEUE_BASE = 'https://queue.fal.run';

const [, ...args] = process.argv.slice(1);
const value = flag => args[args.indexOf(flag) + 1];
const required = flag => {
  if (!args.includes(flag) || !value(flag) || value(flag).startsWith('--')) throw new Error(`Required ${flag}`);
  return value(flag);
};

async function main() {
  // Network gate: never reach out without explicit, authorized opt-in.
  if (!args.includes('--allow-network')) {
    throw new Error('Network disabled; require explicit --allow-network after user authorization');
  }
  const key = process.env.FAL_KEY || process.env.HUNYUAN_API_KEY;
  if (!key) throw new Error('Set FAL_KEY (or HUNYUAN_API_KEY) in the environment; do not paste it in chat');

  const output = path.resolve(required('--output'));
  if (!/\.mp4$/i.test(output)) throw new Error('Output must be a .mp4 destination');
  const receipt = `${output}.request.json`;
  if (fs.existsSync(output) || fs.existsSync(receipt)) {
    throw new Error('Output or prior request receipt exists; inspect it before any retry');
  }

  const prompt = fs.readFileSync(required('--prompt'), 'utf8').trim();
  if (!prompt) throw new Error('Prompt file is empty');

  const aspect = args.includes('--aspect') ? required('--aspect') : '9:16';
  if (!['9:16', '16:9'].includes(aspect)) throw new Error('--aspect must be 9:16 or 16:9');
  const resolution = args.includes('--resolution') ? required('--resolution') : '480p';
  if (!['480p', '720p'].includes(resolution)) throw new Error('--resolution must be 480p or 720p');
  const numFrames = args.includes('--frames') ? Number(required('--frames')) : 121;
  if (!Number.isInteger(numFrames) || numFrames < 1 || numFrames > 261) throw new Error('--frames must be an integer 1..261');
  const steps = args.includes('--steps') ? Number(required('--steps')) : 28;
  if (!Number.isInteger(steps) || steps < 1 || steps > 100) throw new Error('--steps must be an integer 1..100');
  const seed = args.includes('--seed') ? Number(required('--seed')) : undefined;

  fs.mkdirSync(path.dirname(output), { recursive: true });
  const record = {
    provider: 'fal.ai',
    endpoint: ENDPOINT,
    aspect,
    resolution,
    num_frames: numFrames,
    num_inference_steps: steps,
    seed: seed ?? null,
    audio: 'none (Hunyuan is silent; add audio via tools/add-audio.mjs)',
    requested_at: new Date().toISOString(),
    request_id: crypto.randomUUID(),
    status: 'submitted_or_unknown',
    warning: 'One paid submission only; inspect receipt/provider history before retrying',
  };
  fs.writeFileSync(receipt, JSON.stringify(record, null, 2), { flag: 'wx' });

  const headers = { Authorization: `Key ${key}`, 'Content-Type': 'application/json' };

  try {
    // --- Submit ---
    const payload = { prompt, aspect_ratio: aspect, resolution, num_frames: numFrames, num_inference_steps: steps };
    if (seed !== undefined) payload.seed = seed;

    const sub = await fetch(`${QUEUE_BASE}/${ENDPOINT}`, {
      method: 'POST',
      headers,
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(60000),
    });
    if (!sub.ok) throw new Error(`fal submit HTTP ${sub.status}; response body deliberately omitted`);
    const subJson = await sub.json();
    const falRequestId = subJson?.request_id;
    const statusUrl = subJson?.status_url || `${QUEUE_BASE}/${ENDPOINT}/requests/${falRequestId}/status`;
    const responseUrl = subJson?.response_url || `${QUEUE_BASE}/${ENDPOINT}/requests/${falRequestId}`;
    if (!falRequestId) throw new Error('No request_id returned; inspect provider history before retrying');
    record.fal_request_id = String(falRequestId);

    // --- Poll (video gen on 480p is roughly 1-3 min; cap ~10 min) ---
    let done = false;
    for (let poll = 0; poll < 120; poll++) {
      await new Promise(res => setTimeout(res, 5000));
      const st = await fetch(statusUrl, { headers: { Authorization: `Key ${key}` }, signal: AbortSignal.timeout(30000) });
      if (!st.ok) continue;
      const sj = await st.json();
      if (sj?.status === 'COMPLETED') { done = true; break; }
      if (sj?.status === 'FAILED' || sj?.status === 'ERROR') throw new Error(`fal generation ${sj.status}; inspect provider history`);
    }
    if (!done) throw new Error('fal poll timed out; inspect fal_request_id in receipt before retrying');

    // --- Fetch result + download ---
    const res = await fetch(responseUrl, { headers: { Authorization: `Key ${key}` }, signal: AbortSignal.timeout(30000) });
    if (!res.ok) throw new Error(`fal result HTTP ${res.status}`);
    const result = await res.json();
    const videoUrl = result?.video?.url || result?.video?.[0]?.url;
    if (!videoUrl) throw new Error('No video URL in result; inspect fal_request_id in receipt');

    const dl = await fetch(videoUrl, { signal: AbortSignal.timeout(180000) });
    if (!dl.ok) throw new Error(`Video download HTTP ${dl.status}`);
    const bytes = Buffer.from(await dl.arrayBuffer());
    fs.writeFileSync(output, bytes, { flag: 'wx' });

    Object.assign(record, {
      status: 'complete',
      output,
      bytes: bytes.length,
      sha256: crypto.createHash('sha256').update(bytes).digest('hex'),
    });
    console.log(JSON.stringify({ output, receipt, endpoint: ENDPOINT, aspect, resolution, silent: true }));
  } catch (err) {
    record.status = 'failed_or_unknown';
    record.error = err.message;
    throw err;
  } finally {
    fs.writeFileSync(receipt, JSON.stringify(record, null, 2));
  }
}

main().catch(e => { console.error(e.message); process.exitCode = 1; });
