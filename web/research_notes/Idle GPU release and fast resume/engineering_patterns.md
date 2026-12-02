# Idle GPU/CPU release and fast resume for a real-time WebRTC voice/avatar session

Scope: Python aiortc server with in-process wav2lip (per-session model + threads, 25 fps) and a browser SDK. Short pass, about 12 tool calls. Items marked "[unverified]" come from background knowledge, not a source fetched this session.

## Browser idle detection and background throttling

### Takeaway
A live WebRTC call exempts the tab from Chrome's intensive (1/minute) timer throttling, but regular throttling (1/second) still applies when the tab is hidden. That means an idle signal sent from the client (visibilitychange plus inactivity) is reliable to send, but timer-driven client logic in a hidden tab runs at about 1 Hz at best.

### Cited Findings
- Chrome 88+ intensive throttling: timers are checked once per minute when all of these hold: the page has been hidden for more than 5 minutes, the chain count is 5 or more, the page has been silent for at least 30 s, and WebRTC is not in use. — [Chrome blog](https://developer.chrome.com/blog/timer-throttling-in-chrome-88)
- Exemption: an RTCPeerConnection with an open RTCDataChannel or a live MediaStreamTrack drops the page to regular throttling, where timers are checked once per second. — [Chrome blog](https://developer.chrome.com/blog/timer-throttling-in-chrome-88)
- A page that made sound in the past 30 s gets only minimal throttling. A silent audio track does not count as sound. — [Chrome blog](https://developer.chrome.com/blog/timer-throttling-in-chrome-88)
- LiveKit "adaptive stream" pauses a subscribed video track on the server when none of its attached elements are visible, and resumes it when one becomes visible again. This is a production example of visibility-gated video. It works only when tracks are rendered with `Track.attach()`. — [LiveKit receiving tracks](https://docs.livekit.io/home/client/receive), [Flutter ref](https://docs.livekit.io/reference/client-sdk-flutter/livekit_client/RoomOptions/adaptiveStream.html)

### Inferences
- Use `document.visibilityState === 'hidden'` together with N seconds of no pointer, key or scroll input and no voice activity. Send the idle/resume signal over the existing data channel. That channel also keeps the tab out of intensive throttling.
- requestAnimationFrame stops in hidden tabs [unverified, standard browser behaviour], so any client-side crossfade has to run on visibilitychange→visible.

### Gaps
- No Safari or Firefox throttling numbers were collected.
- No measured effect of throttling on WebRTC receive or jitter-buffer behaviour was found.

## Keeping WebRTC alive cheaply

### Takeaway
ICE consent (STUN checks about every 5 s, 30 s expiry) keeps an idle PeerConnection alive indefinitely with no media flowing. So the server can stop producing video frames altogether without dropping the call, as long as the ICE agents keep running.

### Cited Findings
- RFC 7675: consent expires 30 s after it was last granted or renewed. The sender must stop transmitting on a 5-tuple that has had no valid STUN response within 30 s. Checks are sent about every 5 s. — [RFC 7675](https://www.rfc-editor.org/rfc/rfc7675.html)
- WebRTC encodes video once per peer connection, so encoder cost scales with the number of viewers or sessions. — [discuss-webrtc](https://groups.google.com/g/discuss-webrtc/c/SZAngREoysk)
- aiortc→browser VP8 was reported to cause much higher CPU and lag than browser→browser at the same resolution. The thread has no maintainer reply. — [aiortc #746](https://github.com/aiortc/aiortc/discussions/746)
- aiortc's VP8 encoder is libvpx called from Python (`aiortc/codecs/vpx.py`). — [source](https://sources.debian.org/data/main/p/python-aiortc/1.14.0-1/src/aiortc/codecs/vpx.py)

### Inferences
- The cheapest idle state is to stop calling `recv()` on the video track (await an asyncio.Event in the custom VideoStreamTrack), so no frames reach the encoder. Repeating a static frame still pays the VP8 encode cost every frame. Alternatives are `RTCRtpSender.replaceTrack(null)` or setting the transceiver direction to inactive, which needs a renegotiation [unverified for aiortc support].
- Audio can stay live, or send nothing between turns.

### Gaps
- No measured idle aiortc CPU per connection (static frames vs no frames) was found. This should be benchmarked locally.
- aiortc's support for replaceTrack(null) on the sender side was not verified.

## Client-side idle video loop and crossfade

### Takeaway
I found no vendor that documents this publicly. The vendors I checked bill or time out idle sessions instead, which strengthens the case for a client-side idle loop.

### Cited Findings
- HeyGen streaming avatar: `activityIdleTimeout` ranges from 30 to 3600 s with a default of 120 s, and the `keep_alive` endpoint resets it. Forum users report sessions dropping after about 30 s anyway. — [SDK ref](https://docs.heygen.com/docs/streaming-avatar-sdk-reference), [keep-alive](https://docs.heygen.com/reference/keep-alive), [forum](https://docs.heygen.com/discuss/6840430dc4ea24005949e2a3)
- Tavus CVI is reportedly billed per minute including idle time, at about $0.26 to $0.35 per minute in overage depending on tier (2026). Billing is in 6 s increments with a 30 s minimum. These figures come from a third-party source, not Tavus. — [activepieces](https://www.activepieces.com/blog/tavus-pricing-plans-per-minute-rates-2026-guide)
- MuseTalk prepares avatar materials once (face detect, parsing, VAE encode). At inference only the UNet and VAE decoder run, at 30 fps+ (256x256) on a V100. — [MuseTalk](https://github.com/TMElyralab/MuseTalk), [arXiv](https://arxiv.org/html/2410.10122v3)

### Inferences
- Ship the same idle source clip the lipsync uses (a looped mp4) to the browser. Show it in a `<video>` under the WebRTC `<video>`. On idle, fade out the live element after the server stops frames. On resume, wait for `requestVideoFrameCallback` on the live element before fading back.

### Gaps
- No public engineering write-up from Tavus, HeyGen, D-ID or Simli on a client-rendered idle loop was found.

## GPU side: sharing models, pools, load times

### Takeaway
Per-session model copies waste memory. The standard pattern is one process holding a warm model and batching frames across sessions (Triton-style dynamic batching), or several processes sharing the GPU through CUDA MPS.

### Cited Findings
- CUDA MPS lets cooperative processes share a GPU with overlapping kernels and a single context store. It helps when each process cannot saturate the GPU. It is Linux-only, a fatal fault in one client can affect all clients, and NVIDIA recommends it only for cooperating processes. — [NVIDIA MPS](https://docs.nvidia.com/deploy/mps/latest/when-to-use-mps.html)
- Triton dynamic batcher: `max_queue_delay_microseconds` waits to fill a batch and sends early when a preferred or maximum batch size is reached. NVIDIA advises not setting `preferred_batch_size` for most models. — [Triton batcher](https://docs.nvidia.com/deeplearning/triton-inference-server/user-guide/docs/batcher.html)
- MuseTalk forks run with `--batch_size 4`. No throughput scaling data was found. — [MuseTalk](https://github.com/TMElyralab/MuseTalk)

### Inferences
- With 25 fps per session, a shared wav2lip worker can gather frames from all active sessions every 40 ms tick with a batching delay of a few ms. An idle session then costs zero GPU because it contributes no frames. This removes the per-session model load from resume entirely.

### Gaps
- No sourced wav2lip load time or VRAM per session was found. Measure locally with torch.cuda.memory_allocated and time to first frame.

## Session state snapshot and reconnect

### Takeaway
If you keep the PeerConnection and only stop media, resume is immediate and needs no ICE restart. A full teardown plus a new PC costs connection setup time, so reserve it for long idle periods (more than about 10 minutes).

### Cited Findings
- No sourced numbers on new-PC setup time or ICE-restart time were collected this session.

### Inferences
- Use a two-tier policy. Soft idle: stop video frames and release the per-session GPU work, keeping the PC and model in a shared pool. Hard idle: close the PC, persist conversation state (Redis or the existing DB), and rejoin through the SDK.

### Gaps
- ICE-restart and warm-TURN setup latency, and aiortc `restartIce` support, are all unresearched.

## STT/TTS while idle

### Takeaway
Deepgram closes a stream after 10 s with no audio and no KeepAlive. Sending a text KeepAlive frame every 3 to 5 s holds it open without sending audio.

### Cited Findings
- KeepAlive is a text frame with no server reply. With no audio or KeepAlive for 10 s, the connection closes with NET-0001. Recommended interval: 3 to 5 s for streaming, 8 s for the Voice Agent API. — [Deepgram keep-alive](https://developers.deepgram.com/docs/keep-alive), [Agent keep-alive](https://developers.deepgram.com/docs/agent-keep-alive)
- KeepAlive alone does not prevent some data-timeout closures (1008 DATA-0000), which need audio (silence) to be sent. — [Deepgram troubleshooting](https://developers.deepgram.com/docs/stt-troubleshooting-websocket-data-and-net-errors)

### Inferences
- Gate audio sent to STT with VAD while idle and send KeepAlive. Reopening the STT socket on resume adds a websocket handshake, which is the next-cheapest option.

### Gaps
- Whether Deepgram bills KeepAlive-only time was not confirmed. The TTS websocket keepalive and AssemblyAI behaviour were not researched.

## Autoscaling GPU servers

### Takeaway
GPU memory snapshots cut cold starts by roughly 10x, but that still leaves about 10 s, which is far too slow for mid-call resume. Keep warm workers and release GPU per session, not per machine.

### Cited Findings
- Modal GPU memory snapshot: Ministral 3 3B median cold start went from about 118 s to about 12 s. Modal claims 3 to 10x faster startup for initialization-heavy functions, notes little benefit when startup is dominated by loading weights, and labels the feature experimental. — [Modal blog](https://modal.com/blog/gpu-mem-snapshots), [docs](https://modal.com/docs/guide/memory-snapshots)

### Inferences
- Scale-to-zero suits machines with no sessions at all. Session idle should release only per-session compute.

### Gaps
- No Runpod or Baseten cost numbers or warm-pool pricing were collected.
