# UX Failure Modes and Trust for AI Browser/Voice Agents (India focus)

Scope note: about 9 web searches; most numbers come from search summaries of primary pages. Full-text fetches were not done, so check the exact figures before quoting them externally. The notes mark weakly sourced items.

## 1. Measured reliability of web agents

### Takeaway
On live sites, general web agents complete only about 30–60% of tasks on human-evaluated benchmarks, far below the ~90% claimed on WebVoyager. On a site where an agent works natively with known structure, reliability should be much higher, but no published number covers that case.

### Cited Findings
- "An Illusion of Progress?" (Online-Mind2Web, Apr 2025): 300 tasks on 136 live sites. With human evaluation, OpenAI Operator reached about 61%, while SeeAct, Browser Use, Agent-E and Claude Computer Use reached about 28–31%. — [arXiv 2504.01382](https://arxiv.org/html/2504.01382v4); [EmergentMind summary](https://www.emergentmind.com/topics/online-mind2web-benchmark)
- Earlier claims of about 90% on WebVoyager dropped sharply in the live-web setup. — [alphaXiv benchmark page](https://alphaxiv.org/benchmarks/uc-berkeley/online-mind2web)
- The WebJudge auto-evaluator agrees with human labels about 85% of the time (success-rate gap about 3.8 pts). Automated leaderboards therefore carry several points of noise. — [OSU leaderboard](https://osunlp-online-mind2web-leaderboard.hf.space/)
- UI-TARS-2 self-reports 88.2% on Online-Mind2Web. This comes from its technical report, so it is not comparable to the human-evaluated numbers. — [Steel leaderboard](https://leaderboard.steel.dev/leaderboards/online-mind2web)
- Princeton HAL keeps an independent Online-Mind2Web leaderboard with cost tracking. — [HAL](https://hal.cs.princeton.edu/online_mind2web)

### Inferences
- Errors compound. With 95% per-step reliability, a 10-step flow succeeds about 60% of the time (0.95^10). Admission flows (find course, then fees, then the form, then fill 8 fields) are long enough that per-step slips dominate. This is arithmetic, not a measured result.
- The extension mode (any site) sits in the benchmark regime of roughly 30–60%. The native mode can use known selectors and a site map, which should remove most locating and navigation errors.

### Gaps
- I did not fetch current WebArena, VisualWebArena, OSWorld or BrowseComp 2026 leaderboard numbers or failure-category breakdowns. These should be pulled from the primary leaderboards.
- I found no benchmark on Indian or admissions sites.

## 2. User studies: trust, confirmation, latency, narration, control

### Takeaway
The evidence favours plan previews and mid-task checkpoints over a single confirmation at the end. Users want more explanation on unfamiliar sites. In voice, delay clearly hurts the experience, and natural fillers help more than "waiting" indicators. After one visible error, people abandon an algorithm, but letting them adjust its output brings them back.

### Cited Findings
- CHI 2025, "Plan-Then-Execute" (He, Demartini, Gadiraju, DOI 10.1145/3706598.3713218): a study of user trust and team performance with LLM agents as daily assistants. It notes that trust calibration with agents is poorly understood. — [TU Delft repository](https://repository.tudelft.nl/file/File_2ec586e0-3350-46b3-8a33-86d7f8c5041f)
- "When Should Users Check?" (arXiv 2510.05307): existing agents usually allow confirmation only at the end. A within-subjects study with 48 participants tested intermediate checkpoints instead. — [arXiv](https://arxiv.org/html/2510.05307v1)
- Apple Wizard-of-Oz study (n=20, reported by a secondary source, venue unverified): on unfamiliar websites, users wanted more detailed explanations and confirmation checkpoints, but did not want the agent getting in the way. — [MobileMarketingReads](https://mobilemarketingreads.com/?p=50156)
- COWCORPUS (arXiv 2602.17588): 400 real-user web-navigation trajectories showing four patterns of user–agent interaction, including hands-on oversight and users taking over. — [arXiv](https://arxiv.org/pdf/2602.17588)
- CUI '25 (Maslych et al., UCF): simulated latency significantly worsened perceived response time and overall experience, and became less bearable beyond about 4 s. Natural conversational fillers reduced the harm. Artificial wait indicators did not help significantly. — [UCF PDF](https://www.eecs.ucf.edu/isuelab/publications/pubs/maslychmCUI25.pdf)
- The human turn-taking gap is about 200 ms (Stivers 2009; Levinson & Torreira 2015). Practitioner guides call more than 800 ms awkward, but no peer-reviewed study backs the 800 ms threshold. — [Twig blog](https://www.twig.so/blog/voice-ai-agents-latency-budget-800ms); [Picovoice guide](https://picovoice.ai/guide/voice-agents/voice-ux-latency-turn-taking/)
- Dietvorst et al. 2015: people lose confidence in an algorithm faster than in a human after the same mistake, and avoid it even when it outperforms. — [Wharton PDF](https://faculty.wharton.upenn.edu/wp-content/uploads/2016/11/20-Dietvorst-Simmons-Massey-2015.pdf)
- Dietvorst 2016 (Management Science): letting people adjust an algorithm even slightly greatly increases their willingness to use it. — [BU summary](https://www.bu.edu/susilo/?p=59002); [Decision Lab](https://thedecisionlab.com/reference-guide/psychology/algorithm-aversion)

### Inferences
- The 1–2.5 s reconnect after each page load is the largest latency risk. A spoken filler that fits the context ("opening the fee page…") is the evidence-supported mitigation; a spinner alone is not.
- When a user clicks, the agent yields. That is a form of the "adjustability" that offsets algorithm aversion. It should be framed as a hand-off ("you take it; say 'continue' when ready"), not as a silent stop.

### Gaps
- I found no published Anthropic or OpenAI computer-use UX research with quantitative trust results. No study isolates the effect of narration on trust in agentic browsing.

## 3. Voice in India: ASR, dictation, devices, network

### Takeaway
Hindi WER is about 6–12% on clean benchmarks, but Hinglish and code-mixed speech can reach 27–70% depending on the model. Benchmarks are mostly run by vendors and are sensitive to script and normalisation. India's web is about 78% mobile and about 92% Android.

### Cited Findings
- Vendor benchmark (Ringg) gives overall Hindi WER of Ringg 7.27, ElevenLabs 8.94, Sarvam 9.76 and Deepgram 12.36, across four datasets. — [Ringg](https://www.ringg.ai/models/speech-to-text/v1); [HF space](https://huggingface.co/spaces/RinggAI/STT/blob/main/index.html)
- Deepgram (vendor) reports Hinglish WER ranging from 26.97% to 69.53% across models on the same test audio, and warns that production audio is worse than benchmark audio. — [Deepgram blog](https://deepgram.com/blog/hinglish-voice-ai-speech-recognition.md)
- Humyn Labs BRIDGE report (15 models; press summary): ElevenLabs Scribe v2 had the lowest overall WER at 10.6%, and Deepgram Nova-3 was best on code-switched speech. — [pc-tablet summary](https://pc-tablet.com/?p=191224)
- Josh Talks "Voice of India" (OI-WER, which credits spelling variation and code-mixing): Scribe v2 ranges from 5.9% in Hindi to 19.6% in Telugu. — [Report](https://elevenlabsreport.ai.joshtalks.com/)
- Gnani (vendor) on the Gramvaani dataset, which has noisy, rural-telephony character: 22.0% WER versus 27.5% for ElevenLabs. Noisy or low-bandwidth audio roughly doubles to triples WER compared with clean Hindi. — [smallest.ai benchmarks hub](https://smallest.ai/benchmarks/stt) (the Gnani claim came from search summary; primary page not verified)
- The Vaani benchmark (arXiv 2606.21408) shows that multi-reference scoring changes WER substantially. Hinglish words written in Latin versus Devanagari script inflate errors. — [arXiv](https://arxiv.org/pdf/2606.21408)
- India, Sep 2026: mobile 78.22% vs desktop 21.78% of web traffic. — [Statcounter](https://gs.statcounter.com/platform-market-share/mobile-vs-desktop/india)
- India mobile OS, Jul 2026: Android 92.44%, iOS 7.5%. — [Statcounter](https://gs.statcounter.com/os-market-share/mobile-/india)

### Inferences
- Chrome extensions do not run on Android Chrome. The extension mode therefore misses about 78% of Indian traffic, which is mostly students and parents on phones. The native mode is the only route to most of the audience.
- Free-form dictation of names, emails, phone and roll numbers is the highest-error input. WER of 10–30% on code-mixed speech means a 15-character email is often wrong. Use read-back with spelling ("a-r-y-a-n at gmail dot com — sahi hai?") or switch to the keyboard for those fields.

### Gaps
- I found no published measurement of email or number dictation accuracy in Indian English or Hinglish. I also found no measured 3G/4G round-trip impact on voice agents in India, and no data on cost per minute for users.

## 4. Overlay conflicts and accessibility

### Takeaway
I found no systematic study. Benchmark papers attribute many failures to pop-ups, dynamic content and element locating, but the primary breakdowns were not fetched here.

### Cited Findings
- Anthropic's browser-specific attack "challenge" set included hidden DOM form fields that humans cannot see. The DOM the agent reads can differ from what the user sees, which is also a UX hazard: the agent "clicks" something invisible. — [Anthropic, Claude for Chrome](https://www.anthropic.com/news/claude-for-chrome)

### Inferences
- Cookie banners, chat widgets (common on Indian admissions sites), sticky headers and SPA re-renders can block or move targets between planning and the click. The agent needs to re-locate elements just before acting, and its cursor overlay needs a top z-index that ignores pointer events. These are engineering inferences, not measured results.

### Gaps
- No quantitative data found on overlay-caused failures, screen-reader conflicts with injected cursors, or elderly and first-time users with agents.

## 5. Hallucinated facts, wrong clicks, prompt injection

### Takeaway
Prompt injection on arbitrary sites is a measured risk: 23.6% attack success without mitigations and 11.2% with them in Anthropic's preview. One visible error triggers disproportionate abandonment (algorithm aversion).

### Cited Findings
- Claude for Chrome preview: 123 test cases across 29 scenarios gave 23.6% attack success unmitigated and 11.2% with mitigations. The browser-specific challenge set fell from 35.7% to 0%. Permissions were the first line of defence. — [Anthropic](https://www.anthropic.com/news/claude-for-chrome); [Claude blog](https://claude.com/blog/claude-for-chrome?authuser=0)
- Simon Willison called 11.2% a "catastrophic" failure rate for a security boundary. — [Simon Willison](https://simonwillison.net/b/8975)
- Algorithm aversion after seeing errors (see section 2). — [Dietvorst 2015](https://faculty.wharton.upenn.edu/wp-content/uploads/2016/11/20-Dietvorst-Simmons-Massey-2015.pdf)

### Inferences
- In extension mode, any site's content can inject instructions. In native mode, the content is the operator's own, so injection risk is much lower. Wrong fee or deadline facts stated in voice are high-impact for admissions (money and deadlines). Citing the page ("on the Fees page it says…") and opening it on screen lets users verify, which matches the adjustability effect.

### Gaps
- I found no study measuring how source attribution in voice agents changes trust.

## 6. Native vs extension perception

### Takeaway
I found no rigorous study of how permission warnings affect installs. Developer-blog claims of 50–90% install loss are unsourced. Qualitatively, the "read and change all your data" warning is either ignored or frightens users off extensions entirely.

### Cited Findings
- Unsourced developer guides claim broad host permissions cut installs by 50% or more, or by 70–90%. Treat these as anecdote. — [Extension guide](https://theluckystrike.github.io/chrome-extension-guide/docs/guides/extension-permissions-strategy); [chrome-extension-guide](https://chrome-extension-guide.pages.dev/2025/06/02/chrome-extension-permissions-basics/)
- Palant (2016): users either learn to ignore permission prompts, or become scared enough to stop using extensions altogether. — [palant.info](https://palant.info/2016/07/02/why-mozilla-shouldn-t-copy-chrome-s-permission-prompt-for-extensions/)
- 2024 research (as reported) found the risk from dodgy Chrome Web Store extensions to be larger than Google acknowledged. This feeds public anxiety about extensions. — [Vumetric summary](https://cyber.vumetric.com/security-news/2024/06/23/risk-of-installing-dodgy-extensions-from-chrome-store-way-worse-than-google-s-letting-on-study-suggests)

### Inferences
- A site-endorsed assistant inherits the institution's brand and needs no install or permission prompt. Combined with the mobile gap, native should beat extension on trust and reach for parents and students. This is inferred, not measured.

### Gaps
- I found no A/B or survey evidence comparing trust in first-party and third-party assistants. I also found no data on uninstalls or reviews after one bad agent experience.

## 7. Second-order effects and ranked failure modes

### Takeaway
The Dietvorst evidence predicts that one visible error (a wrong fee, a wrong click) drives abandonment out of proportion to the error. Mitigations are user adjustability, verification, and cheap recovery. The rankings below are synthesised judgement from the cited findings, not measurements.

### Cited Findings
- Abandonment after errors, and recovery through adjustability. — [Dietvorst 2015](https://faculty.wharton.upenn.edu/wp-content/uploads/2016/11/20-Dietvorst-Simmons-Massey-2015.pdf); [BU summary](https://www.bu.edu/susilo/?p=59002)

### Inferences — ranked failure modes (likelihood × impact)
**Extension mode**
1. Task fails on an unknown site's DOM (benchmarks show about 30–60% success) — high × high
2. Not available on mobile; about 78% of Indian traffic is mobile and Android Chrome has no extensions — certain × high (reach)
3. Install friction and permission anxiety from the "read and change all data" warning — high × high (adoption)
4. Prompt injection or hostile page content (11–24% attack success measured) — medium × very high
5. Overlay, cookie-banner or chat-widget conflicts with clicks — high × medium
6. Dead air during the 1–2.5 s reconnect after navigation — high × medium
7. Dictation errors in names and emails — high × medium

**Native mode**
1. Dictation errors in names, emails and numbers on forms (Hinglish WER can exceed 25%) — high × high
2. Wrong or hallucinated fee or deadline fact spoken aloud — medium × very high
3. Dead air during the reconnect after page loads, on 3G/4G and low-end Android — high × medium
4. Ambiguity when the user clicks and the agent yields ("did she stop? is she still doing it?") — medium × medium
5. Code-mixed or noisy-room misrecognition leading to wrong intent — medium × medium
6. SPA re-renders or modals moving targets mid-action — medium × medium
7. Over-reliance: a form submitted without the user checking it — low-medium × high

### Design rules (inferred from the evidence above)
1. Speak a short context filler during every navigation or reconnect ("Fee page khol rahi hoon…"). No silent gaps over about 1 s. Do not rely on a spinner alone (Maslych CUI '25).
2. Announce the plan before multi-step tasks and confirm at checkpoints, not only at the end. Always confirm before submitting, paying or uploading (arXiv 2510.05307; Apple study).
3. Read back spelled-out names, emails, phone and roll numbers and get a yes, or offer "type it here" for those fields.
4. Back every spoken fact with its source ("Fees page par likha hai…") and keep that page or section visible on screen.
5. When the user clicks, say "aap kar lijiye, bolo 'continue' jab ready ho", and keep a visible paused state. Adjustability keeps users trusting the agent (Dietvorst 2016).
6. Re-locate target elements just before each action. Dismiss or route around cookie and chat overlays. The cursor layer should have a top z-index with pointer events disabled.
7. Extension mode: use narrow host permissions or activeTab, and treat page text as untrusted (injection). Native mode is the primary channel for Indian mobile users.
8. After an error, admit it in one line, undo it, and offer a hand-off. The first visible mistake costs a disproportionate share of trust.
