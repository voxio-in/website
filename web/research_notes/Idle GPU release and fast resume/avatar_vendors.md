# Real-time avatar vendors: how they handle idle users and GPU cost (researched 2026-11-21)

## What idle and inactivity timeout settings exist, and what happens at timeout?

### Takeaway
Every vendor offers a hard cap on session length, and most also have an idle or absent timeout. In every case we found, the timeout **ends** the session; none pauses it. Defaults run from about 2 to 5 minutes of idle time.

### Cited Findings
- **Tavus CVI**:
  - `max_call_duration` caps the session at the plan maximum; higher requests are capped to the plan limit. The docs example uses 1800 s. — [Tavus docs](https://docs.tavus.io/sections/conversational-video-interface/conversation/customizations/call-duration-and-timeout)
  - `participant_left_timeout` (default 0 s) ends the call this long after the last participant leaves.
  - `participant_absent_timeout` (default 300 s) ends the call if no one joins. The docs example, however, describes it ending a call where the participant is present but inactive. The page is ambiguous on which behaviour applies. — same source
- **HeyGen Streaming Avatar / LiveAvatar**:
  - `activity_idle_timeout` closes the session after inactivity. HeyGen recommends setting it high, up to 3599 s, and adding keep-alive calls during known quiet periods. — [HeyGen session best practices](https://docs.heygen.com/docs/session-management-best-practices) (via search snippet; the page now redirects or 404s) and [HeyGen changelog](https://docs.heygen.com/changelog/new-streamingnew-session-parameter)
  - HeyGen has a Keep Alive endpoint. — [HeyGen Keep Alive](https://docs.heygen.com/reference/keep-alive)
  - LiveAvatar, HeyGen's successor product, has a `keep_alive` endpoint that "Refreshes the session keep alive duration". — [LiveAvatar API](https://docs.liveavatar.com/reference/keep_session_alive_v1_sessions_keep_alive_post)
  - Agora's LiveAvatar integration shows `activity_idle_timeout` with a default of 120 and a `disable_idle_timeout` flag. — [Agora docs](https://docs.agora.io/en/conversational-ai/models/avatar/heygen)
  - A community report says a LiveAvatar session dropped after about 2 minutes idle. Keep-alive calls every 60 s only stretched this to about 5 minutes, against a supposed 20-minute maximum. No official answer was found. — [LiveAvatar forum](https://docs.liveavatar.com/discuss/6976d42cf0529d48e2039020)
- **Simli**:
  - `maxSessionLength` (default 3600 s) and `maxIdleTime` (default 300 s). — [Simli auto API](https://docs.simli.com/api-reference/simli-auto.md)
  - "Idle" means the avatar is not speaking. Past `maxIdleTime` the avatar disconnects. The session-length cap applies even mid-speech. — [Pipecat Simli docs](https://docs.pipecat.ai/server/services/video/simli); [LiveKit Simli plugin](https://docs.livekit.io/reference/python/livekit/plugins/simli/avatar.html)
- **Anam**:
  - The maximum session length depends on the plan: 3 min (Free), 5 min (Starter), 10 min (Explorer), and up to 2 h (Growth and above). — [Anam pricing](https://anam.ai/pricing)
  - Anam documents no idle timeout. "Silence, a muted microphone, or an idle avatar does not pause an otherwise active session." — [Anam billing & limits](https://anam.ai/docs/resources/billing-and-limits.md)
- **LemonSlice**: conversations are limited to 30 minutes. — [LemonSlice pricing](https://lemonslice.com/pricing)
- **D-ID**: developers have asked in the forum whether idle streams auto-stop. The search snippets showed no answers. — [D-ID forum](https://docs.d-id.com/discuss/6716e9f328c8b10073b33cec)

### Inferences
- The industry pattern is **idle timeout leads to teardown**. The client has to create a fresh session to come back.

### Gaps
- Tavus's maximum values and D-ID's stream idle timeout were not found.
- The LemonSlice idle timeout was not found.
- The HeyGen docs pages now 404 or redirect after the move to developers.heygen.com, so their exact defaults could not be re-verified.

## Is idle time billed? Do vendors render idle frames on GPU or send static video?

### Takeaway
Wherever billing is documented, it is per minute of **session wall-clock time**, including idle time. No vendor documents a cheaper idle rate.

### Cited Findings
- **Anam**: usage comes from the server-reported session duration, "tracked in seconds for minute-based billing". It runs from `stream()` until the stream closes. — [Anam FAQ](https://anam.ai/docs/resources/faq)
  - Idle time does not pause metering, and Anam tells developers to close sessions they no longer need. — [Anam billing & limits](https://anam.ai/docs/resources/billing-and-limits.md)
  - Its pricing page says billing is per second, which conflicts with the FAQ's per-minute wording. — [Anam pricing](https://anam.ai/pricing)
- **LiveAvatar**:
  - "LiveAvatar charges per minute of session time": 2 credits/min in FULL mode and 1 credit/min in LITE mode.
  - A session needs at least 1 minute of credit to start, and it ends when credits run out if overage is off.
  - Frontend setup is not metered.
  - Source: [LiveAvatar credits FAQ](https://docs.liveavatar.com/docs/faq/credits)
- **LemonSlice**: from $0.048/min, $0.039/min on the Lite model, and $0.22 per extra minute on Ultra. Ultra concurrency is 3, with a 2x burst multiplier above that. — [LemonSlice pricing](https://lemonslice.com/pricing); [Lite model](https://lemonslice.com/docs/reference/lite-model)
- **D-ID**: developers have openly asked whether realtime billing covers the whole WebRTC connection or only talking time versus the idle animation. — [D-ID forum](https://docs.d-id.com/discuss/6716e9f328c8b10073b33cec)
  - D-ID's idle video is a talk created from silent audio or an SSML break, shown while no talk is streaming. That implies a pre-rendered idle clip. — [D-ID forum](https://docs.d-id.com/discuss/654398fb6a0bcd072eb0aaeb)

### Inferences
- Simli's "idle = not speaking" timer suggests its server keeps streaming idle frames while the avatar is silent. Otherwise an idle disconnect to save capacity would matter less.
- Billing per session minute means idle users cost the customer money. Vendors push customers to tear down sessions rather than offering idle discounts.

### Gaps
- No vendor publishes whether idle frames are generated on GPU or played from a server-side loop.
- Tavus, Simli and D-ID idle billing rules were not confirmed.

## Do any vendors offer pause/resume or "sleep", and what is the resume latency?

### Takeaway
None found. The only tool for staying alive is a keep-alive call (HeyGen/LiveAvatar), and that keeps the session billing.

### Cited Findings
- HeyGen and LiveAvatar keep-alive endpoints exist, but they only extend the timeout. — [HeyGen](https://docs.heygen.com/reference/keep-alive); [LiveAvatar](https://docs.liveavatar.com/reference/keep_session_alive_v1_sessions_keep_alive_post)
- Anam advises refreshing expired session tokens, adding retry logic for connection timeouts, and watching `CONNECTION_CLOSED` events. There is no resume. — [Anam FAQ](https://anam.ai/docs/resources/faq)

### Gaps
- No documented pause/sleep API or resume latency was found for any vendor.

## How long does a new session take to start, and do vendors use warm pools?

### Takeaway
Anam is the only vendor with a published number: 4–5 s to connect, up to 10 s.

### Cited Findings
- Anam: "Connection setup usually takes 4-5 seconds and can reach 10 seconds". — [Anam FAQ](https://anam.ai/docs/resources/faq)
- Anam's concurrency endpoint is advisory: it returns the active count, the limit and an estimated wait. A start can still fail with `429` (org limit, service capacity, or spend cap). That implies a finite GPU pool and queueing. — [Anam billing & limits](https://anam.ai/docs/resources/billing-and-limits.md)

### Gaps
- No published cold-versus-warm start numbers or warm-pool descriptions for Tavus, HeyGen, Simli, D-ID or LemonSlice.

## Are there engineering posts on GPU utilisation, sessions per GPU, or batching?

### Takeaway
No primary engineering posts were found within this search budget.

### Gaps
- Sessions per GPU and batching across sessions are not disclosed publicly by any vendor found. Synthesia was not researched because of budget limits.
