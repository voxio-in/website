# Handover: SFBC (Saitama) Japanese simulated patients

For the next Claude session. Read this first, then `docs/SFBC_BACKEND_TRACE.md` (the code-level trace with file:line references).
Written 2026-11-18. Nothing in the backend has been changed yet: everything below is diagnosis.

---

## 0. The user and how to work with them

- **Ayush Singhal**, CTO / Founder of Voxio Agents (product of **CaseIndex**), Jaipur. JECRC University B.Tech 2021–25. Team: Chirag (co-founder), Keshav, Nikhilesh.
- **Nobody on the team speaks Japanese.** Japanese quality is judged only by SFBC's testing.
- Answers: concise, neutral, factual; name problems and assumptions plainly. Prompt-only fixes preferred where they work. **Propose before changing**; don't add design changes without asking. When asked for sample conversations, give plain back-and-forth scripts only.
- **Cost discipline:** every voice/chat test spends OpenRouter credits. Run **one or two** tests, never a whole suite, unless asked. (I was stopped for starting five at once.)
- **No guessing:** measure, read the code, read the logs. Say "needs a log" when something isn't proven.
- Fix root causes (second/third-level), not surface symptoms one at a time — the user dislikes back-and-forth patching.
- Logs: never trim or hide logs in dev.
- The user runs servers and pastes logs; ask for exact `grep` commands with session ids and UTC times.

## 1. Who SFBC is, and what's at stake

- **SFBC = Saitama City Foundation for Business Creation**, a public foundation set up by Saitama City (sozo-saitama.or.jp). Medical-device / healthcare / robotics / AI cluster support, overseas business matching.
- Contact: **Sasaki Tetsuya ("Taka")**, Executive Director. Warm contact via Kaggle.
- Strategic advice from Sasaki: a foreign company can't enter Japan without a local distributor/partner (language).
- **The gate:** SFBC will introduce Saitama hospitals, medical schools, companies and distributors **only after the reported issues are fixed**. The play is introductions, not selling to SFBC. In outreach SFBC is described as **"being piloted with"** (not a client).
- Also pending from the Sept meeting: docs + demo of the website-navigation voice assistant (for elderly / accessibility users).

## 2. Timeline

1. **Aug 2026** outreach: Singapore public-sector work as credentials (SIT virtual patient simulator, MSF de-escalation avatars, Yellow Ribbon Singapore (Singapore Prison Service) service simulator), framed as market learning.
2. **2 Sept 2026 meeting** (SFBC: Sasaki, a medical PM, a general company-support director; us: Ayush, Chirag, Keshav, Nikhilesh). Pitched the 3D metahuman patient simulator (32–33 scenarios, EN/JA/NL/FR/IT, male/female voices, environments, avatar movements), the pedagogy (interview → score + feedback → avatar becomes a clinical-reasoning coach), references (SIT pilot 100–150 students, MSF, AIC), deployment options (SaaS / licence / on-prem), pricing left open. Japanese shown as typed text only. Agreed: we send deck, one-pagers, a Japanese-capable demo; SFBC tests with Japanese medical schools / distributors and reports back.
3. **Sept: report 0** ("Trial Feedback & Reproduction Notes", EN+JP).
4. **Oct–Nov:** two Japanese cases built and iterated against interim reports 1–4: **Aya Suzuki** and **Koga**. (The DB also has 6 more Japanese cases created 13–14 Oct: 関根ハル, グエン・ヴァン・ミン, 加藤正男, 佐藤節子, 比嘉トミ, シタ・タマン, 村上剛.)

## 3. The two cases

### Aya Suzuki (鈴木 彩), standard Tokyo Japanese, beginner
- 32F systems engineer, Koto Ward Tokyo. Husband 34, son 1y2m. Back from parental leave 2 months; works from home 4 days/week **at the dining table on a laptop, no external screen, table height not adjustable** (SFBC asked us to confirm this "dining table setting" is now fixed — it has been stable since 6 Nov).
- Neck/shoulder stiffness 3 months; band-like evening headache 2 months (4/10), worse after PC work, better after a bath; Loxonin 2–3×/week. All headache red flags negative; **photophobia explicitly denied** ("まぶしいのは特にないです").
- Hidden: broken sleep (son), one month of low mood / anhedonia / tearfulness (postpartum depression to detect with the two questions), no self-harm (clear denial if asked), feels she's failing as mother and worker.
- Frames: `main`, `neck_pain`, `head_pain`.

