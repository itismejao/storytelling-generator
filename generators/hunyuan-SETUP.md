# HunyuanVideo-1.5 — Setup, Viability & Costs

Tencent's open-source text-to-video (and image-to-video) model, released open-weights on GitHub + Hugging Face. **8.3B parameters**, silent video only. This doc covers: can it run on this Mac (no), and what to do instead.

> **Hunyuan is MUTE.** It produces picture with no audio. Add narration / music / SFX afterwards with `tools/add-audio.mjs`.

---

## 1. Verdict for THIS machine (Mac / Apple Silicon): NOT VIABLE locally

**Do not try to install the model locally on this Mac.** The official repo is explicit:

| Requirement | Hunyuan 1.5 official | This machine |
| --- | --- | --- |
| OS | **Linux only** | macOS (darwin) |
| GPU | **NVIDIA + CUDA** | Apple Silicon (Metal/MPS) |
| VRAM | 14 GB min (FP8 + offload), ~24-28 GB FP16, 80 GB recommended | unified memory, no CUDA |
| Python | 3.10+ | ok |
| Key deps | PyTorch **CUDA build**, FlashAttention (CUDA kernels), optional SageAttention / SGL-Kernel fp8 | these have **no Apple Silicon build** |
| Weights | ~29 GB (FP16, 720p); diffusion transformer alone ~16.7 GB | — |

Why it will not work on a Mac even with patience:
- The repo ships **no macOS / MPS / Metal code path**. Inference is launched via `torchrun` and assumes `cuda` devices.
- **FlashAttention** and the fp8 GEMM kernels are CUDA-only C++/CUDA extensions. There is no MPS equivalent that the model uses.
- A naive "force everything to MPS/CPU" hack would need the custom attention rewritten; even if coaxed to run, an 8.3B diffusion video model on CPU/MPS would take **many minutes to hours per clip** — not usable for a 9-clip project.

**Conclusion:** running the weights locally here is a dead end. Use a hosted endpoint (Option A) or rent an NVIDIA GPU (Option B).

---

## 2. Option A — Hosted on a cloud GPU API (RECOMMENDED)

Someone else runs the NVIDIA box; you POST a prompt and download an MP4. Works fine from this Mac. This is what the `generators/hunyuan-hosted.mjs` adapter does (fal.ai).

### Provider comparison

| Provider | Model availability | Billing | Price (480p, ~5s / 121 frames) | Ease |
| --- | --- | --- | --- | --- |
| **fal.ai** | Hunyuan 1.5 as a first-class endpoint (`fal-ai/hunyuan-video-v1.5/text-to-video`), 9:16 + 16:9, 480p/720p | per second of output, ~$0.075/s | **~$0.38 / clip** | Easiest: clean REST queue API, key-only auth. **Adapter targets this.** |
| **Replicate** | Hunyuan 1.5 community/official push | per run (hardware-time), advertised ~$0.07+/gen (varies by res/len) | ~$0.07-0.40 / clip | Easy: simple predictions API. Good fallback. |
| **RunPod** | You deploy the repo (Serverless or a Pod) | per second of GPU time | A100 80GB ~$2.09-3.49/hr, H100 ~$2.89-5.89/hr; a 480p clip ≈ 1-3 min → ~$0.05-0.30 GPU time **+ your setup effort** | Harder: you build the container / handler. Cheapest per clip only if you keep it busy. |
| **Modal** | You deploy the repo (serverless, scale-to-zero) | per second, A100 80GB ~$0.000694/s (~$2.50/hr), H100 ~$3.95/hr | similar GPU-time to RunPod + cold-start | Harder: write a Python `modal` app; great DX but it's code, not a ready endpoint. |

### Cost estimate for THIS project: ~8s × 9 clips

Hunyuan's native clip is 121 frames (~5s at 24fps). An "~8s" beat = one ~5s generation (optionally stretched/held in edit) or a longer-frame generation where supported.

- **fal.ai @ ~$0.075/s of output:**
  - If you bill ~5s native clips: 9 × ~$0.38 ≈ **$3.4 total** (one pass).
  - If you push to ~8s output where the endpoint allows: 9 × 8s × $0.075 ≈ **$5.4 total**.
  - Budget **~$5-10** including a couple of reroll clips.
- **Replicate:** often cheaper per gen at 480p (~$0.07-0.20) → roughly **$1-3** for 9 clips, but per-run time pricing varies; confirm on the model page.
- **RunPod / Modal (self-deployed):** GPU time for 9 clips is only **~$0.50-2.50**, but you pay in engineering time to containerize the repo and you eat cold-starts. Only worth it if you'll generate hundreds of clips.

**Recommendation:** **fal.ai** for a one-off 9-clip project — a ready Hunyuan 1.5 endpoint with 9:16 support, trivial auth, ~$5. Keep **Replicate** as a cheap fallback. Reach for RunPod/Modal only at high volume.

