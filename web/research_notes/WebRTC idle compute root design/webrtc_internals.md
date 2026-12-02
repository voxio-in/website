# WebRTC internals for detaching expensive compute while a session stays alive

Scope: what keeps a PeerConnection alive with no media, what aiortc runs per idle connection, SFU split, session migration, pre-encoded idle media, data-channel-only mode, Opus DTX. Research budget was short (about 12 tool calls). Where a figure comes from RFC text I already knew and did not fetch in this session, the entry says "(not re-fetched)".

## 1. What keeps a PeerConnection alive with zero media, and what aiortc runs per idle connection

### Takeaway
A PeerConnection with no media stays up through STUN consent checks every 4-6 s (RFC 7675, aioice uses 5 s ±20%) and, from Chrome, an SCTP HEARTBEAT every 30 s plus RTO. aiortc's idle cost is a few asyncio timers per connection: a consent check about every 5 s, an RTCP SR every 0.5-1.5 s per sender, and SCTP heartbeat ACKs. A track that blocks in `recv()` costs nothing, because the encoder is only called when a frame arrives. The RTCP loop keeps running unless the sender is stopped.

### Cited Findings
- RFC 7675 sets a 5 s base consent period, randomized to 0.8-1.2x (4-6 s), and never shorter than 4 s. Consent expires 30 s after the last valid response, and the endpoint must then stop sending on that 5-tuple — [RFC 7675](https://www.rfc-editor.org/rfc/rfc7675.html)
- RFC 7675: STUN binding requests sent for consent "also serve the keepalive purpose". An endpoint that is not sending data need not keep consent, but it must regain consent before it sends again. For NAT keepalive while idle it points to RFC 5245 §10 and RFC 6263 — [RFC 7675](https://www.rfc-editor.org/rfc/rfc7675.html)
- aioice: `CONSENT_INTERVAL = 5`, randomized 0.8-1.2x; `CONSENT_FAILURES = 6`. Each request is sent with `retransmissions=0`. At 6 failures (about 30 s) it logs "Consent to send expired" and calls `close()`. The consent task starts after `connect()` and runs on the nominated pair. aioice has no separate keepalive timer — [aioice ice.py](https://raw.githubusercontent.com/aiortc/aioice/main/src/aioice/ice.py)
- aiortc RTCSctpTransport never sends HEARTBEATs on a timer. It only answers incoming ones (`HeartbeatChunk` -> `HeartbeatAckChunk` in `_receive_chunk`). When no data is outstanding, T3 is cancelled (`_receive_sack_chunk`: "there is no outstanding data, stop T3"). T1/T2 run only during setup and shutdown. RTO constants: initial 3 s, min 1 s, max 60 s — [aiortc rtcsctptransport.py](https://raw.githubusercontent.com/aiortc/aiortc/main/src/aiortc/rtcsctptransport.py)
- Chrome (dcsctp): `heartbeat_interval = DurationMs(30000)` "on idle connections only", `heartbeat_interval_include_rtt = true`, `max_retransmissions = 10` per DATA chunk — [webrtc dcsctp_options.h](https://webrtc.googlesource.com/src/+/main/net/dcsctp/public/dcsctp_options.h)
- aiortc RTCRtpSender `_run_rtp`: with no track it loops `await asyncio.sleep(0.02)`, so it wakes 50 times per second. With a track it does `data = await self.__track.recv()` and suspends until a frame arrives. When the sender is disabled, frames are still pulled and then discarded — [aiortc rtcrtpsender.py](https://raw.githubusercontent.com/aiortc/aiortc/main/src/aiortc/rtcrtpsender.py)
- aiortc `_run_rtcp` sleeps `0.5 + random.random()` (0.5-1.5 s) between RTCP SR+SDES sends. The comment refers to a "calculated interval", but the code uses fixed seconds. On cancel it sends BYE — [aiortc rtcrtpsender.py](https://raw.githubusercontent.com/aiortc/aiortc/main/src/aiortc/rtcrtpsender.py)
- TURN (RFC 8656): default allocation lifetime is 600 s and needs a Refresh. Permissions last 300 s and channel bindings 600 s, so an idle TURN-relayed session must refresh them (not re-fetched) — [RFC 8656](https://www.rfc-editor.org/rfc/rfc8656.html)
- NAT UDP mapping timers: RFC 4787 REQ-5 says they must be at least 2 min and recommends 5 min or more (not re-fetched). 4-6 s consent traffic stays far inside this — [RFC 4787](https://www.rfc-editor.org/rfc/rfc4787.html)
- ICE (RFC 8445) keepalives, recommended every 15 s or more, are not needed when consent checks run (not re-fetched) — [RFC 8445](https://www.rfc-editor.org/rfc/rfc8445.html)

### Inferences
- With no media, per-connection packet rate on the server is roughly: consent ~0.2 pps each way, RTCP SR ~1 pps per sender (about 2 pps for audio plus video), and SCTP heartbeat ~0.03 pps. That is a few packets per second of Python work per user. A small VM could plausibly hold hundreds of idle aiortc PCs. This is not benchmarked.
- To make an idle aiortc PC cheap: keep a track attached that awaits an `asyncio.Event` inside `recv()`. Do not use `replaceTrack(None)`, because that triggers the 20 ms polling loop. The encoder only runs per frame, so a blocked track costs no encode CPU.
- The aiortc process holding the PC must stay alive, because DTLS/SRTP state lives in it. Compute (LLM, TTS, lipsync) can be a separate service that feeds frames over IPC. That separation is the cheapest root design that needs no SFU.

### Gaps
- No CPU measurement per idle aiortc connection was found.
- Browser behaviour when no RTP arrives for minutes was not checked in source: whether the remote track `mute` event fires, whether Chrome's video freeze stats (`freezeCount`) count it, and whether any timeout exists. As far as I know there is no RTP inactivity teardown, only consent and DTLS failure, but this was not verified.

## 2. Splitting termination from compute with an SFU

### Takeaway
LiveKit says its dispatch step takes under 150 ms. Real joins are dominated by cold process start, work before `connect()`, and avatar publish. With a pre-warmed worker, a sub-second rejoin is plausible but not guaranteed. Users report seconds-long joins under load.

### Cited Findings
- LiveKit docs report max dispatch time under 150 ms (per search summary) — [LiveKit agent dispatch](https://docs.livekit.io/agents/server/agent-dispatch.md)
- LiveKit says join delay is "usually not" in routing. The main causes are: cold starts ("no warmed process available for job"), blocking code before `connect()`, avatar `wait_for_join()` sitting on the critical path, and burstable `t3`/`t4g` hosts stalling. `num_idle_processes` defaults from CPU count. The Build plan scales to zero — [LiveKit blog: agent join latency](https://livekit.com/blog/agent-join-latency)
- A community report: join latency spikes at about 50 concurrent users on the Scale plan, and raising idle processes did not help — [LiveKit community](https://community.livekit.io/t/agent-join-latency-spikes-at-50-concurrent-users-on-scale-plan/261)
- A community report: a "v0 path" signal timeout at agent join adds 0.5-5 s — [LiveKit community](https://community.livekit.io/t/signal-connection-times-out-on-the-v0-path-at-agent-join-forcing-a-fallback-that-adds-0-5-5s-of-call-setup-latency/1377)
- A competitor claims LiveKit dispatch p50 of 13.5 s under 50 users. This is vendor marketing with unverified method — [SignalWire](https://signalwire.com/c/calls-are-not-jobs)
- mediasoup: `transport.produce()` on a PlainTransport "is the way to inject media into mediasoup". `consumer.requestKeyFrame()` exists, and a consumer created unpaused makes mediasoup "immediately request a key frame to the producer" — [mediasoup v3 API](https://mediasoup.org/documentation/v3/mediasoup/api/)

### Inferences
- In an SFU design the browser's PC terminates at the SFU (Go/C++, cheap per idle user). The bot can leave, or better stay joined with its tracks unpublished or muted. Rejoin cost is then the bot's own ICE+DTLS to a nearby SFU, typically a few RTTs, plus a keyframe. Keeping a warm bot connection and only unmuting avoids even that.
- The browser stays connected while the bot is away. When the bot returns, its new producer appears as a new track via renegotiation, unless the SFU reuses the same consumer.

### Gaps
- No published per-idle-participant CPU figure was found for LiveKit, mediasoup, Janus or Pion.
- No vendor-neutral measurement of server-side participant join time was found.

## 3. Session migration (ICE/DTLS/SRTP between processes or machines)

### Takeaway
No standard or common practice moves live DTLS/SRTP state between machines. The workable path is an ICE restart, plus a new DTLS handshake if the certificate changes. Browser support for a fingerprint change during ICE restart is only now landing in Firefox. Same-certificate moves (shared cert, same `dtls-id`) avoid the DTLS re-handshake in principle.

### Cited Findings
- An ICE restart keeps the DTLS handshake and SRTP keys, so it is cheaper than a new PC. Some SFUs do not support it — [BlogGeek ICE restart](https://bloggeek.me/webrtcglossary/ice-restart/)
- DTLS needs renegotiating only when the fingerprint or `dtls-id` changes. A plain ICE restart does not restart DTLS — [Mozilla bug 1320903](https://bugzilla.mozilla.org/show_bug.cgi?id=1320903)
- A Mozilla bug, recently closed, allows the remote fingerprint to change on ICE restart and adds DTLS-restart tests. This is the server-migration use case — [Mozilla bug 2019461](https://bugzilla.mozilla.org/show_bug.cgi?id=2019461)
- An ORTC discussion warned that a DTLS handshake on every ICE restart could be "somewhat disruptive" — [W3C public-ortc 2014](https://lists.w3.org/Archives/Public/public-ortc/2014Jul/0123.html)
- WHIP (RFC 9725): a session URL accepts PATCH for ICE restart and other modifications — [RFC 9725](https://datatracker.ietf.org/doc/rfc9725/)

### Inferences
- Moving an aiortc PC between processes means serializing aioice state, DTLS (OpenSSL) session state, SRTP keys, ROC and seq numbers. aiortc exposes no API for this, so it is impractical. Instead, keep the PC in a long-lived cheap process and move only the compute.
- An ICE restart to the same process takes about 1-2 RTT plus the offer/answer signalling round trip. A new PC adds a DTLS handshake (2 RTT) and SCTP setup on top.

### Gaps
- No academic paper or open project on WebRTC session handoff was found in this pass.
- No measured ICE-restart versus new-PC timings were found.

## 4. Media without re-encode (pre-encoded idle loop)

### Takeaway
SFUs forward RTP without decoding, so stored packets can be sent this way. Sending a pre-encoded VP8/H264 loop to many sessions needs SSRC, sequence-number and timestamp rewriting per session. Each session must start on a keyframe. aiortc has no public encoded-frame sender API.

### Cited Findings
- mediasoup accepts externally produced RTP via PlainTransport `produce()` and supports keyframe requests — [mediasoup v3 API](https://mediasoup.org/documentation/v3/mediasoup/api/)
- aiortc's sender always calls `track.recv()` and then its encoder (`_next_encoded_frame`). It has no passthrough path in the code reviewed — [aiortc rtcrtpsender.py](https://raw.githubusercontent.com/aiortc/aiortc/main/src/aiortc/rtcrtpsender.py)

### Inferences
- For aiortc, either subclass or monkeypatch the encoder to return stored payloads, or push idle media from an SFU/Pion process. VP8 loop playback also needs a consistent picture ID and the keyframe at the loop restart, otherwise the decoder sees references across the loop boundary.
- A cheaper alternative is to render the idle loop on the client (a local `<video>` loop) and send no video at all while idle.

### Gaps
- mediasoup's seq/timestamp rewriting internals (RtpStreamSend, SeqManager) were not read in source.

## 5. Data-channel-only mode, Opus DTX and comfort noise

### Takeaway
An idle session can carry only SCTP (Chrome heartbeat every 30 s) plus consent. Opus DTX cuts audio to about 1 packet every 400 ms (about 2.5 pps) during silence.

### Cited Findings
- A libopus commit sends refresh DTX packets "every 400 ms independently of the encoded frame size" — [xiph opus patch](https://gitlab.xiph.org/TD-Linux/opus/-/commit/16286a25fdd865c66a837a73b65fbaa7b25bf484.patch)
- Older behaviour was 420 ms between DTX packets — [opus issue #89](https://github.com/xiph/opus/issues/89)
- The WebRTC Opus wrapper treats encoder output of 2 bytes or less as DTX and sends the first DTX frame — [opus_interface.cc](https://webrtc.googlesource.com/src/+/main/modules/audio_coding/codecs/opus/opus_interface.cc)
- WebRTC DTX via `usedtx=1` (secondary source) — [getstream DTX](https://getstream.io/resources/projects/webrtc/advanced/dtx/)

### Inferences
- In aiortc, the simplest form of "send nothing" is a blocked `recv()`. That sends zero RTP, not even DTX, and only RTCP SR continues. The browser jitter buffer just plays silence.
- aiortc's Opus encoder probably does not enable DTX, so DTX only matters when the server keeps streaming silence. This was not verified.

### Gaps
- Insertable Streams / Encoded Transform were not researched in this pass.
- Browser handling of long RTP gaps on resume (jitter buffer reset, timestamp jump) was not verified.
