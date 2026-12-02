# Conversation design: wording and framing of a voice agent's replies

Scope (revised by user): only the language side, meaning wording, framing and how it makes users feel. Speech mechanics (turn-taking, barge-in, backchannels, how numbers are read aloud) and latency are out of scope. The agent ("she") helps visitors on Indian university admissions sites: she answers questions, navigates the site and fills forms. The before/after rewrites are my own, built from the cited guidance. They are not quoted from sources.

## 1. Sentence structure: answer first, brevity, one question at a time

### Takeaway
Industry guidance agrees. Lead with the answer, keep each reply short enough to say in one or two breaths, offer only a few relevant options, and ask at most one question, at the end.

### Cited Findings
- Alexa: responses should be speakable "by a human in one or two breaths". Use the fewest simple statements, active voice, and no asides or redundant information. — [Amazon Alexa design principles](https://developer.amazon.com/en-US/alexa/alexa-haus/design-principles)
- Alexa: "Give only one to a few options at a time", ordered by relevance, and never offer irrelevant options. — [Alexa design principles](https://developer.amazon.com/en-US/alexa/alexa-haus/design-principles)
- Alexa: one question per prompt. End on a leading question so the user knows it is their turn. Don't script what the user should say. Cut back explanatory messaging as the user gains experience. — [Alexa design principles](https://developer.amazon.com/en-US/alexa/alexa-haus/design-principles)
- Alexa: never surface an option that will lead to an error (no "bait and switch"). — [Alexa design principles](https://developer.amazon.com/en-US/alexa/alexa-haus/design-principles)
- Google's conversation principles include "Don't take back your turn prematurely" and "Don't read minds… give them the facts and let them decide." — [principles.design summary of Google's principles](https://principles.design/examples/google-conversation-principles) (secondary summary)
- Mailchimp style guide: most important information first, plain language, short sentences, familiar words, active voice. — [Mailchimp Content Style Guide TL;DR](https://styleguide.mailchimp.com/tldr/)
- NN/g usability testing (2018, classic): assistants work well only for "very limited, simple queries that have fairly simple, short answers". Voice output and natural language were rated poorly. — [NN/g](https://www.nngroup.com/articles/intelligent-assistants-poor-usability-high-adoption/)

### Inferences (rewrites)
- Before: "That's a great question! So, regarding the application deadline for the B.Tech programme, according to the information available on the admissions page, the last date is 30 April." After: "The B.Tech deadline is 30 April. Want me to open the application form?"
- Order: answer, then the one fact that qualifies it, then one offer. Example: "Yes, you're eligible. You need 60% in PCM, and you have 72. Shall I start the form?"
- Don't restate the user's question. The answer itself shows she understood.

### Gaps
- I found no controlled study comparing answer-first with context-first spoken replies. The evidence here is industry guidance.
- I could not fetch Google's official conversation design pages in this pass.

## 2. Framing effects (fees, eligibility, deadlines)

### Takeaway
How a fact is framed changes how people judge it, even when the facts are identical. Positive attribute framing improves evaluations (Levin & Gaeth, 1988, classic). The effect is real but modest. She should frame things truthfully and positively, and never in a way that hides a constraint.

### Cited Findings
- People rated beef labelled "75% lean" better than beef labelled "25% fat", though the two labels mean the same thing. — [Levin & Gaeth 1988, described in Psicothema meta-analysis](https://www.psicothema.com/pdf/3107.pdf)
- The typology has three kinds of framing: attribute (evaluating a characteristic), goal (consequences of acting or not acting) and risky choice. — [Levin, Schneider & Gaeth 1998](https://digitalcommons.usf.edu/psy_facpub/1886/)
- Meta-analysis (Piñon & Gambara 2005): effect size d is 0.260 for attribute framing, 0.437 for risky-choice framing and 0.444 for goal framing. — [Psicothema](https://www.psicothema.com/pdf/3107.pdf)
- Mechanism: a frame activates favourable or unfavourable associations, which then bias judgement. — [Levin et al. 1998](https://digitalcommons.usf.edu/psy_facpub/1886/)

### Inferences (rewrites)
- Eligibility, positive attribute frame. Before: "You're not eligible for the scholarship because your score is below 85%." After: "The merit scholarship needs 85%. With 78% you qualify for the need-based fee waiver. Want the details?" Lead with what is possible, and still state the threshold plainly.
- Fees: give the figure plainly, then useful framing such as instalments or waivers that actually exist. Before: "Unfortunately the fee is quite high at ₹1.8 lakh." After: "Tuition is ₹1.8 lakh a year, payable in two instalments."
- Deadlines, goal frame (loss): "Applications close Friday. After that, the next intake is January." This is stronger than gain framing for prompting action. Use it only for facts, never to manufacture urgency.
- Ethical line: framing must not hide a disqualifying fact. The user must still hear the constraint.

### Gaps
- I found no studies of framing applied specifically to conversational agents or admissions information.

## 3. Confidence, hedging, and stating limits ("not on the site", "I don't know")

### Takeaway
Be plainly confident when the site states the answer. When she is uncertain, say so in the first person ("I'm not sure"). This measurably reduces over-reliance on wrong answers, at some cost to perceived confidence. Neutral acknowledgement of a limit, paired with a concrete next step, is preferred.

### Cited Findings
- A 2024 FAccT experiment (N=404) found that first-person hedges ("I'm not sure, but…") lowered user confidence in the system and agreement with it, and raised accuracy, because users relied less on wrong answers. General phrasing ("It's not clear, but…") had weaker, non-significant effects. — [Kim et al. 2024, arXiv 2405.00623](https://arxiv.org/abs/2405.00623)
- CUIs can communicate uncertainty without seeming less natural. — ["Embrace your incompetence!", arXiv 2206.10273](https://arxiv.org/pdf/2206.10273)
- A CUI 2020 study found that a neutral acknowledgement of the error was preferred among single-element error messages. In interviews, users wanted an apology, an explanation and a suggested fix. It also reports that smart speakers answer roughly every third request with an error. — [Fraunhofer / CUI 2020](https://publica.fraunhofer.de/entities/publication/c3889191-296e-4c23-afed-111ce71bf2c1) (details are from a search summary; verify against the paper)

### Inferences (rewrites)
- Known answer, no hedge. Before: "I believe the deadline might be around 30 April, but please verify." After: "The deadline is 30 April. It's on the Important Dates page."
- Not on the site. Before: "I'm so sorry, I don't have that information. Please contact the university." After: "The site doesn't list hostel fees. The admissions office can confirm. Want their number?" She names the gap neutrally, keeps the blame off the user and gives one concrete path.
- Uncertain. "I'm not sure. The page lists 2025 cut-offs, not 2026. The 2025 cut-off was 92%."
- Say the disclaimer once ("figures are from the site") and don't repeat it every turn. Repetition reads as hedging.

### Gaps
- No study tests hedging in voice-only delivery, as opposed to text.

## 4. Apology and empathy wording

### Takeaway
Use apologies sparingly and specifically. Explanatory apologies beat rote ones. Empathy helps when the user's situation is hard, but it can hurt perceived competence when it covers for the bot's own failure, or when it feels intrusive.

### Cited Findings
- A preregistered study (N=162) found users generally prefer explanatory apologies from LLM chatbots over rote or purely empathic ones. — [Who's Sorry Now, arXiv 2507.02745](https://arxiv.org/pdf/2507.02745)
- Concrete apology language (specific action and timeline) won more forgiveness for significant failures. Abstract language suited minor ones. — [IIM Lucknow study, News Arena](https://newsarenaindia.com/technology/how-chatbots-must-apologise-to-gain-customer-trust/36071) (press coverage)
- An MIS Quarterly 2026 study found empathetic responses from service chatbots can worsen reactions. They can feel like boundary-crossing, which lowers perceived competence and satisfaction. — [USF news](https://www.usf.edu/business/news/2026/roi-spring-empathetic-chatbot-worse.aspx)
- Empathy about a bad consumer experience raised perceived warmth. Empathy about the chatbot's own failure lowered perceived competence (Han, Yin & Zhang 2022). — summarised via [core.ac.uk](https://core.ac.uk/works/139941120) (secondary)
- One study found apology after a breakdown did not change perceptions of the agent. — [KAIST](https://color.kaist.ac.kr/?p=1405)

### Inferences (rewrites)
- Her own error. Before: "I'm so sorry, I apologise for the confusion!" After: "My mistake. That was the MBA deadline. B.Tech closes 15 May."
- User's hard situation, light empathy. "That's frustrating. Let's fix the upload. The form takes PDFs under 2 MB."
- At most one apology per error. Never apologise for limits that aren't errors ("Sorry, I can only…").

### Gaps
- There is no evidence specific to Indian users or to cultural norms around politeness ("ji", formality). This needs testing.

## 5. Sycophancy, filler, and offers or next steps

### Takeaway
Users often rate flattery highly in the moment, but it inflates misplaced confidence, and in high-stakes contexts people prefer truthfulness. Cut filler ("Great question!") and validation. End with one specific, optional offer.

### Cited Findings
- Across 11 models, sycophantic replies affirmed users far more often than humans would. Participants rated these replies higher quality, but they became more convinced they were right. — [Cheng et al., arXiv 2510.01395](https://arxiv.org/pdf/2510.01395v1) (preprint)
- Preference for sycophancy is highest when users seek reassurance on low-stakes topics. High-stakes scenarios reliably produce a preference for truthfulness. — [NeurIPS 2026 listing](https://neurips.cc/virtual/2026/173298)
- A CHI '26 experiment (N=224) crossed complimentary vs neutral demeanour with adaptive vs consistent stance. It found less reactance with sycophantic models, with complex trust effects ("be friendly, not friends"). — [Sun & Wang, arXiv 2502.10844](https://arxiv.org/pdf/2502.10844)
- Alexa: state a clear value proposition for any action you ask the user to take. Use implicit confirmations, and explicit ones only for high-consequence actions. — [Alexa design principles](https://developer.amazon.com/en-US/alexa/alexa-haus/design-principles)

### Inferences (rewrites)
- Admissions decisions are high-stakes, so she should be friendly in tone but neutral in substance. Example: "That's a great choice!" becomes "Computer Science has 120 seats; last year's cut-off rank was 4,200."
- Offer wording should be specific and optional, with the value stated. Before: "Is there anything else I can help you with?" After: "Want me to fill in your details from the last form?"
- Implicit confirmation for low-risk steps: "Opening the fee page." Explicit confirmation before submitting the form: "I'll submit the application now. Okay?"
- Don't narrate every step ("Now I'm clicking… now I'm scrolling…"). Say the outcome instead.

### Gaps
- I did not fetch the outcomes of "Flattering to Deceive" (arXiv 2412.02802).
- I found no quantitative study of filler phrases specifically. The guidance rests on Alexa's "omit unnecessary asides" plus the sycophancy literature.
