Lip sync moves the mouth so it fits the words. You can choose how it is made. The usual choice works well, so change this only if you have a reason.

## Settings

@set lipsync-model | Which lip sync | `wav2lip` or `musetalk` | `wav2lip` | Two ways to draw the mouth.

| Value | What it is like |
|---|---|
| `wav2lip` | Quick and steady. The usual choice |
| `musetalk` | Finer detail around the mouth |

Faces are made ready for one of the two. If you change this, [upload the face again](avatar-setup-faces#detector) with the matching detector.
@set lipsync-quality | Quality | `low` | `low` | How detailed the mouth is. Only `low` is available now. See [What is not ready](not-ready).
@set lipsync-voice-first | Don’t wait for the picture | `true` or `false` | `false` | Start the voice at once, and let the face join as soon as it is ready.
Turn it on if a quick answer matters more than the mouth matching the first word.
@set lipsync-client-ready | Wait for the visitor’s screen | `true` or `false` | `false` | Hold the greeting until the visitor’s browser shows the video, so nobody misses it.
@set lipsync-client-ready-timeout | But not longer than | seconds | `6` | After this, the agent greets them even if the video isn’t showing.

@set media-timeline | Keep voice and face together | `true` or `false` | `false` | Shows each picture with the exact sound it was made for, also after an interruption.
Turn it on if the mouth and the voice drift apart during long answers.

```js
runtime: { "lipsync-model": "wav2lip", "lipsync-client-ready": true }
```

## If the mouth doesn’t match

| What you see | What to do |
|---|---|
| The mouth is in the wrong place | Upload the face again with the matching detector |
| The mouth is late on a slow connection | Turn on `lipsync-voice-first`, or use a [voice button](voice-button) there |
| The face freezes between sentences | Use a short video clip instead of a photo |