### Using the adapter (fal.ai)

```bash
# 1. Get a key at https://fal.ai -> dashboard -> Keys
export FAL_KEY=...            # or HUNYUAN_API_KEY=...  (never paste keys into chat)

# 2. Put the shot prompt in a text file
printf '%s' "A stickman waves hello, minimal black line art on white, 9:16 vertical" > clip01.txt

# 3. Generate (silent MP4). --allow-network is required and gates the paid call.
node generators/hunyuan-hosted.mjs \
  --prompt clip01.txt \
  --output out/clip01.mp4 \
  --aspect 9:16 \
  --resolution 480p \
  --allow-network

# 4. Add narration/music (Hunyuan is silent)
node tools/add-audio.mjs --video out/clip01.mp4 ...   # see that tool's own flags
```

Adapter behaviour (matches the other generators here):
- Reads `FAL_KEY` / `HUNYUAN_API_KEY` from the **environment only** — never from args or chat.
- Hard network gate: refuses to run without `--allow-network`.
- submit → poll status → fetch result → download the `video.url` MP4.
- Writes a one-shot `<output>.mp4.request.json` receipt with the fal `request_id`, SHA-256, and a "no automatic paid retries" warning; refuses to run if an output/receipt already exists.
- Flags: `--prompt <file>` `--output <file.mp4>` `--aspect 9:16|16:9` (default 9:16) `--resolution 480p|720p` (default 480p) `--frames` (default 121) `--steps` (default 28) `--seed`.

> Endpoint/field names follow fal's published queue API and the Hunyuan 1.5 endpoint schema. If fal renames a field, adjust the `payload` / result-parsing in the adapter — it's isolated in `main()`.

---

## 3. Option B — Self-host on a rented NVIDIA GPU (Linux + CUDA)

Only if you want the weights under your own control / high volume. Rent an A100 80GB or H100 (RunPod Pod, Lambda, Vast, a cloud VM) — **not a Mac**.

```bash
# On a Linux box with an NVIDIA GPU (>=24 GB VRAM for comfort; 14 GB works with FP8 + offload)
git clone https://github.com/Tencent-Hunyuan/HunyuanVideo-1.5
cd HunyuanVideo-1.5
python -m venv .venv && source .venv/bin/activate      # Python 3.10+

# PyTorch CUDA build (match the box's CUDA), then repo deps + FlashAttention
pip install torch --index-url https://download.pytorch.org/whl/cu124
pip install -r requirements.txt
pip install flash-attn --no-build-isolation            # CUDA-only; needs nvcc

# Download weights (~29 GB FP16) from Hugging Face: tencent/HunyuanVideo-1.5
huggingface-cli download tencent/HunyuanVideo-1.5 --local-dir ./ckpts

# Text -> video, vertical 9:16, 480p (single-GPU: --nproc_per_node=1)
torchrun --nproc_per_node=1 generate.py \
  --prompt "A stickman waves hello, minimal black line art on white" \
  --image_path none \
  --resolution 480p \
  --aspect_ratio 9:16 \
  --save-path out/clip01.mp4
# enable model offloading / FP8 if VRAM is tight (see repo flags)
```

Notes:
- Exact flag names and the offload/FP8 switches live in the repo README — check it, they evolve.
- This still produces **silent** video → finish with `tools/add-audio.mjs`.
- Economically this is only Option A with extra steps unless you're generating at scale.

---

## 4. Summary

- **Local on this Mac: NO** — Linux + NVIDIA/CUDA only; FlashAttention/fp8 kernels have no Apple Silicon path. Do not attempt a local install here.
- **Do this instead:** fal.ai hosted Hunyuan 1.5 via `generators/hunyuan-hosted.mjs`. ~**$5** for 9 clips at 480p 9:16.
- **Fallback:** Replicate (cheaper/gen, simple API). **At scale:** self-deploy on RunPod/Modal.
- **Always:** Hunyuan is mute → add audio in post with `tools/add-audio.mjs`.

### Sources
- Official repo: https://github.com/Tencent-Hunyuan/HunyuanVideo-1.5
- Weights: https://huggingface.co/tencent/HunyuanVideo-1.5
- fal.ai Hunyuan 1.5 T2V endpoint: https://fal.ai/models/fal-ai/hunyuan-video-v1.5/text-to-video
- fal.ai queue API: https://fal.ai/docs/api-reference/inference-api/queue/submit
- VRAM/requirements: https://willitrunai.com/video-models/hunyuan-video-1-5 , https://localai.computer/models/tencent-hunyuanvideo-1-5
- Cloud GPU pricing: https://www.runpod.io/articles/guides/top-serverless-gpu-clouds , https://www.glamdringresearch.com/post/runpod-vs-modal
