# Voice pipeline idle cost: making idle sessions nearly free and waking them fast

## Browser-side VAD: gating audio, signalling speech start, pre-roll

### Takeaway
Silero VAD is small (about 2 MB) and needs less than 1 ms of CPU per 30 ms chunk, so it can run in the browser and gate when audio is sent. vad-web has a built-in pre-roll (`preSpeechPadMs`, 800 ms by default). If the client keeps a ring buffer of about 800 ms and flushes it on speech start, the first syllable is not lost even while the server reconnects. Opus DTX alone already drops silence to one frame every 400 ms.

### Cited Findings
- Silero VAD processes one chunk of 30 ms or more in under 1 ms on a single CPU thread. ONNX can run 4-5x faster. The JIT model is about 2 MB and supports 8 and 16 kHz — [silero-vad GitHub](https://github.com/snakers4/silero-vad)
- vad-web settings and defaults:
  - The v5 and v6 models use 512-sample frames at 16 kHz (32 ms); the legacy model uses 1536-sample frames.
  - `positiveSpeechThreshold` is 0.3 and `negativeSpeechThreshold` is 0.25.
  - `redemptionMs` is 1400 ms, `minSpeechMs` is 400 ms and `preSpeechPadMs` is 800 ms.
  - The pre-roll is prepended only once a segment passes the `minSpeechMs` check.
  — [vad-web algorithm docs](https://docs.vad.ricky0123.com/user-guide/algorithm/)
- With Opus DTX enabled, "only one frame is encoded every 400 milliseconds" during silence. A frame length of 0 means DTX or a lost packet — [RFC 6716 §2.1.9, §3.2.1](https://www.rfc-editor.org/rfc/rfc6716)
- A LiveKit community thread discusses stripping silence before sending audio to STT — [LiveKit community](https://community.livekit.io/t/question-built-in-livekit-way-to-strip-silence-before-stt/1471)

### Inferences
- With the defaults, speech is confirmed about 400 ms after it starts (`minSpeechMs`). To wake fast, send a "speech_start" signal over the data channel on the first frame above threshold, which takes about 32 ms. Treat that signal as tentative and let `minSpeechMs` decide whether to commit the segment.
- With DTX, about 2.5 packets per second arrive while the user is silent, instead of 50. The server's Opus decode and VAD work drop by roughly 20x even without browser VAD.

### Gaps
- No measured numbers for browser CPU use of vad-web, or for its accuracy against WebRTC VAD in WASM. These were not searched within the call budget.
- The browser default for Opus DTX (`usedtx`) is not verified here.

## Server cost of an idle aiortc session

### Takeaway
No published aiortc per-session RSS or CPU numbers were found, so this needs a benchmark. Per-connection overhead comes from ICE, DTLS and SRTP state plus STUN keepalives. Most idle CPU comes from decoding Opus and running VAD on every 20 ms frame, and DTX or client gating removes most of that.

### Cited Findings
- An aiortc discussion reports high CPU use compared to Chrome, with no measurements given — [aiortc #746](https://github.com/aiortc/aiortc/discussions/746)
- An aiortc issue reports an aggressive memory leak when creating many RTCPeerConnection objects — [aiortc #1091](https://www.github.com/aiortc/aiortc/issues/1091)
- Each peer connection has its own ports, sockets, ICE candidates, DTLS handshake and SRTP contexts, so CPU, memory and file-descriptor use grow with the number of connections — [Vonage docs](https://developer.vonage.com/video/guides/single-peer-connection)
- The cost of keeping a connection alive is local memory and CPU plus some STUN traffic — [BlogGeek.me](https://bloggeek.me/webrtc-rtcpeerconnection-one-per-stream/)
- Python websockets documents per-connection buffer memory, which matters for idle STT and TTS sockets — [websockets memory docs](https://websockets.readthedocs.io/en/16.0/topics/memory.html)

### Inferences
- Use an event-driven design: await `track.recv()` or a queue instead of `asyncio.sleep` polling loops. That way the event loop does nothing when no packets arrive.
- Measure RSS and CPU per idle session with N idle peers, comparing DTX on and off.

### Gaps
- How many idle sessions one CPU core can hold is unknown. No source was found.

## Streaming STT while idle: billing and reconnect

### Takeaway
Billing differs by provider:
- **AssemblyAI:** bills for the whole time the WebSocket is open, so an idle open socket costs money. Close the socket on idle.
- **Deepgram:** appears to bill for processed audio. KeepAlive holds the socket open, and the connection closes after 10 s without audio or KeepAlive. The billing point is unverified.
- **Soniox:** about $0.12 per hour, billed as "duration of audio or streaming session". It is unclear which one applies.

### Cited Findings
- **Deepgram:**
  - The connection closes with NET-0001 if no audio or KeepAlive arrives within 10 s.
  - Send KeepAlive as a text frame every 3-5 s. The server does not reply to it.
  - Word timestamps resume from where the audio left off, not from wall-clock time.
  — [Deepgram KeepAlive](https://developers.deepgram.com/docs/audio-keep-alive)
- Deepgram billing appears to follow processed audio:
  - The LiteLLM proxy bills using the duration in Deepgram's last Metadata frame (seconds of audio processed) and multiplies it by the per-second model price.
  - A LiveKit community post says KeepAlive alone incurs no charge. This was not confirmed in official docs.
  — [LiteLLM](https://docs.litellm.ai/docs/pass_through/deepgram_listen_websocket); [LiveKit community](https://community.livekit.io/t/question-built-in-livekit-way-to-strip-silence-before-stt/1471)
- **AssemblyAI:**
  - Billing runs from WebSocket open to session end. A socket open for 60 minutes with 30 minutes of audio is billed for 60 minutes.
  - A session that is not closed properly closes automatically after 3 hours and is billed for all 3 hours.
  - `inactivity_timeout` closes the session with error 3006.
  — [AssemblyAI session pricing FAQ](https://assemblyai.com/docs/faq/how-does-universal-streaming-session-based-pricing-work); [AssemblyAI session errors](https://www.assemblyai.com/docs/streaming/common-session-errors-and-closures.md)
- **Soniox** real-time pricing:
  - Input audio costs $2 per 1M tokens, and 1 hour of audio is about 30,000 tokens, for roughly $0.12 per hour.
  - The billing basis is stated as "Duration of audio or streaming session".
  — [Soniox pricing](https://soniox.com/pricing)

### Inferences
- **Deepgram:** keep the socket warm with KeepAlive. Idle time looks free, and it avoids the reconnect cost.
- **AssemblyAI:** close after a short idle period and reopen on the browser's speech_start signal. Buffer audio during the reconnect, using the client pre-roll plus a server queue, then flush the buffer.

### Gaps
- No measured WebSocket setup latency was found for any STT provider. A TLS plus WebSocket handshake to a nearby region is typically 100-300 ms, but this is unverified.
- Google STT streaming was not researched.

## TTS websocket and LLM warm-up after idle

### Takeaway
ElevenLabs closes its stream-input socket after an `inactivity_timeout` of 20 by default, up to 180 (units not shown on the page, presumably seconds). An idle TTS socket therefore needs either keepalive traffic or a lazy reconnect. LLM prompt caches expire after 5 minutes by default on Anthropic, which offers a 1-hour option; OpenAI's newer models default to 30 minutes, with a 12-hour option. After a long idle, a resume costs full price and latency unless a longer TTL is used.

### Cited Findings
- ElevenLabs `inactivity_timeout` defaults to 20 with a maximum of 180 — [ElevenLabs stream-input](https://elevenlabs.io/docs/api-reference/text-to-speech/v-1-text-to-speech-voice-id-stream-input)
- Cartesia's websocket uses `context_id`, `continue` and `max_buffer_delay_ms` (0-5000, default 3000). The page does not document an idle timeout — [Cartesia WS](https://docs.cartesia.ai/api-reference/tts/websocket)
- **Anthropic** prompt caching:
  - The 5-minute TTL is the default and is refreshed for free on each hit. A 1-hour TTL is available.
  - A cache write costs 1.25x base input for 5 minutes or 2x for 1 hour. A cache read costs 0.1x, or 0.05x on Opus and Sonnet 5.5.
  - The minimum cacheable prompt is 512 tokens on newer models.
  — [Anthropic prompt caching](https://platform.claude.com/docs/en/build-with-claude/prompt-caching)
- **OpenAI** prompt caching:
  - On earlier models, `in_memory` entries last about 5-10 minutes of inactivity, up to 1 hour. The `24h` retention option keeps entries for up to 24 hours.
  - On GPT-5.6 and later, the TTL defaults to 30 minutes, with a 12-hour option. Writes cost 1.25x or 2.5x and reads 0.1x. The minimum is 1,024 tokens.
  — [OpenAI prompt caching](https://developers.openai.com/api/docs/guides/prompt-caching)
- **Gemini** implicit caching needs at least 4,096 tokens on newer models and 2,048 on 2.5. The page gives no discount rate or TTL — [Gemini caching](https://aistudio.google.com/docs/caching)

### Inferences
- Reuse one pooled HTTP/2 client (for example an httpx AsyncClient) across sessions, so TLS stays warm regardless of individual session idle time.
- The project's web-nav model is OpenRouter Gemini flash-lite. Whether caching passes through OpenRouter for it needs checking.
- On speech_start, open the TTS socket in parallel with STT and the LLM, so the socket is ready by the time the first token arrives.

### Gaps
- No measured TTS reconnect latencies for ElevenLabs, Cartesia or Deepgram Aura. Deepgram Aura keepalive was not researched.

## Process-level parking: Redis and rehydration

### Takeaway
No sources were researched within the call budget. The design follows from the findings above: the WebRTC transport cannot be serialized, so it has to stay up. What can be parked is everything above it: the STT, TTS and LLM objects and the conversation history.

### Cited Findings
- None. No sources were fetched for this question.

### Inferences
- Keep the PeerConnection, which is cheap with DTX, and serialize the conversation and page context to JSON in Redis (an in-memory dict also works for a single process). Cancel the STT, TTS and recording tasks. On speech_start, rebuild them.
- Loading the JSON is likely to take milliseconds. Wake latency is then set by the STT/TTS socket reconnect and the LLM cache state. This is unverified.

### Gaps
- No measured rehydration numbers or published asyncio parking patterns were found.
