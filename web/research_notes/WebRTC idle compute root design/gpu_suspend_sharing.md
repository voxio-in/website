# GPU suspend / sharing techniques for idle real-time lipsync (wav2lip-class)

Researched 2026-11-21. Budget-limited pass (~13 tool calls); gaps are marked.

## 1. cuda-checkpoint + CRIU: freeze a per-session process while idle?

### Takeaway
cuda-checkpoint can fully release a process's GPU (device memory copied to host, context destroyed). But every published restore time is in seconds, and context re-creation alone costs seconds. It fits cold-start (Modal, Photoroom), not a ~100 ms speech-resume path.

### Cited Findings
- On suspend, cuda-checkpoint locks driver APIs, waits for submitted work, copies device memory into host allocations that the CUDA driver manages, and releases GPU resources, so the process no longer refers to the GPU. Resume reacquires the GPU, restores memory at the original addresses, and restores streams and contexts. CPU threads keep running and block on CUDA calls. Pinned `cudaMallocHost` memory stays valid. — [NVIDIA blog](https://developer.nvidia.com/blog/checkpointing-cuda-applications-with-criu/)
- Requirements and limitations: driver 550 or later and x64 only. No UVM. No IPC memory from `cuMemExportToShareableHandle`. Waits for in-flight work. No recovery on error. Releases add features: process trees and CRIU 4.0 in 570, GPU migration in 580, ARM in 595, `cuIpcGetMemHandle` IPC in 610. MPS is not mentioned. — [GitHub NVIDIA/cuda-checkpoint](https://github.com/NVIDIA/cuda-checkpoint); [NVIDIA blog](https://developer.nvidia.com/blog/checkpointing-cuda-applications-with-criu/)
- Command flow: `cuda-checkpoint --toggle --pid` (suspend), optionally `criu dump`/`restore`, then toggle again to resume. The toggle alone suspends without CRIU. Neither the repo nor the blog publishes timings. — [GitHub](https://github.com/NVIDIA/cuda-checkpoint)
- Modal GPU memory snapshots (alpha) use `cuCheckpointProcessLock/Checkpoint/Restore/Unlock` on drivers 570/575. Measured cold starts: Parakeet ~20 s → ~2 s, vLLM Qwen2.5-0.5B 45 s → 5 s, up to 10x overall. — [Modal blog](https://modal.com/blog/gpu-mem-snapshots)
- Photoroom: cold start ~220 s → 45–65 s with cuda-checkpoint + CRIU. — [Photoroom](https://www.photoroom.com/inside-photoroom/how-we-cut-gpu-cold-starts-from-minutes-to-seconds-with-memory-checkpointing)
- NVIDIA Dynamo Snapshot: ~1 min cold start vs ~10 s warm restore. NVIDIA says CRIU and cuda-checkpoint do not copy at speed-of-light. — [Dynamo docs](https://docs.nvidia.com/dynamo/v1.1.1/kubernetes-deployment/deployment-guide/snapshot.md); [NVIDIA blog](https://developer.nvidia.com/blog/nvidia-dynamo-snapshot-fast-startup-for-inference-workloads-on-kubernetes/)
- PhoenixOS paper:
  - Context creation took 3.1 s vs 1.7 s for the data copy (Llama2-13B), and 50–83% of restore time overall.
  - It calls cuda-checkpoint "extremely slow" and says it cannot saturate PCIe.
  - PhOS end-to-end serverless is 24x faster than cuda-checkpoint.
  - Source: [arXiv 2405.12079](https://arxiv.org/html/2405.12079v4)

### Inferences
- Context teardown and re-creation is a fixed cost of hundreds of ms to seconds, whatever the model size. A ~100 ms resume after toggle is therefore unlikely even for a ~400 MB model. This is unmeasured for small models.
- Freezing per idle session is plausible only for long idle periods (minutes), with a "thinking" or static frame covering the restore. It does not suit per-utterance gaps.

### Gaps
- No published suspend/resume timing for a small (<1 GB) process. Benchmarking the toggle on the target GPU would settle this.
- Interaction with MPS clients is not documented.

## 2. One shared warm model across sessions (batching, CUDA Graphs, TensorRT)

### Takeaway
Keep one resident model per GPU and batch frames from active sessions only. An idle session then costs zero GPU compute and only its small cached tensors. The wav2lip generator is very cheap: about 1 ms per frame with TensorRT FP16 in one report. One GPU's budget is therefore dominated by pre- and post-processing, not by the CNN.

### Cited Findings
- TensorRT FP16 made wav2lip inference 4.7x faster, from 4.50 ms to 0.96 ms. Batch size and GPU are unclear. — [arXiv 2512.18318](https://arxiv.org/pdf/2512.18318)
- Unoptimized wav2lip figures vary: 11.95 FPS end-to-end on an RTX 3090 Ti ([GeneFace++](https://arxiv.org/pdf/2305.00787)); 9.9 ms per frame, 100 FPS without background and 42 FPS with paste-back ([arXiv 2201.05986](https://arxiv.org/pdf/2201.05986)). The spread comes mostly from face detection and paste-back.
- MuseTalk: 30 fps+ at 256x256 on a V100, with only the UNet and VAE decoder running per frame. Face detection and VAE encoding are precomputed. No multi-stream figures are published. — [MuseTalk GitHub](https://github.com/TMElyralab/MuseTalk); [arXiv 2410.10122](https://arxiv.org/html/2410.10122v3)
- Triton enables the dynamic batcher when `max_batch_size > 1`. Instance groups allow several instances per GPU. — [Triton model config](https://docs.nvidia.com/deeplearning/triton-inference-server/user-guide/docs/user_guide/model_configuration.html)
- CUDA Graphs give "greatly reduced CPU overhead" but need static shapes. — [PyTorch CUDA notes](https://docs.pytorch.org/docs/2.15/notes/cuda.html)

### Inferences
- If ~1 ms per frame holds, the CNN alone supports roughly 1000 frames/s per GPU, or about 40 concurrent talking sessions at 25 fps, before batching gains. This is an upper bound to verify.
- Fixed batch buckets (1/2/4/8/16) with one captured CUDA Graph or TensorRT profile each suit 96x96 inputs well.
- An asyncio collector with a few-ms deadline (about 40 ms per frame at 25 fps) avoids running Triton. Resume cost is then zero: the model is already warm, and the session just enqueues its next frames.

### Gaps
- No published batch-size-vs-latency curve for wav2lip. No INT8 wav2lip numbers were found. No published multi-session-per-GPU counts for MuseTalk or LatentSync.

## 3. Per-session GPU memory, CUDA context, MPS / MIG

### Takeaway
The current one-process-per-session design pays a CUDA context (~120–300 MB) plus a full weight copy (~436 MB fp32 checkpoint) per session. One shared process removes both. MPS shares SMs but does not share contexts or weights.

### Cited Findings
- `wav2lip_gan.pth` is 435,801,865 bytes. — [HF mirror](https://huggingface.co/NeuroDonu/Sadtalker-VideoLip/blob/main/wav2lip_gan.pth)
- Per-process driver overhead was over 120 MB in one forum measurement. — [NVIDIA forum](https://forums.developer.nvidia.com/t/per-process-gpu-memory-overhead/23721)
- Each MPS client reserves thread stacks of ~164 MB on V100 and ~221 MB on A100, and uploads its own code. — [ORNL MPS slides](https://www.olcf.ornl.gov/wp-content/uploads/2021/06/MPS_ORNL_20210817.pdf)
- MPS clients get isolated address spaces and their own context storage. Lowering the active-thread percentage shrinks that storage. NVIDIA staff say not to expect large memory savings from MPS. — [NVIDIA MPS docs](https://docs.nvidia.com/deploy/mps/latest/when-to-use-mps.html); [forum](https://forums.developer.nvidia.com/t/cuda-mps-problem/215220)

### Inferences
- With N sessions on separate processes, memory is roughly N x (context + 436 MB weights in fp32, or ~218 MB in fp16) plus activations. A shared process makes it 1 x weights plus tiny per-session state. Per-session state is face crops and cached features at 96x96x6 per frame, which is KB-scale.
- MIG gives hard isolation but static slices, so it cannot reach zero cost when idle. It is a poor fit.

### Gaps
- The actual wav2lip activation footprint per batch was not measured in any source found.

## 4. Releasing and re-acquiring memory (empty_cache, pinned offload)

### Takeaway
`empty_cache` only returns unused allocator blocks. It never frees live tensors or the context, so it cannot make an idle process cost zero. Offloading a ~436 MB model to pinned RAM and back takes tens of ms over PCIe but still leaves the context in place.

### Cited Findings
- `empty_cache` "releases all unused cached memory", but memory "occupied ... by tensors will not be freed". — [PyTorch CUDA notes](https://docs.pytorch.org/docs/2.15/notes/cuda.html)
- Pinned memory makes host-to-device copies much faster, and `non_blocking=True` overlaps them with compute. Over-pinning risks RAM problems. — [same](https://docs.pytorch.org/docs/2.15/notes/cuda.html)

### Inferences
- Transfer estimates assume ~12–25 GB/s effective PCIe 4.0 bandwidth, which is an assumption and was not sourced. At that rate 436 MB takes ~20–35 ms, and fp16 (~218 MB) takes ~10–18 ms. That fits the 100 ms target, but it only frees weight memory, not the context or the GPU slot.
- Loading from disk adds `torch.load` deserialization time, which was not measured. Keeping a pinned host copy is preferable.

### Gaps
- No measured `.to('cuda')` time for wav2lip specifically.

## 5. Precomputation: idle frames need no GPU

### Takeaway
Cache per-avatar face detection, crops, masked reference frames and boxes once (as MuseTalk does). While idle, stream a pre-rendered idle loop from CPU or cache with zero GPU work, and run the generator only on speech frames.

### Cited Findings
- MuseTalk precomputes face detection and VAE encoding and runs only the UNet and VAE decoder per frame. — [MuseTalk GitHub](https://github.com/TMElyralab/MuseTalk)
- End-to-end wav2lip FPS drops sharply when per-frame detection and paste-back are included: 100 vs 42 FPS. — [arXiv 2201.05986](https://arxiv.org/pdf/2201.05986)

### Inferences
- Applying the same split to wav2lip means:
  - Avatar preprocessing runs once and is cached.
  - The face encoder input (masked crop plus reference) per avatar frame is cached, either on GPU or pinned.
  - The audio mel encoder is the only per-utterance input.
  - Idle frames are a CPU-encoded loop, so they cost zero GPU.
- Recommended root design:
  - Use one warm shared generator process per GPU, with a batched queue, TensorRT FP16 and CUDA Graphs.
  - Idle sessions hold only cached host or GPU tensors.
  - Resume is about one batch window (<40 ms).
  - Reserve cuda-checkpoint for scaling whole GPU workers to zero on minute-scale idle.

### Gaps
- No published wav2lip fork documents caching face-encoder activations. Wav2lip encodes face and audio jointly per frame, so caching gains may be limited to the preprocessing steps.
