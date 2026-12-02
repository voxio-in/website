# SFBC Japanese simulated patients: backend trace (2026-11-18)

Trace only, nothing changed. Each issue from SFBC report 4 traced to code and to the live flow config.
"Confirmed" = read in code and walked through by hand. "Needs a log" = the code allows it, one session log decides.

## The live config (read from the DB, read-only)

All Japanese simulated-patient flows (Aya, Koga, and the other 6 cases):

| Setting | Value | Why it matters |
|---|---|---|
| process type | `speech-native` | turn timing and barge-in are owned by the voice detector (VAD), not STT |
| pre-fire | on, `current 100 ms`, `min 50 ms`, `max 5000` | the student's turn is sent to the patient after only 100 ms of silence |
| dominance | not set (off) | rules dominance out as a cause of extra replies |
| inactivity message | `"Are you still there?"` (English), `time-period 1000`, max 3 | the English idle line SFBC saw |
| interruption metadata on the patient's reply node | only `ignore-words`; no `min-interruption-delay` | barge-in uses the 150 ms code default |

**Each case exists three times**, each on a different speech recogniser:

| Flow id (end) | Case | STT | Diarization | Key terms | Rubric items |
|---|---|---|---|---|---|
| …335b46 | Aya | Deepgram `nova-3` | no | none | 22 |
| …564c35 | Aya | Soniox `stt-rt-v4` | yes | none | 22 |
| …adc05e | Aya | Soniox `stt-rt-v4` | no | none | 22 |
| …b47b36 | Koga | Deepgram `nova-3` | no | none | 23 |
| …de772a | Koga | Soniox `stt-rt-v4` | yes | `["湿布 / シップ"]` | 23 |
| …c6709e | Koga | Soniox `stt-rt-v4` | no | none | 23 |

- Report 3 saw speaker labels on Koga and none on Aya: SFBC's Koga is probably …de772a, and their Aya one of the two without diarization. **Which key SFBC uses is still unconfirmed** — this alone explains why "a fix landed on Koga but not on Aya".
- All six agents still carry the old rubrics (22 / 23 items), matching what SFBC tested in report 4. The v2 rubrics (25 / 24) are not deployed.
- The only key term anywhere is one string `"湿布 / シップ"`. Soniox takes each list entry as one term, so this asks for the literal phrase "湿布 / シップ", not the two words. 羞明, NSAIDs, 貼り薬, 降圧薬 are not configured on any flow.

## 1. False interruptions — confirmed

`tasks/src/tasks/speech_native/tasks_.py:376-405`

1. While she plays, the VAD sees speech-like sound (breath, "うん", mic noise).
2. If it lasts 150 ms (`BARGE_IN_ONSET_MS`, line 27; flow sets no `min-interruption-delay`) and her reply is past the first 0.35 s (`ECHO_PROTECTION_WINDOW_S`, line 21), `im.trigger_interruption()` runs.
3. No words are checked. The voicebot then cuts audio: `voicebot/src/voicebot/actions/rtc_actions_.py:617-624` logs `[TTS-CUT]`.

`ignore-words` and `min-interruption-characs` exist (`services/.../interruption_manager/im_.py:73` `filter_text`, used in `tasks/src/tasks/vad_/task_.py:116-200`) **but only in `stt-native` mode**. These flows are `speech-native`, so the flows' はい / うん / ええ list is never consulted. Also `filter_text` splits on spaces, which Japanese doesn't have, so even in stt-native mode a word only matches when it arrives alone.

Seen live on 2026-11-16 (Apex): `[MIN-INTERRUPTION-DELAY] 151 ms … [TTS-CUT] barge-in after 3640 ms`, with no transcript after it.

## 2. She goes silent after a false cut — confirmed

`tasks_.py:168-178` `_fire`: the transcript is joined; if empty, `return` — nothing goes to the model, nothing is spoken, the interrupted sentence is not resumed or re-sent. If the transcript holds only a speaker label (Soniox diarization, `stt/.../soniox_.py:364-379`), it is sent, and the patient prompt answers a label-only input with `speak: ""` — silence again.

## 3. History keeps the full reply, not what was heard — confirmed

- Patient node type `llm` → `agent/.../nodes/llm_/llm_.py:82-101`: the user message is appended, then the full model reply (`str(llm_response)`) when it returns.
- Nothing from the voicebot's cut (point 1) reaches the agent. The model, the evaluator and the review all read sentences she never finished as said.

## 4. The student's turn ends too early; fragments — confirmed, and it gets worse during a session

