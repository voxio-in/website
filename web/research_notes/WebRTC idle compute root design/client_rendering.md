# Client-side / hybrid talking-face rendering (wav2lip-style, 96x96 mouth patch @ 25 fps)

## Running wav2lip / similar lipsync models in the browser

### Takeaway
No public wav2lip-in-browser demo with measured fps turned up. The pieces exist: ONNX exports of about 145 MB, and ONNX Runtime Web with WebGPU. The model is too large for a fast first load unless it is quantized, and per-device fps is unknown. Lighter distilled or mobile models exist, but they are experimental or research-only.

### Cited Findings
- Prebuilt `wav2lip.onnx` and `wav2lip_gan.onnx` are hosted on Hugging Face, about 145 MB each, with no model card. — [HF bluefoxcreation/Wav2lip-Onnx](https://huggingface.co/bluefoxcreation/Wav2lip-Onnx/tree/main)
- txt2vid_browser explains how to convert wav2lip PyTorch to ONNX for a web app's assets folder; its browser app is marked work in progress. — [GitHub tpulkit/txt2vid_browser](https://github.com/tpulkit/txt2vid_browser)
- ONNX Runtime Web added a WebGPU execution provider in 1.17 (Feb 2024), and Transformers.js models can now use WebGPU acceleration. — [Microsoft OSS blog](https://opensource.microsoft.com/blog/2024/02/29/onnx-runtime-web-unleashes-generative-ai-in-the-browser-using-webgpu/)
- Chrome I/O 2024 covered WebAssembly and WebGPU improvements for web AI. — [Chrome dev blog](https://developer.chrome.com/blog/io24-webassembly-webgpu-1)
- LP-Distilled0.1 is an experimental distilled LivePortrait-style model for ORT Web (WebGPU, with WASM fallback). It renders 256x256 frames, needs separate face-detection and feature models, and publishes no benchmarks. It advises smoothing viseme control curves to avoid jerky motion. — [HF slperez/LP-Distilled0.1-ONNX](https://huggingface.co/slperez/LP-Distilled0.1-ONNX)
- FasterLivePortrait reaches 30+ fps on an RTX 3090 with TensorRT, which is a server GPU and not a browser. — [HF FasterLivePortrait README](https://huggingface.co/spaces/AndroidGuy/FasterLivepotrait/blob/main/README.md)
- MobilePortrait (ByteDance research) reports over 50 fps on mobile devices for one-shot neural head avatars. — [arXiv 2407.05712](https://arxiv.org/pdf/2407.05712)

### Inferences
- wav2lip's generator runs on 96x96 inputs, so per-frame compute is small. On a laptop with WebGPU, 25 fps looks plausible, but it is unmeasured.
- The real blocker is the 145 MB download. fp16 would roughly halve it to about 73 MB and int8 would cut it to about a quarter (about 36 MB). Those figures are arithmetic, not measured.
- A browser wav2lip also needs mel-spectrogram extraction (WASM or JS) and a cached face crop with paste-back. Because the face clip is fixed and its crop coordinates can be precomputed, no face detector is needed in the browser.

### Gaps
- No measured fps for wav2lip on ORT Web (WebGPU/WASM) or TF.js on any laptop or phone was found.
- No public quantized wav2lip ONNX with quality evaluation was found.
- WebNN status for this workload was not researched.

## Hybrid: server sends small data, browser composites

### Takeaway
The best-documented sync primitive is `requestVideoFrameCallback`, which gives per-frame `rtpTimestamp` and `captureTime` for WebRTC video. For a data-channel design, the cleanest approach is to tag each patch with an audio-sample timestamp and schedule against AudioContext time. Bandwidth is small: 25 fps of 96x96 JPEG/WebP patches (a few KB each) comes to roughly 0.5–1 Mbit/s or less (estimate).

### Cited Findings
- rVFC metadata adds `captureTime`, `receiveTime` and `rtpTimestamp` for WebRTC. `rtpTimestamp` SHOULD be present for remote WebRTC sources, and `mediaTime` MAY be 0 for live/WebRTC. — [WICG video-rvfc spec](https://wicg.github.io/video-rvfc); [MDN](https://developer.mozilla.org/docs/Web/API/HTMLVideoElement/requestVideoFrameCallback)
- For remote frames, `captureTime` is estimated through RTCP sender reports. WPT considers it too unreliable to test, and the callback can fire about one vsync late. — [web.dev rVFC](https://web.dev/articles/requestvideoframecallback-rvfc); [WPT test](https://chromium.googlesource.com/external/w3c/web-platform-tests/+/refs/tags/merge_pr_45876/video-rvfc/request-video-frame-callback-webrtc.https.html)
- Firefox shipped the WebRTC rVFC fields in Firefox 132. — [Bugzilla 1908245](https://bugzilla.mozilla.org/show_bug.cgi?id=1908245)
- NVIDIA Audio2Face-3D streams blendshapes at 30 inferences per second of audio into a browser rig. The post recommends interpolating by the audio clock because browsers paint at 60/120 Hz. — [NVIDIA forum](https://forums.developer.nvidia.com/t/a-digital-human-in-a-browser-tab-streaming-audio2face-3d-onto-whatever-rig-the-visitor-brought/383953)

### Inferences
- Option A: keep the audio on WebRTC, send patches over the data channel stamped with an audio sample offset, and composite on a canvas over a locally looping face video. Map the offset to `AudioContext.currentTime` / `getOutputTimestamp()`. The idle-clip frame index must be deterministic (for example, frame = floor(t*25) mod N) so the server picks patches that match the client's current face frame.
- Option B: send blendshapes or visemes only (about 55 floats per frame), which needs a parametric face (3D or 2D rig) instead of the wav2lip patch.
- Either option still uses server GPU while speaking (A), or replaces wav2lip entirely (B). Only full in-browser inference gives zero server GPU while the avatar is speaking.
- WebRTC Encoded Transform (insertable streams) could carry frame-index metadata alongside the audio. No source was fetched to confirm this.

### Gaps
- No measured bandwidth or sync-error numbers for a patch-over-datachannel system were found.
- Encoded Transform browser support was not verified in this session.

## Viseme/blendshape-driven avatars as zero-GPU-server alternatives

### Takeaway
These are mature and cheap: TalkingHead.js (three.js), HeadTTS/HeadAudio, Rhubarb WASM, and Azure's 55 ARKit blendshapes at 60 fps. They give stylised 3D/2D realism, not photoreal wav2lip video, and some users report poor Azure viseme and blendshape quality.

### Cited Findings
- TalkingHead (3D) runs real-time lip-sync for a 3D avatar on three.js/WebGL. It accepts viseme IDs or blendshapes from a TTS, extends to 100+ languages through Azure, and recommends desktop Chrome or Edge for WebGPU. — [TalkingHead README](https://unpkg.com/@met4citizen/talkinghead@1.7.0/README.md)
- HeadTTS outputs audio plus Oculus visemes and timestamps, in-browser (WebGPU/WASM) or on Node. — [HeadTTS README](https://unpkg.com/@met4citizen/headtts@0.2.0/README.md)
- HeadAudio is an AudioWorklet that detects visemes in real time from audio, fully in the browser. It is tested on desktop browsers and iPad/iPhone. — [GitHub kyr0/HeadAudio](https://github.com/kyr0/HeadAudio)
- LipSyncEngine.js is a WebAssembly port of Rhubarb Lip Sync. — [jsDelivr](https://cdn.jsdelivr.net/npm/lip-sync-engine@1.0.3/README.md)
- Azure TTS returns blendshapes as frames at 60 fps, each with 55 ARKit-ordered values from 0 to 1. A user reported only 53 viseme events for 37 words. — [Microsoft Learn viseme](https://learn.microsoft.com/azure/ai-services/speech-service/how-to-speech-synthesis-viseme); [Q&A](https://learn.microsoft.com/en-us/answers/questions/1185396/azure-speech-poor-viseme-blendshape-quality)
- A side-by-side comparison of lipsync solutions exists. — [osmurshed comparison](https://osmurshed.github.io/lip-sync-test/lipsync_solutions_comparison.html)

### Inferences
- A pragmatic hybrid is possible: run HeadAudio-style viseme detection in the browser from the TTS audio, then drive a small set of pre-rendered mouth sprites (one 96x96 patch per viseme, extracted offline with wav2lip) composited onto the local idle clip. This uses zero server GPU, at some realism cost from coarticulation and the limited sprite set.

### Gaps
- No quantitative realism comparison (for example LSE-C/LSE-D or a user study) between viseme sprites and wav2lip was found.

## Idle face entirely client-side

### Takeaway
No source documents a seamless switch between local video and a WebRTC stream. It can be designed with deterministic frame indexing and rVFC.

### Cited Findings
- rVFC gives per-presented-frame callbacks and `mediaTime` for file video, so frame identity is exact for a local clip. — [web.dev rVFC](https://web.dev/articles/requestvideoframecallback-rvfc)

### Inferences
- Preload the idle loop (an MP4 or WebM of a few MB) and play it muted and looping. On speech start, the server begins at the client-reported frame index, or the client overlays patches itself. Crossfade over 2–3 frames on a canvas, then reverse on speech end. With a patch-overlay design no crossfade is needed at all, because the base video never changes.

### Gaps
- No existing implementation or measured glitch rates were found.

## Device constraints

### Takeaway
WebGPU is about 88.6% of global users per caniuse (Nov 2026), across Chrome, Edge, Safari 26 and Chrome Android. Firefox desktop and Android remain gaps: caniuse marks them disabled by default, while web.dev says Firefox 141+ ships it on Windows. A WASM or viseme-sprite fallback is needed.

### Cited Findings
- caniuse reports 86.83% full plus 1.8% partial WebGPU support, which is 88.63% of global users. It lists iOS Safari 26+ as supported, Chrome Android as supported, and Firefox as disabled by default. — [caniuse WebGPU](https://caniuse.com/webgpu)
- web.dev (Nov 2025) says WebGPU ships in Chrome/Edge 113, Firefox 141 (Windows; ARM Mac from 145) and Safari 26, with Linux, Android and Intel Mac in Firefox still in progress. This conflicts with caniuse's Firefox flag status. — [web.dev](https://web.dev/blog/webgpu-supported-major-browsers)

### Inferences
- On phones, sustained 25 fps GPU inference will drain battery and may throttle. Viseme sprites are the safe mobile path.

### Gaps
- No measured battery or thermal data for in-browser lipsync on phones was found.
