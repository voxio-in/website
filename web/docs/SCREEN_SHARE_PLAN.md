# Screen share plan: the agent sees the visitor's screen

**Status:** built 2026-11-23 (SDK + voicebot + vision), tested locally; not yet run on the server or a live call. **Date:** 2026-11-23
**Builds on:** vision (done): running / turn / live vision already read the visitor's video track.

## 1. What already works, and what doesn't

- The SDK sends the camera as a video track (`media.camera`), or a silent black track when the avatar is on
  and the camera is off (`createBlankVideoTrack`).
- Voicebot's `on_track` puts any incoming video into `video_queue`; vision reads from there. **Vision does not
  care where the frames come from** — a screen track is consumed exactly like the camera.
- **Missing:** the SDK never calls `getDisplayMedia`, so there is no way to send a screen. No UI for it, and
  the vision prompt has no idea whether it's looking at a face or a screen.

So screen share is mostly an SDK feature plus a hint to the backend, not a new pipeline.

## 2. Design

### 2.1 SDK (`packages/client/src/session.ts`)
- `session.shareScreen()` → `getDisplayMedia({ video: { frameRate: 2, width: { max: 1280 } }, audio: false })`,
  `track.contentHint = "detail"` (text stays sharp, frame rate drops first).
- **No renegotiation:** swap the source on the existing video sender with `sender.replaceTrack(screenTrack)`.
  The sender exists whenever camera or avatar is on. If neither is on, the offer always includes one
  `sendonly` video transceiver with no track when the flow has vision enabled, so sharing later still needs no
  new offer.
- `session.stopScreen()` and the browser's own "Stop sharing" bar (`track.onended`) both put back what was
  there before (camera, blank track, or nothing).
- Data channel: `{type:"video_source", source:"screen"|"camera"|"none"}` on every change.
- Events: `screenShare: [{ active: boolean }]`. Error `screen-denied` when the visitor cancels the picker.
- Feature detect: `navigator.mediaDevices.getDisplayMedia` is missing on iOS and most Android browsers →
  `canShareScreen` is false and the UI hides the button.

### 2.2 Island / widget
- A "Share screen" control, shown only when the flow has vision on and `canShareScreen`.
- The agent can ask for it with a web action (`request_screen`) that shows a one-tap prompt; the browser
  requires a user click for `getDisplayMedia`, so she can never start it herself.
- While sharing: a clear "Sharing your screen · Stop" pill on the island.

### 2.3 Voicebot / vision
- `_handle_video_source` in `session_.py` (same pattern as visibility / stop) stores the source on the session.
- Vision picks the prompt template by source: `screen` → reads text, UI, errors, "what is on the screen";
  `camera` → today's template. Flow config: `vision.screen-template`.
- Screen frames: send on change only (`variable:<thr>` mode already exists in streaming vision) and cap at
  1–2 fps; text frames are big, so resize to ≤1280 wide before JPEG.
- **Idle:** a shared screen with no speech still goes soft idle at 180 s (vision pauses with it); a frame change
  is not activity (otherwise a video playing on screen keeps the GPU/LLM busy forever).
- **Recording:** screen frames are not recorded by default (privacy); flow option `record-screen`.

### 2.4 Web-nav interplay
- On the client's own site web-nav already has the page as a DOM snapshot, which is cheaper and exact; screen
  share is for what web-nav can't see: other tabs, other apps, PDFs, canvas/video content.
- If the shared surface is the same tab (`displaySurface: "browser"` and same tab), the agent still prefers the
  snapshot and uses frames only as a second look.

## 3. Where it can break
| Risk | Handling |
|---|---|
| Visitor shares a screen with passwords / private data | Picker is the browser's; pill always visible; not recorded by default; `vision.screen` off per flow |
| Huge screens (4K) → bandwidth, slow vision | 1280 max width, 2 fps, send-on-change |
| Mobile has no screen share | Feature detect, button hidden, agent told `canShareScreen:false` |
| Camera + screen at once | One video sender: screen replaces camera while sharing (v1). Two tracks = later |
| Old voicebot ignores `video_source` | Frames still reach vision with the camera prompt — works, just less tuned |
| Visitor stops from the browser bar | `onended` restores previous track and sends `video_source` |

## 4. Tests
- SDK (vitest, fakes): `shareScreen` replaces the track without a new offer; `onended` restores; denied picker →
  `screen-denied`; `video_source` messages; no button when unsupported.
- Voicebot: `_handle_video_source` lifted like the Stop tests; template switch; idle not woken by frame changes.
- Server check: add a step to `idle_server_check.sh`-style script; live: share a tab with an error message and
  ask "what does it say".

## 5. Order
1. SDK `shareScreen` / `stopScreen` / `video_source` + tests.
2. Voicebot `video_source` + screen template.
3. Island control and `request_screen` web action.
4. Ships with the next single SDK release.