`tasks_.py:441-459`: in speech-native mode the turn is fired when silence passes `pre_fire_config.current_threshold` (Soniox's own end-of-utterance is ignored; log: "Speech-native processing mode active. Ignoring cloud STT native utterance_end"). These flows start at **100 ms**. A normal pause inside a Japanese sentence is longer, so 「顎。」 is sent before 「や歯が…」 is said.

The threshold then moves **down**, not up:
- `tasks_.py:430-432`: once her reply starts playing, an open pre-fire is committed with `was_correct = True` — even when the student is still talking over her.
- `voicebot/src/voicebot/session/pipeline_.py:56-77` `adjust_pre_fire_threshold`: correct → threshold down (logged "Pre-fire successful. Threshold down : 90.00 ms"), floor `min = 50 ms`.
- Only a rollback (student resumes before her reply reaches the wire) moves it up. Most early fires are fast enough to start playing, so they count as successes.

Walked by hand: student says 「顎。」, pauses 120 ms → fired at 100 ms → reply starts → counted correct, threshold ~90 ms → student continues 「や歯が…」 → that is VAD speech over her reply → point 1 cuts her → 「や歯が…」 becomes its own turn. Result: two short student turns, a cut reply, and a lower threshold for the next turn.

## 5. The evaluator doesn't see the opening turns — mechanism confirmed in code, needs a log for the exact turn

`agent/src/agent/routers/agents/server.py:343-418`: every turn claims a generation number; when it finishes, **if a newer turn has started, its whole state is not written** (`[GEN-GUARD] turn N superseded by M , state not written`). The state includes `diagnosis_conversation_history`.

The opening is where turns overlap most: こんにちは + pause → fired at 100 ms (turn N) → the student continues with name and purpose → turn N+1 starts before N's stream has ended → N is dropped from the agent's history.

The voicebot keeps its own transcript (`tasks_.py:158-166` `_record_user_turn`), which is what SFBC reads in the app — so SFBC sees the greeting while the evaluator's input doesn't have it. Matches report 4 exactly (greeting, name check, purpose and consent scored "none").

Not the cause: `render_input` (`llm_.py:28-48`) only drops the history's 0th element (the patient's system prompt) for other nodes — intended. No history length cap; summariser is off.

Also `llm_streaming_.py:127-128` pops the user message when a streaming node is cancelled — but the patient runs on `llm`, not `llm-streaming` (`services/services.py:40`), so that path doesn't apply here.

## 6. Extra patient reply with no student turn — narrowed, needs a log

Ruled out:
- Idle prompt to the model: `tasks/src/tasks/inactivity_monitor/task_.py:62-100` speaks the inactivity message directly as an `out` action; it never reaches the model.
- Dominance: off in every flow.

Remaining candidates:
- A pre-fire on a noise or breath fragment (100 ms threshold, point 4) that is then committed and answered.
- The STT finalising a fragment after a false cut (point 1).

The voicebot log lines just before one extra reply (`Pre-fired`, `[TRIGGER-INTERRUPTION]`, `[TTS-CUT]`) will show which.

The English idle line: `time-period: 1000` is compared with seconds in the inactivity task, so the reminder should fire only after ~16 minutes of silence. If SFBC heard "Are you still there?" earlier than that, something else sets the period — worth checking in the same log.

## 7. STT keyword boosting — config, not code

`stt/src/stt/clients/streaming_/soniox_.py:101-113` already sends `keyterm` (list), `context-text` and `context-general` to Soniox. Needs: one list entry per term (`["湿布", "シップ", "貼り薬", "降圧薬", "羞明", "NSAIDs", "ロキソニン", …]`) on the STT config of the flow SFBC actually uses. Deepgram `nova-3` flows have none of it.

## 8. Duplicated student line in the log — needs a log

Not traced to one place. Candidates:
- The workflow's `transcription1` out node emits `user_input` as an output while the app may also show its own transcript (two displays of the same line).
- Point 4's fragment + re-fire producing the same words in two turns.

## 9. Workflow items (from the v2 review)

- `reasoning` gets only `user_input`; its later turns see the transcript, evaluation and rubric because `reasoning_first`'s user message stays in the shared `reasoning_conversation_history` and is resent each call (`llm_.py:71-85`). Holds as long as that first turn is not dropped by point 5.
- `end_reasoning` is not declared in `variables`; not checked whether the conditional node needs it declared.

## 10. Student speech thrown away during "no interruption" lines — seen live

