# The people in Home's house

Each has a workflow of their own on the Voxio account (gpu), with clips made for their room. /avatar never uses these.

| File | What it is |
|---|---|
| `person.mjs` | The workflow everyone shares |
| `<who>.mjs` | One person: clips and when they play, how the visitor is judged, how they act, their voice |
| `<who>.talks.mjs` | Practice talks, with the clip each line should play |
| `<who>.faces.json` | The clips' ids on the account |
| `try.mjs <who>` | Plays the practice talks in text on gpu. Changes nothing |
| `create.mjs <who> <folder>` | Uploads missing clips, then creates the workflow or updates it. The key goes into `.env` |

A new person also needs a line in `HOME` in `src/server/voice/avatarFlows.ts`.

## What makes it work

- `main` is the resting clip. Keep it about 4 s: a movement waits until it ends. Never send `main` as a movement; it plays a whole extra loop.
- The movement is sent before the words are written, so they react and then speak. Never the same movement twice in a row.
- `speech-native` with `pre-fire` and `turn-guard` on. With `stt-native`, "The letter says no. Those are the rules." became two turns and two answers. Without `turn-guard`, her answer waited until the visitor spoke again.
- Not usable on gpu when tried (2026-12-28): Soniox `stt-rt-v5` (heard nothing), `lipsync-quality: high` (refused with 422, though the code is in the backend repo).
- Test in a real browser with a voice, not only in text. The two faults above never show in text. Hang up at the end of every test talk, or it keeps a place on the server.