### Koga (古賀 由美子), Hakata dialect — the case CHANGED
- Originally a man with exertional angina presenting as a shoulder problem.
- **Now (v2, what SFBC tested in report 4): 54-year-old woman, care worker (介護福祉士) at a nursing home in Fukuoka East Ward.** Left shoulder–back heaviness 2 months; **atypical female angina**: chest pressure on exertion (bike up slopes, transferring residents), breathlessness, jaw / back-teeth heaviness, an episode 2 weeks ago of nausea + cold sweat on a night shift. Hypertension with poor adherence, borderline glucose, smoker, mother treated (catheter) at 65. Disclosed in separate "chunks" (A–E), one per trigger. Mother's diagnosis only in lay words.
- Frames: `main`, `shoulder_pain`, `chest_pain`.

### Workflow (both, v2 JSONs as the user pasted)
`greeting1` ("失礼します。よろしくお願いします。", no surname) → `input1` → `llm` patient (google/gemini-3-flash-preview, openrouter, `emotion: false`, eleven_v3 TTS) → `response1` + `judge_if_diagnosis_is_ended` → `feedback` (gemini-3-flash-preview; rubric + score) → `feedbacko` + `greeting2` → `input2` → `reasoning_first` (gets transcript, evaluation, rubric) → `input3` → `reasoning` (google/gemini-3.6-flash; gets only `user_input`) → `end_reasoning` → `session_end`. Interruption on `response1`/`response2` is `full` with a Japanese `ignore-words` list; greetings are `no`.

## 4. SFBC's reports and what we did

| Report | Main points | Our response |
|---|---|---|
| **0 (Sept)** | invented history, English fallback line leaked, leading-question compliance, "no" to everything, patient judged the cardiac cause "unrelated", gesture words in speech, flat emotion, echoing, turn-taking | split into fixed case facts + runtime behaviour prompt; unknown → "I don't know"; never confirm unlisted symptoms; emotion triggers; gestures out of dialogue |
| **1 (Oct, Aya)** | undefined details improvised and overwritten, clinician-style questions/advice, pointing not tied to gesture, too many emotion tags, visit reason varying | defined all details, advice ban, tag limits, pointing → frame |
| **2 (2 Nov)** | **evaluator scored 0.18, all "No"** although items were covered; NSAIDs understood; no reaction to rudeness; "it's practice" breaks frame; robotic small talk; Koga: 湿布→チップ STT, over-disclosure at opening, dialect drift, "〇〇 Clinic" placeholder, duplicate replies, duplicated student line | jargon list + one product; rudeness reaction; frame kept; small talk; Koga chunked disclosure, Hakata table, placeholder ban, infer-and-confirm |
| **3 (early Nov)** | Koga fixes landed (evaluation matched transcript, speaker labels present); **Aya looked like the old flow** (no speaker labels, "no student speech", NSAIDs, tags every reply); photophobia answered positive; **no reply in the reasoning review** (both); mother's diagnosis named 狭心症; physiotherapy-framed rubric | v2 rebuilds: reasoning exits, role-neutral evaluation, photophobia denied, lay family history, etc. |
| **4 (latest)** | **best so far**: behaviour fixes work in voice for both cases; Aya "very effective for teaching". Three main problems: **(1) false interruptions** (breath / short うん / mic noise stops playback, transcript empty, patient silent); **(2) extra patient reply with no student turn** (4 sessions, after a short silence); **(3) student turn ends too early and fragments logged twice** (「顎。」+「や歯が…」, 「吐き。」+「気や…」); plus **evaluator doesn't see the opening turns** (greeting, name check, purpose/consent scored "none"), rubric strictness (Aya items 8, 11 all-or-nothing; item 12 missed although asked; shoulder-case wording in 7/10/11), Koga item 8 vs 20 design question, Aya repeating mood disclosure, invented "hit with a bat" line, "please continue" releasing hidden items | traced in the backend (sections 6–7). No fixes yet. |

