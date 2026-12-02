# Transparent avatar plan

Status: planned, not started (2026-11-29). Needs a backend update (lipsync) and an SDK publish.

## Goal

A face uploaded as a video with a transparent background shows on the page with a real transparent background,
not black, while lipsync keeps working.

## Why it is black today

1. `lipsync/src/lipsync/client/reader_.py:139` decodes every frame as `rgb24`, so the alpha is dropped. What
   was transparent shows whatever colour the file stores under it (usually black).
2. WebRTC video (VP8 / H.264) has no alpha channel. Browsers cannot receive VP9-alpha over WebRTC.

## The approach: packed alpha

Each frame carries its mask as extra pixels. The server sends one taller ordinary frame:

```
+------------------+
|   colour (W x H) |
+------------------+  <- 8 px padding (black), stops the codec bleeding colour into the mask
| mask (W/2 x H/2) |  grey: white = solid, black = see-through; right half of the strip unused
+------------------+
```

The total height is about 1.5 × H + 8. The SDK draws the video on a WebGL canvas and uses the strip as the
alpha. Faces without alpha skip all of this.

## Backend (vx-backend-monorepo, never committed by us; handed over with a test script)

1. **Face upload** (`database/routers/faces_/server.py`)
   - Accept clips that carry alpha: `.webm` (VP9 alpha), `.mov` (ProRes 4444), or a zip of PNG frames
     (converted to webm).
   - Store a flag on the face doc: `alpha: true`.
   - Run face detection on the colour, composited over grey, as it is today.
2. **Reader** (`lipsync/client/reader_.py`)
   - When the handle has `alpha`, decode with `to_ndarray(format='rgba')`. Keep the colour for the pipeline
     (unchanged) and the alpha as a separate `uint8` array per frame.
   - The ring buffer holds both.
   - `base_frame(idx)` returns the colour as before; a new `alpha_frame(idx)` returns the mask.
   - Resizing (`_resize`) is applied to both.
3. **Engine** (`lipsync/client/base_.py`)
   - The mouth paste stays as it is. It only touches the face box, which is solid, so the clip's mask is still
     right.
   - At send (`_put_video`, around line 1131): if the face has alpha, build the packed frame (colour on top,
     padding, half-size mask below) before `VideoFrame.from_ndarray`.
   - Keep the width and height even (encoder requirement).
4. **Greeting clip cache** (`client/clip_.py`): cached greeting frames must be stored packed too (or with
   their alpha). Bump `CLIP_VERSION` so old caches are not reused.
5. **Session tells the client**: add `video: { packedAlpha: true, maskScale: 0.5, pad: 8 }` to the offer
   answer / session info. The SDK must never guess this from the frame size.
6. **Cost check**: about 1.5× pixels to encode and send. Measure encode time per frame at 25 fps on the GPU
   box before enabling (`tests/bench_gpu.py`).

## SDK (voice-bot-sdk, packages/client; then publish and bump voxioagent in the website)

1. **New `alpha-video.ts`**: given the incoming `MediaStream` and the packing info, it:
   - keeps a hidden `<video>`;
   - draws to a `<canvas>` with WebGL each `requestVideoFrameCallback` (fallback: `requestAnimationFrame`);
   - shader:
     ```glsl
     vec3 c = texture2D(v, vec2(uv.x, uv.y * colH)).rgb;
     float a = texture2D(v, vec2(uv.x * 0.5, maskY + uv.y * maskH)).r;
     a = smoothstep(0.08, 0.92, a);           // sharpen edges softened by compression
     gl_FragColor = vec4(c * a, a);           // premultiplied
     ```
   - The canvas uses `premultipliedAlpha: true` and the CSS background is transparent.
2. **Where it is used**: wherever the face video is shown today (`web-actions/island.ts:1319` and the avatar
   view in `session.ts`). Use the canvas when `packedAlpha`, the plain `<video>` otherwise.
3. **Fallbacks**:
   - No WebGL: show the plain video cropped to the colour part (`object-fit` plus a clip), on a black
     background.
   - WebGL context lost: rebuild once, then fall back.
4. **Idle loop** (`idle-loop.ts`): if the client plays an idle clip itself, that clip must use the same
   packed format, or a native VP9-alpha `<video>` file (browsers play alpha in files, just not over WebRTC).
5. **Sizing**: the canvas keeps the colour part's aspect ratio (H, not 1.5 × H).

## Dashboard (website)

- The face upload accepts the alpha formats and shows a checkerboard preview so the transparency is visible.
- The web-nav lab can use a transparent face, floating over the page without the round crop.

## Tests

1. Unit test (backend): pack, then unpack in numpy; the mask round-trips within ±2 after an H.264
   encode/decode at the session bitrate.
2. Bench: encode ms per frame, packed vs plain, at 720p.
3. Headless SDK test: a fake stream with a known packed frame; read canvas pixels and check that the corners
   are transparent and the face is solid.
4. By eye: hair edges over a white page and a dark page; no green or black halo.

## Order

1. Backend reader, packing and session flag, behind the face's `alpha` flag (no change for current faces).
2. SDK renderer plus fallback; publish.
3. Dashboard upload and preview.
4. Greeting cache and idle loop.

## Open questions

- Which upload format do we ask customers for first: webm VP9-alpha or a PNG sequence?
- Mask at half size: check that hair still looks right; use full size if not (frame becomes 2 × H).
