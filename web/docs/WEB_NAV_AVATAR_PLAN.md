# Web navigation with a face (server-side lipsync)

As of 2026-11-19. Goal: the website-navigation agent shows a talking face (wav2lip, rendered on the
avatar voicebot) while it talks and drives the page. Everything runs on the server; the browser only
shows the video track it already knows how to receive.

Decision: **server-side only** (no browser-drawn face). We build it working first, then optimise.

## How it fits together (no new channel)

```
startRoomSession(wa-<surface>, avatar: true)
  → AVATAR_VOICEBOT, key via /api/rtc-proxy, participants graph with ai→user video
  → customs = buildWebActionCustoms(...) + faces + lipsync-model/quality + lipsync-voice-first
SDK createSession(participants, env.fetch = proxy)   (no camera: the SDK adds a blank video track)
  → voicebot: lipsync_enabled from the graph → LipsyncClient
  → web actions on the data channel, as today
  → agentVideo event → <video> next to the page
```

## Bottlenecks we accept for now (known, measured later)

| # | Bottleneck | Why | Effect today | Optimisation (later) |
|---|---|---|---|---|
| B1 | GPU per visitor | one wav2lip loop per session, 25 fps, even when idle | few concurrent avatar sessions per GPU | cap per worker + voice-only fallback (O3); idle face without GPU is already the case |
| B2 | Startup | model load + avatar download + warm-up per session (up to `lipsync-ready-timeout` 15 s) | greeting waits for the face | **voice first** (Phase 1, done); later: warm model per worker (O1) |
| B3 | Page loads | a real page load drops WebRTC; `attach` keeps the session and its `LipsyncClient` on the same worker, video track re-wired by `_wire` | short frozen face during the load | keep resumes on the avatar worker (O4); hold last frame |
| B4 | Cross-worker resume | handoff rebuilds the session → model + avatar reload | blank face for seconds after a navigation | sticky routing to one GPU worker (O4) |
| B5 | Stop | ~~SDK `hush` only mutes the browser `<audio>`~~ **Built 2026-11-22**: SDK sends `{type:"stop"}`, voicebot `_handle_stop` cuts like a barge-in | lips stop with the voice (within the ~0.35 s lipsync lead) | ships with the next SDK release |
| B6 | Bandwidth | video both ways (blank upstream, face downstream), often over TURN relay | lag on weak networks | smaller frame / lower fps for the island size (O5) |
| B7 | Expressions | web-nav prompts emit no `frame` labels | one neutral face | add labels only if wanted (prompt change, needs approval) |

## Phases

### Phase 1: working end to end (this change)
- **Scope (2026-11-19): base test only** — does web nav + face work at all. Concurrency, latency, startup and resume are out of scope until then. The web-nav customs do **not** send `lipsync-voice-first`; the backend flag is built and tested but optional and not needed for the base test.
- **Backend** `lipsync-voice-first` (flow / customs key, default **off**): on an avatar session with
  `warmup-agent`, the greeting no longer waits for lipsync to be ready. Audio already passes straight
  through `LipsyncClient` before the model is up (`_ingest_thread_main`), so she is heard at once and
  the face joins when ready. Files: `dcs/voice_/config_.py`, `voicebot/connection/services_.py`,
  `voicebot/session/pipeline_.py`.
- **Website**
  - `src/server/voice/webnavAvatar.ts` (new, pure): `webnavAvatarCustoms(base)` adds faces, lipsync model
    and quality, voice-first; `participantsFor(video)` moved here so it can be tested.
  - `src/server/room.ts`: `startRoomSession({ demo: 'wa-…', avatar: true })` uses the avatar voicebot and
    proxy, the video graph and the avatar customs. Without `avatar`, nothing changes.
  - `src/components/WebActionRoom.tsx`: an "Show a face" toggle; with it the session sends the graph and
    proxy fetch, and the agent's video plays in a small panel by the controls.
- Face: `WEBNAV_FACES` uses an existing face UUID as a **placeholder** until a web-nav host face is made.

### Phase 2: correctness under real use
- Stop freezes the face too: SDK sends `{type:"stop"}`; voicebot cuts playback (same path as a barge-in).
  Needs an SDK release.
- Page-load check on a multi-page site: confirm `attach` re-wires video and the face holds, log `[RESUME]`
  + `[LIPSYNC]` timings.

### Optimisations (after it works)
- O1 warm model per worker (load once, per-session only the avatar) → startup from seconds to < 1 s.
- O2 skip the GPU on idle ticks entirely (already base frame; verify no inference on silence).
- O3 per-worker avatar cap; over the cap the session starts voice-only (`startRoomSession` says so).
- O4 sticky resume to the same avatar worker.
- O5 island-sized output (e.g. 256 px, 15–20 fps) to cut GPU and bandwidth.

## Tests

| Test | Where | Checks |
|---|---|---|
| `scripts/webnav-avatar/test-customs.mts` | website, node | avatar customs keep every web-nav key, add faces / lipsync / voice-first; the graph has ai→user video; without avatar the graph has no video |
| `voicebot/tests/test_voice_first.py` | backend, pytest | voice-first on: greeting not held for lipsync; off: waits (old behaviour) |
| `vite build` | website | compiles |
| Live (manual, needs avatar server) | `/webnav`, toggle on | she speaks within ~2 s, the face appears, actions still run, Stop mutes |