### My review of the v2 JSONs (before report 4)
- **Rubrics don't match what the brief claimed v2 had:** Koga file has 23 items (item 8 = generic fever/weight loss/trauma/cancer, no "partly" rules; danger signs not scored); Aya has 22 (item 18 combined, self-harm not scored, no N/A; item 7 "numbness, weakness, swelling" carried over from the shoulder case; items 10/11 mention patches/injections/caregiving). The DB confirms all deployed flows still have 22 / 23 items.
- `end_reasoning` not declared in `variables`; `reasoning` gets only `user_input` (works via shared history, see trace §9); two model names (gemini-3-flash-preview vs gemini-3.6-flash); `emotion: false` with tag rules in the prompt; patient may return empty speak.
- Koga prompt contradictions: tag count 3 vs 3–4; tags on mother's story allowed vs forbidden; "never repeat a misheard word" vs the example 「チップって、湿布のことですか?」; reviewer example 「吐き気も光のまぶしさもないので、片頭痛は考えにくい」 copied into Koga (wrong: Koga has nausea); 初回評価 / 「リハビリを始める前に」 physiotherapy framing; 冠危険因子 listed twice.
- Aya: deflection line 「…肩のことくらいです」 copied from Koga (should be neck/headache); still framed as 初回評価.

### Prompt/rubric fixes proposed (not applied; user asked trace-only)
"Please continue" = finish the last point briefly, never release a hidden item; evaluator attribution (consecutive assistant turns are the patient's own; credit an item the student asked even if the patient raised it first; a reply to "did I say something wrong?" isn't a response to low mood); rubric: define "partly"/"yes" for Aya 8 and 11, example phrasings for 12, headache features for 7, remove shoulder wording from 7/10/11, Koga item 8 → cardiac danger signs (rest pain, >20 min, syncope, the 2-weeks-ago episode); Aya: don't re-disclose mood as milder; keep the ハチマキ image.

## 5. Live configuration (read from the website DB, read-only)

- **All Japanese flows:** `process-type: speech-native`, **`pre-fire: on`, `pre-fire-config {current: 100, min: 50, max: 5000}` (ms)**, `dominance` not set (off), inactivity on with **`"Are you still there?"` (English)**, `time-period: 1000`, max 3. No `min-interruption-delay` on any node.
- **Each case exists three times**, each on a different STT:

| Flow id (end) | Case | STT | Diarization | Key terms |
|---|---|---|---|---|
| …335b46 | Aya | Deepgram nova-3 | no | — |
| …564c35 | Aya | Soniox stt-rt-v4 | yes | — |
| …adc05e | Aya | Soniox stt-rt-v4 | no | — |
| …b47b36 | Koga | Deepgram nova-3 | no | — |
| …de772a | Koga | Soniox stt-rt-v4 | yes | `["湿布 / シップ"]` (one string — wrong format) |
| …c6709e | Koga | Soniox stt-rt-v4 | no | — |