GPU server log, real Aya session `985c4052` (2026-11-18 06:07–06:16 UTC):
`[NO-INTERRUPT] Interruption disabled (type : no) — dropping STT message … final … utterance_end … flagging the utterance for discard.`
Anything the student says while an `interruption_type: no` line plays is discarded, final transcript included. In these flows that is `greeting2` (「…まず、この患者さんを一文でまとめてみてください。」) and the evaluation output. A student who starts the summary before she finishes is never heard, so the review gets nothing — a likely cause of report 3's "no reply in the review".

Same session also shows points 1 and 4 live: `Pre-fired agent after 115 → 104 → 94 → 104 → 94 → 84 ms`, `[TRIGGER-INTERRUPTION]` ×12 in 2 s on one reply, `[TTS-CUT] barge-in after 900 ms`.

## 11. Speech recognition dies for the rest of the call — seen in the simulated test

Mumbai server, test session `980b2e90` (2026-11-18 08:35 UTC):
```
08:36:33 SONIOX_Streaming_STT : connection lost , reconnecting in 0.5s (attempt 1)
08:36:55 … reconnecting in 1.0s (attempt 2)
08:37:20 … reconnecting in 2.0s (attempt 3)
08:37:44 ERROR - SONIOX_Streaming_STT : giving up after 3 reconnect attempts
08:37:44 ERROR - STT stopped for this session : stt-disconnected , no further speech will be transcribed
```
- The voicebot never sends Soniox a keep-alive (`stt/src/stt/clients/streaming_/soniox_.py:216-252`; the Soniox SDK only keeps alive while paused, `soniox/realtime/async_stt.py:362`). The Deepgram client does (`deepgram_.py:219-239`).
- When no audio reaches Soniox for ~20 s it closes. `stream_with_reconnect` (`streaming_.py:55-94`) resets its retry count only after a connection stays up 30 s, so drops every ~22 s exhaust the 3 retries; then transcription stops for good.
- The same 22 s close appears after every session ends (audio stops) in both servers' logs; in SFBC's real 8-min session it did not happen during the call (a real mic always carries room noise).
- Real-use triggers: a muted microphone, an input that goes digitally silent, a network gap of 20 s+. Then she stops hearing the student for the rest of the call.
- Not yet confirmed: why audio stopped reaching the server during the test's silent gaps (the test mic sends exact digital silence).

## 12. A question sits unsent until the student speaks again — seen in the simulated test

GPU server, test session `08660b1e` (2026-11-18 08:54–08:55 UTC, Koga, ElevenLabs voice):
```
08:54:45 Pre-fired agent after 80 ms silence  → agent (115 chars)   ← input was only "<speaker_1>" (うん filtered)
08:54:49 (no [SPEAK]: her reply was empty, point 2)
08:54:53 Pre-fire response timeout — releasing turn.
08:55:17 Pre-fired agent after 80 ms silence  → agent (206 chars)   ← the work question asked at ~08:54:48
```
- While a pre-fire is open the speech loop skips firing (`tasks_.py:427-436`, `if vc.pre_fire_triggered: … continue`).
- The timeout release (`_commit_pre_fire`, `tasks_.py:252-283`) sets `user_speaking = False` and clears the silence timer, but the student's new words stay in `vc.transcription`.
- Nothing counts silence for them, so they are sent only when the next speech starts and ends — here 29 s later, when the student said 「はい。」. She then answers the old question; the 「はい。」 is lost.
- Explains replies that don't fit the moment and late or doubled student lines.

Same session, confirmed: the second sentence of 「今日はどうされましたか。詳しく教えてください。」 was never sent (fired at 90 ms after the first sentence, point 4); threshold 100 → 90 → 80 → 70 ms in 70 s.
Not reproduced by the simulation: the false cuts of point 1 (clean synthetic speech, no `[TTS-CUT]`); SFBC's real session shows them. Needs a real microphone.

## How these connect

The 100 ms pre-fire threshold (point 4) and the 150 ms word-free barge-in (point 1) cause most of report 4 between them: early fires split the student's sentences, the continuation cuts her off, the cut leaves her silent (point 2) and the history wrong (point 3), and overlapping turns at the opening get dropped from what the evaluator reads (point 5). The prompt fixes can't reach any of this.

Separately, deployment: three flows per case on three different recognisers, and none with the v2 rubrics.

## To confirm points 5, 6 and 8

One recent SFBC session id (from report 4), then:
- voicebot log for that session: `Pre-fired`, `Pre-fire successful`, `[ROLLBACK]`, `[TRIGGER-INTERRUPTION]`, `[TTS-CUT]`, `Inactivity detected`
- agent log: `[GEN-GUARD]`
- the session's stored `diagnosis_conversation_history`, checked for the first student turns
- which flow key SFBC uses for each case
