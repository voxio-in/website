# Website voice agent: positioning and experience-quality evals

Scope note: the user narrowed the eval scope to language quality, meaning the wording and framing of replies and how they leave the user feeling and thinking. Voice and latency are out of scope. These notes come from a short pass of about 10 searches. Many of the vendor facts come from search-result summaries, not from fetched pages, so check the key numbers before quoting them.

## Competitors and benchmarks: what they lead with, and what customers praise and criticise

### Takeaway
The market leaders sell **outcomes**, mainly autonomous resolution, and Intercom and Decagon price on them. In Indian education, Meritto sells **enrolment and conversion** across the admissions journey, including help while a student fills in the application form. Criticism falls into three groups: confident wrong answers, loops that trap users, and handoffs that lose the context.

### Cited Findings
- Intercom Fin charges $0.99 per resolution, and only when Fin resolves the issue without a human handoff. The standalone plan has a 50-resolution monthly minimum. These figures come from third-party pricing blogs, several written by competitors — [SiteGPT review](https://sitegpt.ai/blog/intercom-fin-ai-review); [Featurebase](https://www.featurebase.app/blog/fin-ai-pricing)
- Critique: under per-resolution pricing the bill grows as the agent gets better (one review says it more than doubles when resolution goes from 30% to 70%). Resolution rate shows how often Fin closes a conversation under Intercom's own criteria, not whether its answers were correct — [Aimdoc](https://aimdoc.ai/blog/intercom-resolution-pricing-explained); [SiteGPT](https://sitegpt.ai/blog/intercom-fin-ai-review)
- Decagon offers two meters, per conversation and per resolution. Its marketing line is "You pay only when the AI resolves a conversation from start to finish." Decagon's own material admits that outcome-based pricing can need constant renegotiation because "successful outcome" is hard to define. Third parties estimate about $1.50 per resolution, which is unverified — [Decagon: pricing AI agents](https://decagon.ai/resources/pricing-ai-agents); [Featurebase on Decagon](https://www.featurebase.app/blog/decagon-pricing.md)
- Sierra positions on reliability and brand adherence. Its simulations use an AI grader that checks three things: whether the agent stayed within brand guidelines, whether it followed the SOPs, and whether the user reached their goal. Simulated users take on many different tones while doing similar tasks — [Sierra: Simulations](https://sierra.ai/jp/blog/simulations-the-secret-behind-every-great-agent); [Sierra Voice Personas](https://sierra.ai/blog/introducing-voice-personas)
- Meritto (NoPaperForms) launched Mio AI, an autonomous agent suite for education. Mio AI Guide helps students with questions across the admissions journey: on the institution's website, while they fill in the application form, and elsewhere. A separate Mio AI Voice product handles enrolment calls — [The Quint](https://www.thequint.com/brandstudio/meritto-launches-mio-ai-voice-agents-for-education-enrollments); [SiliconIndia](https://education.siliconindia.com/news/meritto-unveils-mio-ai-tailored-autonomous-agent-suite-for-education-nwid-49673.html)
- Meritto's Enrollment Index 2026 claims that "AI-led discovery converts 6x better than digital." It also reports that organic search traffic to several Indian public universities fell by more than 37%. Both are vendor-published figures — [Newswav](https://newswav.com/article/ai-led-discovery-converts-6x-better-than-digital-reveals-meritto-s-enrollme-A2605_cLwbIh)
- Common complaints about AI support tools: hallucinated answers are the top driver of frustration, followed by poor escalation that traps customers in loops. A vendor blog — [Twig](https://www.twig.so/blog/most-common-complaints-ai-customer-support-tools)
- A handoff that carries no context forces the customer to repeat everything — [Hyperleap](https://hyperleap.ai/blog/human-handoff)
- A Gartner-attributed survey reported that 87% say AI customer service needs access to a human. This is a press summary — [DesignRush](https://news.designrush.com/ai-customer-service-human-agent-access-gartner)

### Inferences
- The headline promise should be an outcome, such as "visitors get the answer or get the task done (application, enquiry, counsellor call) without hunting." "Feels human" is a quality that supports that outcome, not the thing being sold. For an Indian university buyer, the unit to sell is likely a completed lead or application, or a qualified counsellor handoff, more than a deflected ticket. That matches how Meritto frames its product.
- Navigating the site and helping fill in forms is a differentiator over answer-only bots like Fin and Decagon, which resolve support tickets. Meritto's Mio Guide already claims help with form completion, so it is the most direct local competitor.

### Gaps
- I did not reach G2 reviews for Fin, Ada, Haptik, Yellow.ai or LeadSquared. I found no data on Voiceflow, ElevenLabs or Vapi website widgets, and no independent case studies of Indian universities using these tools.

## Which outcomes site owners pay for, and how that should shape the agent's behaviour

### Takeaway
Buyers pay for outcomes they can count: resolutions, leads and conversions. That makes premature handoff or abandonment a direct revenue loss. It also creates a risk of gaming the metric, for example "resolving" a conversation by brushing the visitor off.

### Cited Findings
- Fin and Decagon charge per resolution, and a handoff is not billable — [Decagon](https://decagon.ai/resources/pricing-ai-agents); [SiteGPT](https://sitegpt.ai/blog/intercom-fin-ai-review)
- Meritto frames its value as enrolment growth and conversion — [Meritto blog](https://www.meritto.com/blog/why-should-us-institutions-use-ai-education-chatbots-for-student-recruitment/)
- Users still expect to be able to reach a human — [DesignRush/Gartner](https://news.designrush.com/ai-customer-service-human-agent-access-gartner)

### Inferences
- The agent should finish the task (answer, then the next step, such as the form or a booking), close with a clear next action, and hand off to a counsellor with a summary rather than strand the visitor. Success should be counted as a verified outcome, such as a submitted form or a booked call, not as "the conversation ended."

### Gaps
- I found no published pricing for Meritto, LeadSquared or Haptik in education.

## Evaluating language quality: tone, reassurance, clarity, framing, unnecessary questions and confirmations

### Takeaway
Current practice combines three things: (1) state-based task success over repeated simulated runs (tau-bench's pass^k), (2) rubric-based LLM judges that score text dimensions separately, and (3) checks of those judges against human ratings. Vendors such as Intercom (CX Score) and Sierra (simulation graders) productise points 1 and 2.

### Cited Findings
- **tau-bench** (Sierra and Princeton, arXiv 2406.12045): an LLM-simulated user talks to an agent that follows a domain policy. Success is judged by comparing the database state at the end with the goal state. **pass^k** is the probability that the agent succeeds on all k independent runs of the same task. GPT-4o fell to about 25% at pass^8 in retail, roughly 60% below its pass^1. tau2-bench adds a telecom domain — [Sierra blog](https://sierra.ai/uk/blog/benchmarking-ai-agents); [alphaXiv](https://alphaxiv.org/benchmarks/sierra/tau-bench)
- Caveat: a stochastic user simulator mixes the simulator's inconsistency into the agent's measured inconsistency — [Beancount research log](https://beancount.io/bean-labs/research-logs/2026/06/12/tau-bench-tool-agent-user-interaction-real-world-domains)
- **Anthropic, "Demystifying evals for AI agents"** (Jan 2026). It defines an eval as an input plus grading logic and notes that multi-turn, tool-using agents are harder to evaluate. It covers code-based, model-based (LLM-as-judge) and human graders, and separates capability evals from regression evals. A secondary summary says it recommends pass^k for production agents — [Anthropic](https://anthropic.com/engineering/demystifying-evals-for-ai-agents); [summary](https://idlirshkurti.github.io/tutorials/agent_evals.html)
- **Intercom CX Score:** an AI-generated 1–5 rating for every conversation, built from customer sentiment, resolution status and service quality. It also has an "answer quality" view (clear, accurate, resolved) and AI-written reasons behind each score. The "Monitors" feature (beta) evaluates conversations against the customer's own criteria. A competitor page says survey CSAT covers only about 8% of conversations, which is unverified — [Intercom help](https://www.intercom.com/help/en/articles/10495092-understand-customer-experience-at-scale-with-the-cx-score); [Intercom Insights](https://www.intercom.com/help/en/articles/10576273-measure-customer-service-with-insights-built-for-the-ai-agent-era); [CSAT 8% claim](https://website-5r2.pages.dev/blog/csat-8-percent-problem)
- **Sierra simulations:** a grader checks brand guidelines, SOP adherence and whether the user reached their goal. Personas use varied tones, and the simulations are re-run on every agent update as regression tests — [Sierra](https://sierra.ai/jp/blog/simulations-the-secret-behind-every-great-agent)
- **HEART benchmark** (arXiv 2601.19922): a rubric with five dimensions (Human Alignment, Empathic Responsiveness, Attunement, Resonance, Task-Following). Its LLM judges agree with human pairwise preferences about 80% of the time, which matches agreement between humans — [arXiv](https://arxiv.org/html/2601.19922v1)
- **ESC-Judge** (EMNLP 2025): the judge gives pairwise preferences on 9 rubric-anchored skills — [arXiv](https://arxiv.org/pdf/2505.12531)
- Single-dimension judges: one paper's empathy judge is told to score only empathy, not tone or relevance, which keeps the dimensions from bleeding into each other — [arXiv 2604.02713](https://arxiv.org/pdf/2604.02713). A validation rubric checks whether the reply acknowledges the user's feelings, reflects their situation accurately, stays non-judgemental and warm, and keeps appropriate boundaries — [arXiv 2606.11875](https://arxiv.org/pdf/2606.11875)
- Judge bias: one model judge showed an age bias that the other did not — [arXiv 2511.00924](https://arxiv.org/pdf/2511.00924). Relying only on an LLM judge risks circularity, and agreement between individual human raters on subjective conversational quality tops out around ρ ≈ 0.45 — [arXiv 2605.27914](https://arxiv.org/pdf/2605.27914)
- **Clarifying questions:** high-quality clarifying questions improve users' performance and satisfaction, while low- and mid-quality ones do harm, so users can be better off with no question at all (Zou et al., ACM TOIS 2023). Specific questions work better than generic ones, and clarification helps mostly with short or ambiguous queries (Rahmani et al., EACL 2024). Both studies come from search systems, not chat agents — [arXiv 2402.01934](https://arxiv.org/abs/2402.01934); [Boise State](https://scholarworks.boisestate.edu/cs_facpubs/355)

### Inferences (a proposed eval design, not sourced practice)
- **Outcome layer (tau-style):** build a scripted set of university tasks, such as finding the fee for program X, booking a counsellor, or completing the enquiry form. A simulated user (an LLM persona with a hidden goal, a tone and a language mix, e.g. Hinglish, anxious parent) runs each task. Check the end state: the form fields were correct and submitted, the right page was reached, the fact was correct. Report pass^k with k around 4–8.
- **Counted text metrics:** turns to complete; confirmations per task (an "Are you sure?" or "Shall I proceed?" before a reversible action counts as excess); unnecessary questions (asking for information that was already given or is inferable from the page); repeated questions (a question that matches an earlier user turn, detected with embedding similarity); words per reply; hedges and filler ("I'd be happy to..."); ending with a concrete next step (yes/no).
- **Judge layer:** use one judge per dimension, each with anchored 1–5 descriptors and a required quoted piece of evidence. Dimensions: clarity (an answer-first structure), reassurance (acknowledging worry without overdoing it), framing (positive and actionable, e.g. "you can still apply by June 30" rather than "you missed..."), tone fit to the brand, faithfulness to site content, and whether a question was necessary. Prefer pairwise A/B comparisons between agent versions over absolute scores. Rotate between two judge models to dilute single-model bias.
- **Validation:** have humans label about 100–200 transcripts, measure agreement between the judges and the humans, and only trust a dimension once that agreement approaches the human–human level. Use an inferred satisfaction score (CX-Score style) on live traffic as a proxy for CSAT.

### Gaps
- I did not fetch the full Anthropic or Sierra posts, or OpenAI's eval guidance, so the exact rubric texts are unknown. I found no published thresholds for an acceptable number of confirmations or clarifying questions per task. I found no eval datasets for Indian-language or code-mixed admissions conversations.
