# Call transfer and IVR plan

Status: Design 1 (menu first) built 2026-12-01 in vx-backend-monorepo, uncommitted, harness 36/36 (8 new `ivr` scenarios); server check `callbot/harness/ivr_server_test.sh`. Design 2 (live handoff) built the same day: LLM `transfer: true` or caller key `0` -> Transfer API (aleg) then stream close; `/plivo/transfer/{call_uuid}` rings `ivr.human_number`; no answer -> `unavailable` line + hangup; `ivr.menu: false` keeps the handoff without the menu. Harness 39/39 (3 `transfer` scenarios). Not added: `<Wait>` after `<Stream>` (we transfer before closing, as Plivo documents), warm transfer.
Built as: flow runtime key `ivr` (see `callbot/connection/ivr_.py` docstring), `services` FLOW_KEYS gains `ivr`, routes `POST /plivo/ivr/{call_uuid}` and `/plivo/ivr/{call_uuid}/after`, menu skipped when a resume note exists, AI session built only on the AI path, staff leg not recorded.
Was: planned, not started (2026-11-30). Needs a backend update (callbot; Design 2 also voicebot/agent output). Never commit in vx-backend-monorepo; hand over uncommitted files plus a test script.

## Goal

1. **Menu first:** a caller hears "press 1 for staff, 2 for the AI assistant". 1 rings a human number, 2 goes to the AI. No key: the AI.
2. **Live handoff:** during an AI call, the caller asks for a person (or presses 0, or the AI decides) and the call moves to a human number.

## How the callbot works today

- `POST /plivo/answer/inbound` (`callbot/src/callbot/routers/plivo_/answer_/server.py`) builds the AI session first (`connection_manager.initialize_inbound_connection`), then returns the flow's XML from the database (`database/.../flow_.py`, field `xml`).
- That XML is `<Record>` + `<Stream bidirectional="true" keepCallAlive="true">wss://…/plivo/ws/…</Stream>`.
- `_modify_xml` (`dcs/src/dcs/voice_/call_/metadata_.py`) only appends `/{call_uuid}/{from}/{to}/{direction}` to the Record `action`/`callbackUrl` and the Stream URL / `statusCallbackUrl`.
- The AI ends a call with `hangup: true`; once the closing line has played, `callbot/session/services_.py:121` calls `plivo_client.calls.hangup`.
- Sessions live in memory in one process (`ConnectionManager.active_connections`), swept after `backstop-removal` (300 s) if never running.
- No `<GetInput>`, `<Dial>` or Transfer API is used anywhere yet.

## What Plivo gives us (from the docs)

- **Key press:** `<GetInput action="…" inputType="dtmf" numDigits="1" executionTimeout="…" retries="…">` with nested `<Speak>`/`<Play>`. The pressed key is POSTed to `action` as `Digits` (GetInput also sends `InputType`). No input after retries → execution continues to the next element. Plivo recommends GetInput over GetDigits for new apps. Whether a key press interrupts the prompt is not stated: test it.
- **Ring a human:** `<Dial callerId="…" action="…" timeout="…"><Number>+91…</Number></Dial>`. Either side hanging up ends the bridge; `action` receives `DialStatus` (completed, busy, failed, cancel, timeout, no-answer), `DialHangupCause`, `DialBLegUUID`. A call ends when its XML runs out unless more elements follow.
- **`<Redirect method="POST">url</Redirect>`:** fetch and run new XML.
- **Transfer API:** `POST /v1/Account/{auth_id}/Call/{call_uuid}/` with `legs=aleg`, `aleg_url`, `aleg_method`. Points a live call at new XML.
- **Streams and transfer (important):** with `keepCallAlive="true"`, Plivo does not run the transfer XML until our websocket closes. Order: **call the Transfer API first, then close the socket** (or `DELETE …/Call/{call_uuid}/Stream/`). Stopping the stream first can end the call instead. Plivo suggests `<Wait length="30"/>` after `<Stream>` so an early socket close does not drop the call. With `keepCallAlive="false"` the call ends when the stream stops.
- **DTMF during a stream:** arrives as a `dtmf` event on our websocket. There is no "stop" event we can send; closing the socket is the documented way.
- **Warm transfer** (AI briefs the human first) needs `<MultiPartyCall>` (AI joins with role `ai-agent`, human with role `agent`). Out of scope for now.