- **Which flow key SFBC uses for each case is still unconfirmed** (report 3's speaker labels suggest Koga …de772a). This alone can explain "fix landed on Koga, not on Aya".
- Patient TTS on the flow tested: ElevenLabs `eleven_v3`, voice `wcs09USXSN5Bl7FXohVZ`, 24 kHz.
- **Servers:** SFBC uses the **GPU server** (`ip-172-31-77-150`, avatar/lipsync; SDK `environment: 'gpu'`). The standard/Mumbai server is `ip-172-31-39-229` (`voice.voxio.in`). Both run pm2 `voicebot`, `agent`, `database`, etc.

## 6. Backend trace — conclusions (details + file:line in `docs/SFBC_BACKEND_TRACE.md`)

| # | Issue | Cause | Status |
|---|---|---|---|
| 1 | False interruptions | speech-native barge-in fires on **150 ms of any sound, no words checked** (`tasks/src/tasks/speech_native/tasks_.py:376-405`); `ignore-words` / `min-interruption-characs` only work in **stt-native** mode (`vad_/task_.py`), and split on spaces (Japanese has none) | confirmed in code; seen live in SFBC's session (12 triggers in 2 s, `TTS-CUT` 900 ms in) |
| 2 | Silent after a cut / on "<speaker_1>" | empty transcript → `_fire` returns, nothing sent, cut sentence never resumed; label-only transcript is sent and the prompt answers `speak: ""` | confirmed; seen in sim |
| 3 | History says she said what she didn't | full reply appended (`agent/.../nodes/llm_/llm_.py:82-101`); the voicebot's cut never tells the agent | confirmed |
| 4 | Turn ends too early, fragments | turn fires at pre-fire threshold (100 ms); **threshold goes DOWN whenever her reply starts playing**, counted as success even if the student is still talking (`tasks_.py:430-432`, `voicebot/.../session/pipeline_.py:56-77`), floor 50 ms | confirmed; live 115→84 ms and 100→70 ms |
| 5 | Evaluator misses the opening | **generation guard**: a turn superseded by a newer one doesn't write its state, incl. `diagnosis_conversation_history` (`agent/.../server.py:343-418`, `[GEN-GUARD]`); voicebot keeps its own transcript, which is what SFBC sees | mechanism confirmed; exact turn needs a log (run `opening-split`) |
| 6 | Extra reply with no student turn | not the idle prompt (spoken directly, `inactivity_monitor/task_.py`), not dominance (off); candidates: pre-fire on a noise/label fragment, delayed transcript (12) | narrowed |
| 7 | 湿布→チップ etc. | STT boosting already supported (`stt/.../soniox_.py:101-113` keyterm/context-text); config is wrong/missing | config |
| 8 | Duplicated student line | candidates: `transcription1` out node + app transcript; fragment + re-fire | needs a log |
| 9 | Workflow | `reasoning` sees first-turn inputs via shared history; `end_reasoning` undeclared | noted |
| 10 | Student speech thrown away during "no interruption" lines | `[NO-INTERRUPT] … flagging the utterance for discard` during `greeting2` / evaluation output; a student answering the summary question early is never heard → "no reply in review" | seen live |
| 11 | **STT dies for the rest of the call** | voicebot never sends Soniox keep-alives (Deepgram client does); Soniox closes after ~20 s without audio; retry count resets only after 30 s up, drops every ~22 s exhaust 3 retries → "STT stopped for this session" | seen in sim (digitally silent mic); real triggers: muted mic, silent input, network gap |
| 12 | Question sits unsent ~30 s | while a pre-fire is open the loop skips firing; the timeout release clears `user_speaking` / silence timer but leaves the words in the buffer; they fire only after the next speech → she answers an old question, new line lost | seen in sim |

**How it connects:** the 100 ms adaptive pre-fire (4) and the word-free 150 ms barge-in (1) drive most of report 4; they cause 2, 3, 5 and 12. Prompts can't reach any of it. Separately: deployment hygiene (three flows per case, old rubrics), STT keep-alive (11), NO-INTERRUPT discards (10).

## 7. Simulated voice tests

**Harness:** `scripts/sim-patient/sim-run.mts` (website repo).
- Loads the local SDK (`D:/vx/voice-bot-sdk/packages/voxioagent/dist/client.esm.js`) into a blank page (`https://sim.voxio.test`, routed by Playwright), fake mic controlled by the script, **Deepgram TTS Japanese voice `aura-2-ama-ja`** for the student, a room-noise floor (~−50 dBFS) unless `--silent`, recording of both voices (`.webm`), timestamped SDK event log (`.jsonl`).
- Default server: **GPU** (what SFBC uses); `--standard` for voice.voxio.in. Flow: Koga with speaker separation from the DB (`--flow <key>` / `--case aya`), key never printed. Deepgram key from `vx-backend-monorepo/voicebot/.env`.
- Run: `node --experimental-strip-types scripts/sim-patient/sim-run.mts <scenario>` from `D:\vx\website\web`. Output in `scripts/sim-patient/runs/<time>/`.
- Scenarios: `opening-split`, `mid-sentence-pause`, `backchannel-while-speaking`, `noise-while-speaking`, `silent-input-30s`, `shippu`. **One real call each — run one at a time.**
- Note: Windows here blocks the backend's own Python (Application Control), so backend code can't be executed locally; read and trace instead.

**Runs so far:**

| Session | Server / time (UTC) | Result |
|---|---|---|
| `980b2e90` | standard, 2026-11-18 08:35 | first 3 student lines came back as `<speaker_1> は。`; later questions never transcribed → server log: Soniox dropped every ~22 s, "giving up after 3 reconnect attempts … no further speech will be transcribed" (point 11). Test mic sent pure digital silence. |
| (shippu re-run) | gpu, 08:49 | clean: 湿布 / シップ both recognised; Hakata answers; 「さっきも言った通り」 on repeat |
| `5ee0ea63` | gpu, 08:52 | `opening-split` started then killed (nothing saved) |
| `08660b1e` | gpu, 08:54–08:55 | greeting with 0.7/0.6 s pauses merged into one turn ✓; 「今日はどうされましたか。詳しく教えてください。」 → second sentence never sent (fired at 90 ms); うん → input `<speaker_1>` → empty reply, 8 s pre-fire timeout; work question asked during that window sat unsent 29 s, answered only after the next 「はい。」 (point 12); threshold 100→90→80→70 ms; **no TTS-CUT** (synthetic clean voice doesn't reproduce point 1) |

Real SFBC Aya session on the GPU server: `985c4052` (2026-11-18 06:07–06:16 UTC, 43 transcript entries) — pre-fire 115→84 ms, `TRIGGER-INTERRUPTION` ×12 in 2 s, `TTS-CUT` after 900 ms, `[NO-INTERRUPT]` discards at 06:15:26–28.

**Useful log command** (GPU server):
```
pm2 logs voicebot --lines 3000 --nostream | grep -n "<session>\|HH:M[x]:" | grep -v "Evaluating Interruption\|Elapsed audio\|Result : ALLOWED" | tail -150
```

## 8. What's next (agreed direction; nothing done yet)

Order proposed, to confirm with the user before any change:

1. **Confirm which flow key SFBC uses per case**; retire the duplicates; deploy the v2 rubrics to those flows.
2. **Turn-taking (backend, highest impact):**
   - Pre-fire: stop lowering the threshold when the student keeps talking over her reply; a sane floor for Japanese (e.g. ≥ 600–800 ms), or pre-fire off for these flows as a config-only stopgap.
   - Barge-in in speech-native: require real words (STT text after ignore-words, Japanese-aware matching without spaces) or a longer onset before cutting; or set `min-interruption-delay` per flow as a stopgap.
   - On a cut: resume or re-send the unspoken part; write only what was actually spoken to the history.
   - Don't send label-only / empty transcripts; never leave words stranded after a pre-fire timeout (point 12).
3. **History integrity (point 5):** a superseded turn must not lose the student's line and the reply that was heard; verify with `opening-split` and the stored `diagnosis_conversation_history`.
4. **STT keep-alive (point 11):** send Soniox keep-alives / silence; fix the retry reset.
5. **NO-INTERRUPT (point 10):** don't discard the student's words during `greeting2` / evaluation; keep them for the next turn.
6. **Config:** STT key terms one per entry (湿布, シップ, 貼り薬, 降圧薬, 羞明, NSAIDs, ロキソニン…); Japanese inactivity message (or off).
7. **Prompts/rubrics:** the fixes in section 4.
8. **Reply to SFBC:** thank them; give a timeline for the backend items; confirm the dining-table setting and the Koga item 8 / 20 design (recommend moving danger signs into 8); say evaluator fixes are in progress; the business gate now rests on the backend fixes. Then a test session ourselves before they retest.

Open decisions for the user: pre-fire off vs tuned for these flows; whether to resume cut speech or re-send; which duplicate flows to delete; Koga item 8/20 design; send the website-navigation docs/demo promised in Sept.

## 9. Files

- `docs/SFBC_BACKEND_TRACE.md` — full trace with code references and log excerpts (website repo).
- `scripts/sim-patient/sim-run.mts` + `scripts/sim-patient/runs/` — harness and results.
- v2 workflow JSONs: only in the user's chat (pasted); the DB agents are older (22/23-item rubrics).
- Backend repo: `D:\vx\vx-backend-monorepo` (tasks/, agent/, voicebot/, stt/, services/, dcs/). SDK: `D:\vx\voice-bot-sdk`.
