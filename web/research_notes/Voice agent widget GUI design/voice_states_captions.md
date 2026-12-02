# Voice assistant states, captions and transcripts (as of Nov 2026)

## What state indicators does each product use, and what do users say about them?

### Takeaway
Most products use one ambient visual (orb, blob, edge glow or light bar) that changes by state: idle, listening, thinking/processing, speaking, muted, error. Products are moving from full-screen orbs toward compact visuals placed inside a text context. I found almost no first-hand user feedback on whether the indicators are clear or distracting.

### Cited Findings
- **ChatGPT, before Nov 2025:** voice ran in a full-screen orb view with no transcript. The only controls were mute, end and interrupt. — [Engadget](https://www.engadget.com/ai/now-you-can-use-chatgpt-voice-without-leaving-your-chat-195000538.html); [Dataconomy](https://dataconomy.com/2025/11/26/openai-moves-chatgpt-voice-into-main-chat-thread/)
- **Siri (iOS 18.1+, Apple Intelligence devices):** an edge-lit glow around the screen that reacts to the sound of the user's voice. It looks slightly different depending on how Siri was triggered. Separately, Type to Siri opens with a double-tap on the bottom of the screen. — [9to5Mac](https://9to5mac.com/2024/11/03/new-apple-intelligence-siri-looks-different-works-the-same/); [SlashGear](https://www.slashgear.com/1865686/iphone-glowing-around-edges-reason/)
- **Gemini:** was testing a pink and purple glow around a compact overlay, similar to Siri's look. — [Beebom](https://beebom.com/google-gemini-overlay-animation-apple-intelligence/amp/)
- **Alexa on Echo Show (light bar colours):** — [Amazon help](https://digprjsurvey.amazon.com/csad/help/node/TaI3C5lPJp9GBipa94)
  - A cyan spotlight on a blue bar means listening; the spotlight moves briefly while Alexa processes.
  - Red means the mic is muted, orange means a connection problem, purple means Do Not Disturb, and yellow means a notification.
  - Alexa+ has its own separate indicator page, which I did not find.
- **Copilot Voice (Mico):**
  - Launched Oct 2025 as an animated blob that was on by default. It changed colour, shape and expression for listening, thinking, acknowledging and responding. — [Windows Forum](https://windowsforum.com/news/mico-microsofts-non-human-avatar-for-copilot-voice-mode.386895/)
  - From Aug 2026 Microsoft is removing Mico from standard voice conversations and keeping it only in the Learn Live tutoring hub. Copilot Voice itself continues. — [Engadget](https://engadget.com/2236741/mico-microsofts-weird-lil-ai-guy-has-been-demoted); [TechNews](https://technews.tw/2026/08/17/microsoft-retires-mico-avatar-from-copilot-voice-mode/)
- **ElevenLabs widget:**
  - The default avatar is a two-colour gradient orb. You can set custom text for the listening and speaking labels (`listening-text`, `speaking-text`).
  - The mute button is optional, and there are voice-only, voice + text and chat modes. — [ElevenLabs docs](https://elevenlabs.io/docs/eleven-agents/customization/widget.md)
- **Common open-source orb state sets:**
  - orb-ui: idle, connecting, listening, thinking, speaking, error. Its ElevenLabs adapter drives listening and speaking from input and output audio levels. — [orb-ui](https://github.com/exprmntl/orb-ui/wiki)
  - Some components add "interrupted" and "muted" states. — [vp0](https://vp0.com/blogs/ai-voice-agent-ui-screen)
  - Vapi's orb (described by a third party) is a 3D noise-morphed shape driven by `volumeLevel`. — [protoVoice](https://protolabsai.github.io/protoVoice/reference/orb-visualizer.html)
- **Hume EVI interruption (barge-in):**
  - Users can interrupt at any time, and responses can be paused and resumed programmatically. — [Hume](https://hume.ai/evi)
  - There is a setting for the minimum amount of speech needed to interrupt. One third-party page says the default is 800 ms with a range of 50–2000 ms; that page is unverified. — [rywalker](https://rywalker.com/research/hume-evi)

### Inferences
- The products agree on a core state set: idle, connecting, listening, thinking, speaking, muted and error. Mute is shown with a distinct colour (Alexa uses red).
- Copilot pulling Mico back suggests a characterful avatar is a liability in general voice use. An abstract orb or glow tied to audio level is the safer choice.

### Gaps
- No primary user-sentiment data (Reddit/HN) on whether indicators are clear or distracting; I did not search it.
- No primary details on Pi, Synthflow, Bland or Retell visuals. Retell points developers who want their own call UI to its Web SDK. — [Retell](https://docs.retellai.com/deploy/chat-widget)

## Which products show live captions or transcripts by default, how, and is there demand?

### Takeaway
There is clear demand: ChatGPT and Gemini both added live text after launching voice-only. ChatGPT now shows the transcript inline in the chat by default. Gemini offers optional two-line captions near the bottom of the screen. Alexa has captions as an accessibility setting.

### Cited Findings
- **ChatGPT (late Nov 2025):**
  - Voice now runs inside the chat thread with a live transcript and visuals such as links, and this is the default.
  - The old orb-only view is still available under Settings → Voice → Separate Mode. — [Engadget](https://www.engadget.com/ai/now-you-can-use-chatgpt-voice-without-leaving-your-chat-195000538.html); [Digit](https://www.digit.in/news/general/chatgpt-voice-now-works-right-inside-chats-with-live-transcripts-check-details.html); [TechRadar review](https://www.techradar.com/ai-platforms-assistants/chatgpt/chatgpts-new-voice-integration-feels-like-the-missing-piece-in-ai-chat-ive-tried-it-and-its-almost-perfect)
- **Gemini Live:**
  - Since June 2025 there is a captions button in the top-right corner. Captions show Gemini's speech in two lines near the bottom of the screen.
  - At first only the agent's side was captioned; the full transcript was available after the session. — [9to5Google](https://9to5google.com/2025/06/25/gemini-live-android-ios-captions/)
  - Reports from Nov 2025 say captions of the user's own speech were later added. — [9to5Google](https://9to5google.com/2025/11/20/gemini-live-captions-search/)
- **Alexa Captioning (Echo Show):**
  - Turned on under Settings → Accessibility → Captions, or by voice.
  - Not every response supports captions. — [Amazon](https://digprjsurvey.amazon.com/csad/help/node/GK2BSY9F55EM56YL)
- **ElevenLabs widget:** the realtime transcript is an opt-in Interface setting. It is required for rich content to appear during voice conversations. — [ElevenLabs docs](https://elevenlabs.io/docs/eleven-agents/customization/widget.md)
- **Retell transcript events:** the monitor WebSocket sends `transcript_snapshot` with the whole transcript so far, then `transcript_updated` as it changes. — [Retell](https://docs.retellai.com/api-references/monitor-call-websocket.md)
- **Retell community bug report:** the transcript pushed the whole page up instead of scrolling inside its panel. — [Retell community](https://community.retellai.com/t/bug-report-test-call-transcript-pushes-entire-page-up-instead-of-scrolling-within-panel/2838)

### Inferences
- A good default is a short, two-line rolling caption of the agent's speech, plus a full history panel the user can expand. The panel must scroll inside its own container.

### Gaps
- No usage numbers on how many people turn captions on.

## What do captioning standards say about lines, characters per line, reading speed and sync?

### Takeaway
Use at most 2 lines and about 37–42 characters per line. Keep reading speed to about 160–180 words per minute (WPM), or 15–20 characters per second (cps) for English. Netflix's Hindi limit is 22 cps for adults. Live caption lag should stay well under about 3–5 seconds.

### Cited Findings
- **BBC (via secondary sources):**
  - 160–180 WPM, often converted to about 15 cps.
  - About 37 characters per line, a limit that comes from teletext. The BBC also measures line length as a share of screen width: about 68% of a 16:9 frame.
  - A BBC R&D post attributes the 160–180 WPM range to Ofcom and says subtitles above 200 WPM are hard for many viewers to follow. — [Clevercast](https://clevercast.com/bbc-subtitling-guidelines); [BBC R&D blog mirror](https://bbcbreakingnews.pages.dev/rd/blog/2015-09-how-fast-should-subtitles-be)
  - I could not fetch the primary BBC pages.
- **Netflix Hindi Timed Text Style Guide:**
  - 42 characters per line, maximum 2 lines. Keep to one line if it fits; when splitting, the bottom line should be longer.
  - Reading speed: adults 22 cps, children 18 cps. SDH (subtitles for the deaf and hard of hearing): adults 25 cps, children 20 cps.
  - English words in mostly Hindi dialogue are transliterated into Devanagari.
  - Numbers 1–10 are spelled out.
  - A pause of 2 seconds or more gets an ellipsis. — [Netflix](https://partnerhelp.netflixstudios.com/hc/en-us/articles/115003196707)
- **Netflix general template:** 42 characters per line for most Latin-alphabet languages. — [Netflix](https://backlothelp.netflix.com/hc/en-us/articles/219375728)
- **FCC (2014 order):** four caption quality standards: accuracy (including non-speech information), synchronicity, completeness and placement. Captions must not cover important content and must be legible. — [DWT](https://www.dwt.com/insights/2014/02/fcc-adopts-closed-caption-quality-standards)
- **WCAG 1.2.4 Captions (Live), Level AA:** requires captions for live audio but sets no latency figure. — [W3C](https://www.w3.org/WAI/WCAG21/Understanding/captions-live)
- **Latency research:**
  - Older guidance cited in research: caption lag should never exceed 5 seconds, and 80% of captions should be under 3 seconds. — [U of Toronto AR paper](https://www.cs.utoronto.ca/~sliaqat/augmented_reality_glasses.pdf)
  - Broadcast TV captions typically lag 7–12 seconds, and ASR captions can be about 2 seconds. — [arXiv 2609.11408](https://arxiv.org/pdf/2609.11408)

### Inferences
- **Text-to-speech (TTS) advantage:** our agent's text is known before or while it is spoken. Captions can therefore be synced to the audio with near-zero lag, which beats any ASR caption.
- **Showing captions:** reveal them word by word or phrase by phrase, kept in step with the audio. Rolling 2-line captions suit a widget better than pop-on blocks.
- **Devanagari:** keep each line to 42 characters or fewer. Conjuncts and matras (vowel signs) need a larger font size and line height.
- **Mixed Hindi-English:** Netflix transliterates English words into Devanagari. For a web agent, keep each word in the script the TTS actually spoke.

### Gaps
- Primary BBC numbers were not retrieved (the fetch failed).
- No guidance found on rolling versus pop-on captions for live captioning.

## How can a product show "thinking" or "working on the page" without causing anxiety?

### Takeaway
Show nothing for waits under about 1 second. Use a looped or indeterminate cue for about 2–10 seconds. Beyond about 10 seconds, show progress or a description of the current step. Alexa's brief moving spotlight is an example of a light processing cue.

### Cited Findings
- **NN/g (Nielsen Norman Group):** show a progress indicator once an action takes more than about 1 second. Use looped indicators for about 2–10 seconds. Beyond 10 seconds, show percent-done or a time estimate. — [NN/g](https://nngroup.com/articles/progress-indicators)
- **Jakob Nielsen:** do not show anything before about 1 second has passed. — [UX Tigers](https://www.uxtigers.com/post/progress-indicators)
- **Alexa:** the spotlight moves only briefly while Alexa processes. — [Amazon](https://digprjsurvey.amazon.com/csad/help/node/TaI3C5lPJp9GBipa94)
- **Copilot Mico:** had a distinct "thinking" expression and an "acknowledging" state. — [Windows Forum](https://windowsforum.com/news/mico-microsofts-non-human-avatar-for-copilot-voice-mode.386895/)
- **Whippy:** a vendor changelog shows tool calls in the transcript as a clearer, readable display. — [Whippy](https://www.whippy.ai/changelog/transcript-tool-ui-tool-call-visibility)

### Inferences
- **Under 1 second:** keep the orb calm.
- **1–3 seconds:** add a subtle breathing animation or short spoken filler.
- **Longer page actions:** show one plain-language step line, such as "Opening Pricing…".
- Avoid spinners in the voice view.

### Gaps
- No user research found that is specific to anxiety about voice agents' thinking states.
