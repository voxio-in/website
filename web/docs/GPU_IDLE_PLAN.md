# GPU idle + fast resume plan

Status: built 2026-11-21 (soft idle, shared model, admission, SDK visibility) — awaiting server tests. Backend (voicebot + lipsync), plus small SDK parts. Every lipsync / track change is asked
for first and verified on the GPU box before deploy (see memory: backend-deploy-safety).

Research behind this: `reports/Idle GPU release and fast resume.md`, `reports/WebRTC idle compute root design.md`.

## Goal

A visitor who is silent, in another tab or browsing the site themselves should cost (almost) no GPU and little CPU,
and get her back instantly when they speak — never a cold start, never a black face, never a refused visitor.

Nobody in the market does this: every avatar/voice vendor either bills idle minutes in full or ends the session.

## The core decision: reserve compute, not memory

All lipsync sessions run in one voicebot process, but each loads its own wav2lip copy (436 MB fp32). Sharing one
read-only copy makes a session cost only its working memory; the real limit becomes GPU compute while she is
TALKING (a model call every 40 ms per talking session; roughly 5–8 talkers on a T4 — to be measured).

So capacity is counted in **talking slots** per GPU, not GB.

## Budget per T4 (to be confirmed by Phase 0)

| Resource | Lives in | Budget |
|---|---|---|
| Model weights, one shared copy | GPU | ~0.5 GB fp32 / ~0.25 GB fp16 + CUDA context |
| Per-session working memory | GPU | measure (expected tens of MB × talkers) |
| Faces (decoded clips), shared per flow | system RAM | cap e.g. 4 GB, LRU eviction |
| Idle visitors' state (face handle, cursor, history) | system RAM | capped, 10-min TTL |
| Talking slots | GPU compute | e.g. 8: new visitors may take up to 6, resumes all 8, 1 kept warm |

## Admission rules (one pool, priority, never preempt)

1. **Resume beats new.** A new visitor takes a slot only while more than R slots are free (R = reserve). A resume may
   take any free slot, including the reserve.
2. **Refill at once.** A freed slot immediately becomes reserve again; at the end one warm slot always stays free.
3. **Growth only uses FREE capacity**, never memory or slots a live session holds. Each pool has a hard cap; when full
   it evicts its own oldest entry, never someone else's.
4. **Never refuse, never black.** No slot for a resume / new face → speak voice-first at once, face fades in when a slot
   frees (existing voice-first + face-hold path). No slot for talking → same.
5. **Sticky resume.** A session goes back to the GPU it came from (session → GPU map in Redis); only if that GPU is
   full does it go elsewhere, voice-first.
6. **Atomic slots.** Taking a slot is one locked step per GPU (Redis when several processes share a GPU) — two resumes
   can't both take the last slot.
7. **Idle TTL.** After ~10 min idle the visitor's held state is dropped; a later return takes the slow path (reload
   the face) instead of blocking others.
8. R is set from data (Phase 0: resume rate × time to refill a slot), not fixed.

## Idle states

- **Active** — full pipeline.
- **Soft idle** — tab hidden, or ~15 s with no speech while she is silent. A visitor using the page still counts as
  present (no "still there?", no hang-up).
  - Her video track simply waits: no frames, no video encoding, nothing sent. (Removing the track instead still wakes
    the server 50 times a second; repeating a still frame still pays the full encode on every frame.)
  - Talking slot released; the browser keeps playing her idle loop.
  - STT per provider: Deepgram kept open with KeepAlive (bills audio only — verify on invoice); AssemblyAI closed
    (bills open-socket time); Soniox per its invoice.
  - Wake = speech-start from the browser (or server VAD) → takes a slot → first frame within one tick.
- **Hard idle** (~10 min) — held state dropped; WebRTC may stay up (costs a STUN check every ~5 s) or close; a return
  reloads the face, speaking voice-first meanwhile.

## Phases

### Phase 0 — measure on the GPU box (no product change)
1. GPU memory per session today, then with shared weights, at 1 / 4 / 8 sessions.
2. GPU time per frame; how many TALKING sessions before frames miss 40 ms (sessions per T4).
3. Face load: from the RAM cache vs download + decode.
4. Server CPU and memory per session at 1 / 10 / 50 sessions, track: live frames vs static frame vs blocked.
5. From session logs: how often idle visitors return and after how long (sets R and the TTL).

### Phase 1 — shared weights (lipsync; ask first)
One wav2lip copy per process, read-only, used by every session; per-session state stays per session. Verify: same
frames as before, VRAM per extra session, no slowdown at 8 talkers.

### Phase 2 — soft idle without GPU
Blocked video track while idle; browser idle loop shown; lipsync threads parked; talking slot released; STT policy per
provider. SDK: visibility + inactivity signal over the data channel; idle loop in the browser.

### Phase 3 — the slot pool
Admission rules above: priority, reserve R, refill, warm slot, caps + LRU, voice-first fallback, sticky resume,
atomic slots, TTL. Faces cached in system RAM, shared per flow.

### Phase 4 — browser VAD wake
Silero VAD in the SDK: speech-start ~32 ms after they speak, 800 ms pre-roll so no syllable is lost; slot taken and
STT/TTS warmed inside its 400 ms confirm window.

### Later (structural)
- One batched fp16 / TensorRT model per GPU (only talkers each 40 ms tick).
- Compute in a separate process from the WebRTC connection.
- Face loop fully in the browser with server-sent 96×96 mouth patches over the data channel (idle face = zero server).
- cuda-checkpoint only to shut down an EMPTY GPU worker (restores take seconds; never for a visitor's resume).

## Where it can break (and the answer)

| Risk | Answer |
|---|---|
| Budget over 16 GB / fragmentation | Budget against the memory the GPU actually holds, not estimates; faces in system RAM |
| A pool grows into a live session's memory → CUDA OOM mid-sentence | Rule 3: only free capacity; hard caps |
| Idle visitors never return, hold the reserve | Rule 7: TTL |
| Many wake at once | Rule 4: voice-first, face fades in |
| Race for the last slot | Rule 6: atomic |
| Resume lands on another GPU / box → cold | Rule 5: sticky |
| Too many talking at once → lips lag | Admission counts TALKERS; voice-first over the cap |
| Reserve raises cost when nobody idles | Single pool + priority: with no idle visitors it behaves like today |

## Measures of success

- GPU-seconds per visitor-minute falls by the share of time visitors are idle.
- Resume to first audio < 300 ms; to first live frame < 1 tick after a slot is free.
- Zero refused visitors, zero black faces, zero mid-session OOMs.
