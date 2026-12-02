# How voice agent platforms handle idle users and idle compute (researched 2026-11-21)

Every claim below has a source link. Doc pages are current as of the research date unless a date is noted. Facts that come from third parties or community posts are marked as such.

## Named idle/silence settings, defaults, limits, and what happens at timeout

### Takeaway
Most platforms split this into two timers. A short one nudges the user (about 10–15 s). A longer one tears down the session (2–10 min), and every platform also has a hard cap on total session length (30 min to 72 h). Frameworks such as LiveKit and Pipecat only emit an event or callback, and the developer decides what to do. Hosted platforms (Vapi, Retell, ElevenLabs, Hume, Agora) end the call themselves.

### Cited Findings
- **LiveKit Agents:** `AgentSession(user_away_timeout=...)` sets the seconds of silence before the user state becomes `away`. The default is 15.0 s, and `None` turns it off. It fires a `user_state_changed` event, and the developer decides whether to prompt the user or close the session — [LiveKit sessions](https://docs.livekit.io/agents/logic/sessions/); [LiveKit events](https://docs.livekit.io/reference/agents/events.md)
- LiveKit: `user_away_timeout` is set per session, not per agent (community answer) — [community.livekit.io](https://community.livekit.io/t/how-can-i-change-user-away-timeout-during-a-session/369). A known issue: with Gemini Realtime's built-in VAD the timer can fire while the user is still speaking. The suggested workaround is to set it to `None` and detect away yourself — [LiveKit community](https://community.livekit.io/t/gemini-3-1-flash-live-model-giving-2-major-issues/1346)
- LiveKit has a field guide on handling silence (prompt, then hang up) — [LiveKit field guide](https://livekit.com/field-guides/guide/detecting-and-handling-silence-during-calls)
- **Pipecat, pipeline level:** `PipelineTask` has `idle_timeout_secs` (default 300 s) and `cancel_on_idle_timeout` (default True), plus an `on_idle_timeout` event. A newer `cancel_runner_on_idle_timeout` cancels the whole WorkerRunner. `PipelineTask` is now a deprecated alias for `PipelineWorker` — [Pipecat idle detection](https://docs.pipecat.ai/server/pipeline/pipeline-idle-detection); [PipelineTask](https://docs.pipecat.ai/api-reference/server/pipeline/pipeline-task)
- **Pipecat, user level:** `UserIdleProcessor(timeout, callback)` runs a retry-style callback, and returning False stops monitoring. Newer versions move this into `LLMUserAggregator` / `UserTurnProcessor` through a `user_idle_timeout` parameter, which a `UserIdleTimeoutUpdateFrame` can change at runtime. A value of 0 or less disables it — [Pipecat detecting user idle](https://docs.pipecat.ai/pipecat/fundamentals/detecting-user-idle); [user_idle_controller source](https://reference-server.pipecat.ai/en/latest/_modules/pipecat/turns/user_idle_controller.html)
- **OpenAI Realtime:** sessions last at most 60 minutes — [Realtime conversations guide](https://developers.openai.com/api/docs/guides/realtime-conversations.md). `turn_detection.idle_timeout_ms` starts counting after the model's last audio finishes playing. When it fires, the server emits `input_audio_buffer.timeout_triggered` and commits an empty segment, which lets the model re-prompt the user. The guide says this works only with `server_vad`, while one reference page says `semantic_vad`. The docs contradict each other here — [same guide](https://developers.openai.com/api/docs/guides/realtime-conversations.md); [client events reference](https://developers.openai.com/api/reference/resources/realtime/client-events)
- **ElevenLabs Agents:** `conversation_config.turn.turn_timeout` is how long the agent waits in silence before prompting the user, from 1 to 30 s. Enterprise customers can ask support for other values — [ElevenLabs conversation flow](https://elevenlabs.io/docs/eleven-agents/customization/conversation-flow). `silence_end_call_timeout` is the "maximum wait time since the user last spoke before terminating the call". Its default was not found — [SDK TurnConfig type](https://cdn.jsdelivr.net/npm/@elevenlabs/elevenlabs-js@2.51.0/api/types/TurnConfig.d.ts)
- **Vapi:** `silenceTimeoutSeconds` ends the call after inactivity. The dashboard accepts 5 to 3,600 s, and the default was not stated. `maxDurationSeconds` defaults to 600 s (min 10, max 43,200) — [Vapi call timeout settings](https://docs.vapi.ai/documentation/assistants/conversation-behavior/call-timeout-settings.md)
- **Retell (community source only):** `reminder_trigger_ms` defaults to 10,000 ms and `reminder_max_count` defaults to 1. `end_call_after_silence_ms` defaults to 600,000 ms, with a minimum of 10,000 — [Retell community](https://community.retellai.com/t/tool-calling-ai-agent-doesnt-reply-back-stops-interacting/327/2). Users report that once reminders run out (about 30 s) the call ends before the silence threshold — [Retell community](https://community.retellai.com/t/custom-closing-message-on-silence-reminder-loop-ends-call-before-transitions-fire/2704). Retell's disconnect guide lists `inactivity` as a disconnection reason — [Retell debug disconnect](https://docs.retellai.com/reliability/debug-call-disconnect.md)
- **Hume EVI:** the inactivity timeout defaults to 120 s (min 30, max 1,800). The max-duration timeout defaults to 1,800 s. If an inactivity message is enabled, EVI speaks it and waits 15 more seconds before closing. Without one, the socket closes at the timeout — [Hume timeouts](https://dev.hume.ai/docs/speech-to-speech-evi/configuration/timeouts). Users are asking for sessions longer than 30 min — [Hume canny](https://hume.canny.io/feature-requests/p/evi-conversations-longer-than-30-minutes)
- **Agora Conversational AI Engine:** `idle_timeout` counts seconds after all `remote_rtc_uids` have left the channel, then the agent stops and exits. The range is 0 to 259,200 s, and 0 means it never exits on idle. A single session runs at most 72 h. The tutorial example uses 120 — [Agora join API](https://docs.agora.io/en/api-reference/api-ref/conversational-ai/join); [Agora start/stop](https://docs.agora.io/en/ai/build/start-stop-agent); [Agora release notes](https://docs.agora.io/en/ai/release-notes)

### Inferences
- Agora's `idle_timeout` is about channel presence (the user left), not about silence. Hume, Vapi and Retell use silence-based timers.
- A common default pattern: nudge at 10–15 s, end at 2–10 min.

### Gaps
- Default value of Agora `idle_timeout`.
- Default value of Vapi `silenceTimeoutSeconds`.
- Default value of ElevenLabs `silence_end_call_timeout`.
- Official Retell API reference for the community-reported defaults.

## Is silent time billed?

### Takeaway
Per-minute platforms bill the whole call length, silence included. ElevenLabs is the documented exception: silence longer than 10 s is billed at a 95% discount. Token-billed OpenAI Realtime effectively does not charge for silence when VAD is on, because VAD filters empty audio out.

### Cited Findings
- **ElevenLabs:** calls are billed on call duration, with a 95% discount for silence longer than 10 s (so 5% of the normal rate). During that silence, turn-taking and STT inference are reduced until voice returns. LLM costs are billed separately — [ElevenLabs cost help](https://elevenlabs.io/docs/help-center/product/eleven-agents/how-much-does-eleven-agents-cost). The SDK option `retranscribeOnTurnTimeout` "disables silence discount billing" for the affected turns — [SDK TurnConfig](https://cdn.jsdelivr.net/npm/@elevenlabs/elevenlabs-js@2.51.0/api/types/TurnConfig.d.ts)
- **OpenAI Realtime:** "VAD will effectively filter out empty input audio", so silence is not counted as input tokens unless the client commits it manually — [Realtime costs guide](https://developers.openai.com/api/docs/guides/realtime-costs). Community testing mostly agrees, with an early dissent — [OpenAI community](https://community.openai.com/t/realtime-api-pricing-vad-and-token-accumulation-a-killer/979545). Conversation context does build up and gets re-billed every turn — [OpenAI community](https://community.openai.com/t/why-does-each-new-request-in-realtime-api-get-more-expensive-are-tokens-accumulating/1356537)
- **Pipecat Cloud:** you are charged for warm agent instances and active sessions. Setting `min-agents` to 1 or more costs money even when no one is using the agent — [Pipecat Cloud scaling](https://docs.pipecat.ai/pipecat-cloud/fundamentals/scaling); [pricing](https://www.daily.co/pricing/pipecat-cloud)
- **Deepgram streaming STT:** KeepAlive holds the socket open during silence and is described as cost-optimising — [Deepgram keep-alive](https://developers.deepgram.com/docs/keep-alive). But a Deepgram community answer mentions a minimum billing policy based on connection usage even when no audio is processed — [Deepgram community](https://community.deepgram.com/answers/en/billing-zero-transmitted-data-1317275304300908664). Long-running sessions with an open STT websocket can get expensive — [LiveKit community](https://community.livekit.io/t/long-running-voice-session-incur-significant-costs-for-websocket-based-stt-model/710)

### Inferences
- Vapi, Retell and Hume most likely bill wall-clock minutes, so their silence and max-duration timers are the cost controls.

### Gaps
- Primary pricing pages for Vapi, Retell and Hume were not fetched in this pass. Their per-minute silence billing is unverified.
- No official rate was found for converting OpenAI audio tokens to seconds.

## Do frameworks free the worker while idle? Prewarm, warm pools, cold starts

### Takeaway
LiveKit runs each job in its own process and keeps a pool of prewarmed idle processes. Pipecat Cloud keeps `min-agents` warm instances and bills for them. Either way, idle readiness is a capacity cost you pay for. Cold starts run from a few seconds up to a minute.

### Cited Findings
- **LiveKit:** each job runs in its own process. `prewarm_fnc` loads heavy assets, such as model weights, before any job arrives. `num_idle_processes` sets how many warm processes stay ready. `load_fnc` / `load_threshold` stop the server from accepting new jobs once the threshold is passed, and these two cannot be changed on LiveKit Cloud — [LiveKit server options](https://docs.livekit.io/agents/server/options/)
- LiveKit refills the idle pool as soon as a job takes a process. If the pool runs out, the next job waits for a replacement to spin up — [LiveKit blog: agent join latency](https://livekit.com/blog/agent-join-latency). A third-party wiki gives the defaults as min(cpu, 4) idle processes and a 0.7 load threshold — [DeepWiki](https://deepwiki.com/livekit/agents/7.1-process-pool-and-scaling)
- Prewarm runs before the process has an event loop, so async clients such as DB pools cannot be created there — [LiveKit community](https://community.livekit.io/t/prewarm-fnc-cant-pre-warm-async-resources-tied-to-the-event-loop-e-g-db-clients-first-job-per-process-pays-full-connection-cost/1512)
- **Pipecat Cloud:** `min-agents` (default 0) keeps instances warm. A cold start takes about 10 s — [capacity planning](https://docs.pipecat.ai/pipecat-cloud/guides/capacity-planning). Other doc pages give a ~30 s warm-up for auto-scaled instances and say it can take "a minute or more". The figures conflict — [Pipecat Cloud scaling](https://docs.pipecat.ai/pipecat-cloud/fundamentals/scaling)
- **Pipecat pipeline idle timeout:** at 300 s by default it cancels the task and frees the process. The `cancel_runner` option also tears down the runner — [Pipecat idle detection](https://docs.pipecat.ai/server/pipeline/pipeline-idle-detection)

### Inferences
- No framework releases the process mid-conversation while keeping the call live. When a user goes idle, the session either stays (and costs money) or is torn down.

### Gaps
- No GPU-specific idle release numbers were found for these frameworks.

## How sessions resume after idle

### Takeaway
"Resume" usually means a new connection plus restored history, not reviving the same session. Hume has first-class resume through `resumed_chat_group_id`. LiveKit can keep the agent in the room through a short client reconnect. The others need the application to rebuild context itself.

### Cited Findings
- **Hume:** the Chat Metadata message at connect time includes `chat_group_id`. Passing it as `resumed_chat_group_id` on the next handshake (or `resumedChatGroupId` in the React SDK) continues the conversation. This needs data retention to be on — [Hume resume chats](https://dev.hume.ai/docs/speech-to-speech-evi/features/resume-chats); [chat history](https://dev.hume.ai/docs/speech-to-speech-evi/features/chat-history)
- **LiveKit:** a blog post describes keeping the agent in the room when the client reconnects — [LiveKit blog](https://livekit.com/blog/keep-your-agent-in-the-room-on-reconnect). The `away` state also covers disconnection — [LiveKit turns](https://docs.livekit.io/agents/build/turns/)
- **OpenAI Realtime:** each session caps at 60 min, so continuing past that means opening a new session and re-sending the history — [Realtime conversations](https://developers.openai.com/api/docs/guides/realtime-conversations.md)
- **Agora:** an agent that exited on `idle_timeout` has to be started again with the join API — [Agora start/stop](https://docs.agora.io/en/ai/build/start-stop-agent)

### Gaps
- No published resume-latency numbers for any platform.
- Details of LiveKit's reconnect grace window were not read in full.

## Keeping STT, LLM and TTS connections cheap while idle

### Takeaway
There are two levers: VAD gating, so silence never reaches paid STT or LLM, and KeepAlive or closing the socket on idle STT connections. ElevenLabs and OpenAI apply the first one on the server side.

### Cited Findings
- Deepgram: send `KeepAlive` messages during silence to hold the socket open, instead of streaming silent audio — [Deepgram keep-alive](https://developers.deepgram.com/docs/keep-alive); [changelog](https://deepgram.com/changelog/stream-keepalive). Pipecat's Deepgram STT service implements a keepalive — [Pipecat source](https://reference-server.pipecat.ai/en/latest/_modules/pipecat/services/deepgram/stt.html)
- LiveKit users have asked for a built-in way to strip silence before STT, which suggests it is not on by default — [LiveKit community](https://community.livekit.io/t/question-built-in-livekit-way-to-strip-silence-before-stt/1471)
- ElevenLabs scales down turn-taking and STT inference after 10 s of silence — [ElevenLabs cost help](https://elevenlabs.io/docs/help-center/product/eleven-agents/how-much-does-eleven-agents-cost)
- OpenAI's server VAD drops empty audio before it is billed as input tokens — [Realtime costs](https://developers.openai.com/api/docs/guides/realtime-costs)

### Gaps
- AssemblyAI's idle and session billing rules were not researched.
- Deepgram's exact rules for billing idle connections are unclear because the sources conflict.