## Design 1: menu first (build first)

```
Caller rings → /plivo/answer/inbound returns:
  <Response>
    <GetInput action="https://{IP}/plivo/ivr/{call_uuid}/{from}/{to}/inbound" inputType="dtmf"
              numDigits="1" executionTimeout="8" retries="1">
      <Speak>…prompt…</Speak>   (or <Play>{recorded clip}</Play>)
    </GetInput>
    <Redirect>https://{IP}/plivo/ivr/{call_uuid}/{from}/{to}/inbound?Digits={default}</Redirect>
  </Response>

/plivo/ivr/…:
  "1" → <Dial callerId="{our number}" timeout="25" action="https://{IP}/plivo/ivr/after/…">
          <Number>{human}</Number></Dial>
  "2" → build the AI session now, return today's XML (<Record> + <Stream>) via _modify_xml
  other → replay the menu once, then the default

/plivo/ivr/after/…:
  DialStatus completed → <Hangup/>
  busy / no-answer / failed → sorry line, then optionally the AI (same as "2")
```

Backend work:
1. Flow config: an `ivr` block, e.g. `{ "prompt": "...", "audio_url": null, "human_number": "+91…", "default": "2", "fallback_to_ai": true }`. Off when absent (no change for existing flows).
2. Answer route: when the flow has `ivr`, return the menu XML and **do not** build the AI session yet (avoids a TTS warm-up on calls that go to a person). Keep the session build for the "2" path.
3. New router `routers/plivo_/ivr/` with the two routes above.
4. `_modify_xml`: also rewrite `GetInput` `action` (or build the menu XML in code instead of storing it).
5. Recording: decide whether the human leg is recorded too (put `<Record>` before `<Dial>` if yes).
6. No voicebot change.

## Design 2: AI hands a live call to a person

1. The LLM return type gains `transfer: bool` (like `hangup`). Its closing line ("main aapko staff se connect kar rahi hoon") plays first, gated on the same played-stream checkpoint as hangup.
2. After it plays: callbot calls the Transfer API (`legs=aleg`, `aleg_url=https://{IP}/plivo/transfer/{call_uuid}/…`), then closes the websocket.
3. `/plivo/transfer/…` returns `<Dial callerId="…"><Number>{human}</Number></Dial>` (+ sorry line on failure).
4. Flow XML gets `<Wait length="30"/>` after `<Stream>`.
5. DTMF: handle the websocket `dtmf` event; "0" triggers the same transfer.
6. Session cleanup: mark the session ended for the AI side (transcript saved) even though the call continues.

## Open questions

- One human number per flow, or a list tried in order? Office hours (human only during hours, AI otherwise)?
- Menu prompt as TTS `<Speak>` or a recorded clip in Priya's voice?
- Record the human leg?
- Caller ID shown to the human: the caller's number or ours?

## Tests

- Harness (`callbot/harness/`): menu XML on answer; Digits 1 → Dial XML; 2 → Stream XML; no input → default; Dial busy → fallback.
- Live: call the number, press 1 (rings the test phone), press 2 (AI answers), no key (AI). Design 2: ask for staff mid-call; check the Dial runs and the recording continues.

## Sources

- Calls API, Transfer a Call: https://www.plivo.com/docs/voice/api/calls/#transfer-a-call
- Input collection (GetInput/GetDigits): https://www.plivo.com/docs/voice/xml/input/
- Call routing (Dial, Redirect, Hangup, Wait): https://www.plivo.com/docs/voice/xml/dial/
- Stream XML: https://plivo.com/docs/voice-agents/audio-streaming/xml/stream
- Audio streaming guide: https://plivo.com/docs/voice-agents/audio-streaming/concepts/audio-streaming-guide
- Streaming protocol reference: https://plivo.com/docs/voice-agents/audio-streaming/concepts/audio-streaming-reference
- IVR before an AI agent: https://plivo.com/docs/voice-agents/audio-streaming/xml/call-control
- Transfer to a human agent: https://plivo.com/docs/voice/use-cases/transfer-to-human-agent
- DID forward (stream + transfer order): https://plivo.com/docs/voice/use-cases/transfer-to-human-agent/did-forward
- Multiparty call (warm transfer): https://plivo.com/docs/voice/use-cases/transfer-to-human-agent/multiparty-call
- Audio Streams API: https://www.plivo.com/docs/voice/api/audio-streams/
