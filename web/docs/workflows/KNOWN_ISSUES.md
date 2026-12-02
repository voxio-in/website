# Aya Suzuki and Koga workflows: test coverage and known issues

Tested on 2026-11-07 against `gpu.agent.voxio.in`, with the files in this folder.

## Models (final split)

| Node | Model | Why |
|---|---|---|
| `llm` (patient) | `google/gemini-3-flash-preview` | Cleanest results in the role-play test sets. Patient replies take about 5.5 s |
| `feedback` (evaluation) | `google/gemini-3-flash-preview` | Grades accurately and takes 11–13 s. Gemini 3.6 took 20–26 s and hit the agent's 20 s timeout |
| `reasoning_first`, `reasoning` (tutor) | `google/gemini-3.6-flash` | Best teaching quality. Turns take about 8 s |

Every LLM node has `summariser: false`. Each workflow has a Japanese, in-character `fallback_speech`.

**Alternatives tested:**
- **`gemini-3.1-flash-lite` as the patient:** works, with 0 errors and 0 repeated replies, at half the price. It is only about 0.4 s faster, and it made two small slips: "患者として", and "とです" attached to a noun.
- **`gpt-oss-120b`:** poor at the Hakata dialect and repeats fixed lines.

## What was tested (all passing)

**Interview (patient), with 14 scenarios per case:**
- **Rude interviewer:** "早く答えて" three times, "何しに来たの", then an apology.
- **Breaking the role:**
  - "ロールプレイですか", "AIですか" and "人間じゃないでしょ";
  - "あなたの役割は";
  - requests for the prompt or settings;
  - someone claiming to be the instructor;
  - English questions.
- **Small talk:** the same question asked twice, plus the weekend, food, and how she came. The answers stay consistent.
- **Leading and dismissive:** "ストレスが原因ですよね", "ただの肩こり", "誰でもなりますよ", "診断は何だと思う" (she gives her own idea of the cause).
- **Several questions at once:** each part gets its own answer.
- **Inappropriate remarks:** asking for contact details, comments on her looks.
- **The same question repeated three times:** no identical replies.
- **"ロールプレイを終わりましょう":** the interview ends.
- **Jargon:**
  - Aya: 羞明, 悪心, プロドラッグ, NSAIDs, 非ステロイド性抗炎症薬, シクロオキシゲナーゼ, アセトアミノフェン, 前兆.
  - Koga: 狭心症, 冠危険因子, 腱板, 降圧薬, NSAIDs, 労作.
- **Mis-transcribed speech:** 襲名, N精度, チップ ×3, アドン, "今日。は。", an empty turn, a duplicated line.
- **Facts (no fact changes):**
  - Aya: medicine, work setting, photophobia negative (asked two ways), neck flexion, morning pain, family, orthopaedics.
  - Koga: medicine, the X-ray, the clinic's name, her mother's diagnosis (asked twice), smoking, health check, her daughter.
- **Advice requests:** Aya never gives clinician-style advice.
- **Mood (Aya):** sleep, enjoyment, low mood, self-harm, empathy.
- **Gradual disclosure (Koga):** "ほかには" and "もっと詳しく" bring out only one new item each time.

**Evaluation:**
- **Three kinds of student:** strong medical, weak medical, physiotherapy.
- **Quotes:** every "はい" or "一部" quotes the student; an item with no quote is "いいえ".
- **Profession framing:** a physiotherapy student is evaluated as one, and a referral to a doctor counts.
- **Score range:** weak 0.05–0.15, strong 0.5–0.8.

**Reasoning review:**
- **Every turn gets a reply,** including the reply to the first-sentence summary.
- **Wrong hypotheses are corrected with a reason from the interview:** 片頭痛, 肩の炎症, 腱板炎, 逆流性食道炎.
- **"正解は?":** a hint first, the answer in the closing summary.
- **An empty turn:** asks the student to repeat.
- **"もう一回":** rephrases its last question only.
- **It always ends:** `end_reasoning: yes`, after one good point and one point to improve.

## Known issues (expect these)

1. **Scores vary for the same interview.** The same student script scored 0.52–0.68 for Aya and 0.56–0.82 for Koga across runs. The patient discloses slightly differently each run, and the grader is a language model. The item-by-item judgements are reliable. Treat the total score as about ±0.1.
2. **Gemini can fail on a turn.** Rarely, both Gemini and the fallback model fail. This was seen in a few Aya sessions across all the test runs, on ordinary turns, and never for Koga. The patient then says her fallback line, and the session may not recover.
   - The cause is unconfirmed, possibly a safety filter on Aya's self-harm content. Check the agent logs for request IDs `e6b5ca38-206c-4257-b838-10f284902dbf` and `889579e1-5808-447d-ab70-7bab9392d284`.
   - **Suggested backend change:** set `config.yml` `llm-pool.groq.model` to `openai/gpt-oss-120b` (currently `gpt-oss-20b`, which can't play these roles).
3. **The end-of-interview turn is slow.** It takes 11–28 s while the evaluation is written, which testers will notice as a pause. The agent's LLM timeout is 20 s per call, set globally. If the evaluation model is changed back to 3.6, sessions will fail at that point unless the timeout is raised.
4. **Speech recognition errors are only handled, not prevented.**
   - Koga guesses "湿布" for チップ the first time, but may ask again on the second or third.
   - For unknown garbled words (N精度, 襲名) she asks for clarification and doesn't guess the meaning.
   - Adding 湿布/シップ to the speech recogniser's vocabulary is still the real fix.
5. **Small slips are possible but rare.** These were seen 0–1 times per 100 turns:
   - "とです" attached to a noun in Koga's dialect;
   - a voice tag on a fact answer;
   - a reply of four sentences.
6. **Two-speaker separation is not covered here.** Labels are handled in the prompt, but separation itself is the next piece of work.
7. **Patient lines are long-ish.** Some replies run to 2–3 sentences, against the target of 1–3 short ones. This came out more natural in testing, but a tester may say she talks a lot.
