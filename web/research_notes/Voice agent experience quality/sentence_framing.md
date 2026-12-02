# Sentence Framing for an AI Website Assistant (language only)

Scope: how the structure and wording of a reply changes what users believe and feel. Covers India and the rest of the world. Sources marked (DOI) are canonical papers cited by DOI or publisher page. They were not re-fetched in this session, so their exact figures should be checked before anyone quotes them as statistics. Example rewrites are original guidance that follows from the findings. They are not quotations.

## 1. Framing effects: fees, deadlines, eligibility and "no" answers

### Takeaway
The same fact feels different depending on the frame. Positive attribute frames ("75% lean") get better ratings than equivalent negative ones, and gain frames tend to work better for prevention behaviours, including among Indian users. Choosing a frame also tells the reader what the speaker treats as normal. So an assistant should describe what the user can do or get, give the concrete number, and never hide a cost or a refusal behind the frame.

### Cited Findings
- Tversky and Kahneman's "Asian disease" study: the same outcomes framed as "200 saved" versus "400 die" reversed majority preferences, risk-averse for gains and risk-seeking for losses. — [Tversky & Kahneman 1981, Science, DOI 10.1126/science.7455683](https://doi.org/10.1126/science.7455683)
- Levin, Schneider and Gaeth's typology splits framing into three kinds: attribute framing (evaluating one attribute), risky-choice framing, and goal framing (persuasiveness of a message). Classic attribute example: beef is rated better tasting and less greasy when described as "75% lean" than as "25% fat." — [Levin, Schneider & Gaeth 1998, OBHDP 76(2):149–188](https://digitalcommons.usf.edu/psy_facpub/1886/)
- Choosing a frame "leaks" information. Speakers tend to describe things relative to a reference point, and listeners infer that reference point from the frame, so frames that are logically equivalent are often not equivalent as information. — [Sher & McKenzie, framing effects](https://pages.ucsd.edu/~mckenzie/SHERMCKENZIEFRAMINGEFFECTSFINAL1.pdf); [Leong et al. 2017, JBDM](https://pages.ucsd.edu/~mckenzie/Leongetal2017JBDM.pdf)
- A newer account treats framing effects partly as information leaks rather than pure bias. — [Harris, UCL](https://discovery.ucl.ac.uk/id/eprint/10204955/1/Harris_%20From%20preference%20shifts%20to%20information%20leaks_VoR.pdf)
- India: among Indian women, gain-framed messages raised mammography-screening intentions more than loss-framed messages did. — reported via [CogSci 2020, framing and language](https://cognitivesciencesociety.org/cogsci20/papers/0598/index.html) and search summary; original study not verified
- US and Indian samples: performance on different framing tasks did not correlate, so the tasks seem to tap different processes. In the Indian sample of non-native English speakers, English proficiency predicted risky-choice framing behaviour. — [CogSci 2020 paper](https://cognitivesciencesociety.org/cogsci20/papers/0598/index.html)
- Collectivist values are associated with more risk-taking under loss frames (Asian disease paradigm). — [ECNU Journal of Psychological Science 2025](https://jps.ecnu.edu.cn/CN/10.16719/j.cnki.1671-6981.20250513)

### Inferences (rules + rewrites)
- **Fees:** state the amount plainly, then say what it covers. Don't use "only" or minimise the fee, because the user will read that as spin.
  - Before: "Unfortunately there is a non-refundable processing fee of ₹499."
  - After: "The application fee is ₹499. It covers document verification and is not refundable."
- **Deadlines:** frame around what the user still has time to do, with the exact date.
  - Before: "You'll miss the deadline if you don't apply soon."
  - After: "You can apply until 30 November, 11:59 pm IST. That's 20 days from today."
  - Use a loss frame only when the loss is real and the user needs to act now: "If the form isn't submitted by 30 Nov, the early-bird price ends."
- **Eligibility:** lead with what qualifies, then the gap, then the path forward.
  - Before: "You are not eligible because you don't have 2 years of experience."
  - After: "This plan needs 2 years of experience, and you have 1. The Starter plan has no experience requirement. Want to see it?"
- **"No" answers:** give a clear no in the first clause, then the reason, then an alternative. Being positive doesn't mean being vague.
  - Before: "That might be tricky to do at the moment, I'm afraid."
  - After: "No, refunds aren't available after 14 days. You can switch plans for free instead. Want me to show you how?"
- Percentages: use the positive attribute ("92% of applications are approved"). For informed consent, also give the complement when a decision depends on it, because a single frame implies a reference point.

### Gaps
- No experiment found that tests attribute framing of fees or eligibility inside chatbot replies.
- No India-specific evidence on how deadline urgency framing works. The mammography finding was not verified at the original source.

## 2. Certainty, hedging, and powerful vs powerless language

### Takeaway
Hedges are not all the same. High-likelihood, first-person hedges ("I'd say this is the best fit") can raise perceived confidence and persuasion. Vague low-likelihood hedges ("it could maybe be") and powerless-speech markers (hesitations, tag questions, piled-up qualifiers) lower perceived competence and credibility. Hedging does not protect a speaker's reputation after an error.

### Cited Findings
- Across six studies, the type of hedge mattered more than whether a hedge appeared. High-likelihood hedges combined with a personal perspective ("I'd argue this is the best product of its type") made speakers seem more confident and increased persuasion, compared with "this feels like it could be the best." The effect shrank when the speaker was less relevant to the domain. — [Knowledge at Wharton: Can hedging make you a better communicator?](https://knowledge.wharton.upenn.edu/article/can-hedging-make-you-a-better-communicator/); [Penn Today](https://penntoday.upenn.edu/news/wharton-berger-can-hedging-make-you-better-communicator)
- Hedging with phrases like "I might be wrong, but I think" did not protect the speaker's reputation when a claim turned out to be wrong. People updated their judgements of the speaker just as much. — [Collins & Hahn, "We might be wrong" (AAM 2019)](https://gala.gre.ac.uk/id/eprint/28091/7/28091%20COLLINS_We_Might_Be_Wrong_%28AAM%29_2019.pdf)
- Classic courtroom studies: witnesses using "powerless" speech (hedges, hesitations, intensifiers, polite forms) were rated less credible and competent than those using "powerful" speech. — [Erickson, Lind, Johnson & O'Barr 1978, JESP, DOI 10.1016/0022-1031(78)90015-X](https://doi.org/10.1016/0022-1031(78)90015-X); secondary review in [Radboud thesis](https://theses.ubn.ru.nl/server/api/core/bitstreams/cb606dc2-1e09-4a24-bb6c-1a6c5b6980e2/content)
- In discourse analysis, "I think," "might," "probably" and "arguably" are standard hedges. — [Faculty hedges list, Wharton](https://faculty.wharton.upenn.edu/wp-content/uploads/2016/11/Hedges-1.63.docx)

### Inferences (rules + rewrites)
- When the site data confirms a fact, state it with no hedge.
  - Before: "I think the office might be open on Saturdays."
  - After: "The office is open Saturdays, 10 am–2 pm."
- When information is uncertain or missing, put the uncertainty in one place, give the reason, and say what happens next. Don't scatter "maybe" through the reply.
  - Before: "It seems like maybe the price could possibly be around ₹2,000?"
  - After: "The pricing page doesn't list a price for this plan. Sales can quote it. Want the contact form?"
- Prefer calibrated, first-person, high-likelihood hedges for recommendations: "For a team of 5, I'd pick Pro." Avoid "This could perhaps work."
- Drop tag questions and filler: "…, right?", "just", "sort of", "basically".
- Never use certainty words ("definitely", "guaranteed") for things the site does not state. Hedging won't rescue credibility after a wrong answer, so being accurate matters more than sounding confident.

### Gaps
- No direct study found comparing "I think" against bare assertions in AI-assistant replies on perceived competence.
- No cross-cultural study found on hedge perception specifically for Indian users. See section 6 for related culture evidence.

## 3. Presupposition, agency and voice, pronouns, positive language, concreteness

### Takeaway
Concrete, specific wording ("It will arrive at your door on Tuesday") makes customers feel listened to and raises satisfaction and purchases. Active voice with a clear agent ("We'll email you" / "You'll get an email") makes responsibility clear. Presuppositions slip in assumptions the user cannot easily challenge, so use them carefully. "You can" framing is more useful than a list of prohibitions, as long as it doesn't hide the limit.

### Cited Findings
- Packard and Berger (JCR 2021, 47(5):787–806): linguistic concreteness means how tangible, specific or imaginable an employee's words are. Across five studies, including text analysis of more than 1,000 real customer-employee interactions, customers were more satisfied, more willing to buy, and bought more when employees spoke concretely. The mechanism is perceived listening: concrete speakers are rated as more attentive and understanding. — [Knowledge at Wharton](https://knowledge.wharton.upenn.edu/article/how-language-boosts-customer-satisfaction/); [Penn News](https://news.upenn.edu/news/how-language-boosts-customer-satisfaction-wharton-jonah-berger)
- Samples: 200 calls from an apparel retailer, 941 interactions from a Canadian retailer, and surveys of 1,102 employees. Example rewrite: "It'll arrive there soon" becomes "It will arrive at your door." Replace "this/that/it" with specific nouns. — [Institute for PR summary](https://instituteforpr.org/packard-berger-concrete-vs-abstract-lang)
- Presupposition and leading questions: wording such as "smashed" versus "hit," or "the broken headlight" versus "a broken headlight," changed what witnesses later reported. Presupposed content is taken in without being examined. — [Loftus & Palmer 1974, JVLVB, DOI 10.1016/S0022-5371(74)80011-3](https://doi.org/10.1016/S0022-5371(74)80011-3); [Loftus & Zanni 1975, DOI 10.3758/BF03336715](https://doi.org/10.3758/BF03336715)
- Agentive versus non-agentive descriptions ("She broke the vase" vs "The vase broke") change how much blame and financial liability English speakers assign. — [Fausey & Boroditsky 2010, Psychonomic Bulletin & Review, DOI 10.3758/PBR.17.5.644](https://doi.org/10.3758/PBR.17.5.644)
- Plain-language standards recommend active voice, "you" for the reader and "we" for the organisation, and positive statements over negatives. — [US PlainLanguage.gov Federal Plain Language Guidelines](https://www.plainlanguage.gov/guidelines/)

### Inferences (rules + rewrites)
- **Agency for errors:** when the organisation or assistant caused the problem, say so in active voice. Don't use the passive to dodge.
  - Before: "Your payment could not be processed."
  - After: "We couldn't process your payment because the card was declined. You can try another card or UPI."
- **Agency for user steps:** address "you" with an imperative and name the button exactly.
  - Before: "The form needs to be filled and submitted."
  - After: "Fill in your name and phone number, then tap **Submit** at the bottom."
- **"I" for the assistant's own actions:** "I've opened the pricing page for you." Use "we" only for the business, so the user can tell the bot apart from the company.
- **Positive language without hiding limits:**
  - Before: "You can't upload files over 10 MB."
  - After: "You can upload files up to 10 MB. For larger files, a Drive link works."
- **Concreteness:**
  - Before: "Someone will get back to you soon."
  - After: "Our support team replies by email within 1 working day, usually before 6 pm IST."
- **Missing info (presupposition-safe):** don't assume facts the user hasn't confirmed.
  - Before: "Since you're a business customer, you'll need the GST form."
  - After: "Are you buying for a business? If so, you'll need your GSTIN. If not, skip this step."
- **Echo the user's specifics** ("your 3-bedroom flat in Pune") to signal listening, which is the mechanism behind the concreteness effect.

### Gaps
- No study found that replicates the concreteness effect for chatbot or AI text replies specifically.
- No research found on Hindi pronoun register (aap/tum/tu) in assistant replies and trust. Standard politeness practice is to default to "aap", but that is a gap in the evidence.

## 4. Information order: answer first, given-new, BLUF, Grice

### Takeaway
Put the answer in the first sentence (BLUF). Then give the reason and then the next step. Start sentences with what the user already knows (given) and end with the new information. Follow Grice's maxims: be as informative as needed and no more (Quantity), say only what is supported (Quality), stay on what was asked (Relation), and be brief and orderly (Manner).

### Cited Findings
- Grice's Cooperative Principle has four maxims: Quantity, Quality, Relation and Manner. Listeners infer extra meaning (implicature) when a speaker appears to break one. — [Grice 1975, "Logic and Conversation" (SEP entry on implicature)](https://plato.stanford.edu/entries/implicature/)
- Given-new contract: listeners comprehend faster when a sentence's given information matches what they already know and the new information follows. — [Haviland & Clark 1974, JVLVB, DOI 10.1016/S0022-5371(74)80003-4](https://doi.org/10.1016/S0022-5371(74)80003-4)
- BLUF (Bottom Line Up Front) is a US military writing standard: put conclusions and recommendations at the beginning. — [US Army Regulation 25-50 / plain-writing guidance via PlainLanguage.gov](https://www.plainlanguage.gov/guidelines/)
- Web users scan rather than read, and front-loaded content gets more attention (F-pattern). — [Nielsen Norman Group, F-shaped pattern](https://www.nngroup.com/articles/f-shaped-pattern-reading-web-content/)

### Inferences (rules + rewrites)
- Reply template: **Answer → key condition or number → next action.** Two to three sentences by default.
  - Before: "Great question! We offer many plans tailored to different needs, and depending on your team size and goals there are various options, so the Pro plan, which costs ₹1,999/month, would suit 5 users."
  - After: "Pro fits a team of 5. It's ₹1,999 a month and includes 10 seats. Want me to open the sign-up page?"
- Quantity: don't list all six plans when the user asked about one. Offer more instead: "Want to compare with Business?"
- Quality: if the site doesn't say it, the assistant doesn't say it. Missing info: "The site doesn't list delivery to Sri Lanka. Support can confirm."
- Relation and implicature: an unhelpful partial answer implies a "no". If the answer is no, say no explicitly so the user doesn't have to infer it.
- Given-new: "Your application (given) is under review. You'll hear back by 15 Nov (new)."
- **Form steps:** one step per sentence, in order, numbered once there are three or more.
  - Before: "To complete the process you'll need to verify your email after entering your details and choosing a password, which must be 8 characters."
  - After: "1. Enter your name and email. 2. Choose a password (at least 8 characters). 3. Open the email we send and tap **Verify**."

### Gaps
- No controlled study found on answer-first versus context-first ordering for chatbot satisfaction specifically. The support comes from reading research and writing standards.

## 5. Plain language, readability and trust

### Takeaway
Plain language reliably improves comprehension. Shorter sentences (around 14–20 words on average) are much easier to understand. Unnecessarily complex wording makes the writer seem less intelligent, not more. The direct link to trust is plausible and partly supported, but less thoroughly tested than the link to comprehension.

### Cited Findings
- Plain-language court forms in California produced a "marked and statistically significant improvement in reader comprehension." In one rewrite, average sentence length fell from 25 to 19 words. — [Kimble, Michigan Bar Journal](https://www.michbar.org/file/barjournal/article/documents/pdf4article2972.pdf)
- Claimed American Press Institute finding: readers understand at least 90% of text when sentences average 14 words, and less than 10% at 43 words. This is a secondhand figure and the original was not verified. — [ASTDD slide deck 2025](https://astdd.org/docs/clear-connections-jacob-1-16-2025.pdf)
- A study of the wording of official letters measured comprehension, the emotions readers felt, trust in the office, and helplessness. Its specific results were not retrieved. — [Jankowska & Imbir 2024, Behavioural Public Policy (Cambridge)](https://www.cambridge.org/core/services/aop-cambridge-core/content/view/1C37E02B25A856DDCD08FAEDC7EC8853/S1866980824000140a.pdf/about-the-same-thing-in-a-different-way-wording-and-experienced-emotions-in-the-understanding-of-official-letters.pdf)
- In a Spanish experiment, plain legal-administrative terms improved comprehension but did not reduce reading time. — [UNED e-spacio](https://e-spacio.uned.es/entities/publication/9ac9533f-b0b8-4709-938d-c36768e8dd0e/full)
- Needlessly long words and complex text lower readers' judgements of the author's intelligence. Processing fluency drives this. — [Oppenheimer 2006, Applied Cognitive Psychology, DOI 10.1002/acp.1178](https://doi.org/10.1002/acp.1178)
- About half of surveyed Irish adults find official government documents hard to understand. — [South East Radio report](https://www.southeastradio.ie/?p=6777)

### Inferences (rules + rewrites)
- Target an average of 15–20 words per sentence, with a hard ceiling of about 25. Keep one idea per sentence.
- Replace jargon with everyday words: "prior to" becomes "before", "remit" becomes "pay", "KYC documentation" becomes "ID proof (Aadhaar or PAN)", with the jargon in brackets the first time if the site uses it.
  - Before: "Kindly note that remittance of the outstanding dues is mandatory prior to the activation of services."
  - After: "Please pay the balance of ₹1,200 before we turn on your service."
- Plain wording matters even more for second-language English readers. Many Indian users fall in this group, and English proficiency changed framing behaviour in the Indian sample (section 1).

### Gaps
- Primary evidence for the American Press Institute sentence-length figures was not found.
- Direct experimental evidence linking readability to trust in AI assistants was not found.

## 6. Cross-cultural differences: India, Western and East Asian users, Hindi/Hinglish

### Takeaway
High-context cultures (India, Japan, China, Korea) tend to soften refusals and value face-saving politeness. Low-context cultures (US, Germany, Netherlands) value explicit directness. The evidence for this is mostly typological or from practitioners, not experiments on chatbot replies. Users prefer code-mixing (Hinglish) when the bot mirrors their own mixing, but code-mixing does not reliably raise trust and may lower it in serious, institutional tasks. Safe default: keep the content explicit (a clear yes/no, numbers, next step) and adjust the warmth of the wrapper to the culture.

### Cited Findings
- Hall's distinction between high-context and low-context cultures: in high-context communication, much of the meaning sits in context and relationship. In low-context communication, it is explicit in the words. — [Hall 1976, *Beyond Culture* (Anchor Books); overview](https://en.wikipedia.org/wiki/High-context_and_low-context_cultures)
- Politeness theory: speakers soften face-threatening acts (refusals, requests) with redress strategies, and cultures differ in which strategies they prefer. — [Brown & Levinson 1987, *Politeness*, Cambridge UP, DOI 10.1017/CBO9780511813085](https://doi.org/10.1017/CBO9780511813085)
- A five-country negotiation paper repeats conventional wisdom that in India politeness matters and a direct "no" should be avoided. This is practitioner advice, not an experimental finding. — [IJoC article](https://ijoc.org/index.php/ijoc/article/download/6839/2124)
- India-US difference in social behaviour: in a 2,400-subject punishment game, India-based subjects punished at higher levels than US-based subjects. This is relevant to sensitivity about fairness when fees or penalties are framed. — [UCL Discovery](https://discovery-pp.ucl.ac.uk/id/eprint/1508723)
- Students from India, the US and Poland differed significantly in overconfidence, anchoring and loss aversion. — [CEJSH](https://cejsh.icm.edu.pl/cejsh/element/bwmeta1.element.cejsh-bbe0bbc9-c0f5-4dce-a974-d6d2c81180de)
- Code-mixing chatbots (Bawa et al., CSCW 2020, 91 bilingual participants in India): multilingual users strongly preferred bots that can code-mix. Self-reported proficiency was the strongest predictor of preference. "Nudging" (mixing only after the user mixes first) was low-risk and acceptable to all users. The study measured preference and naturalness, not trust. — [Microsoft Research publication](https://www.microsoft.com/en-us/research/publication/do-multilingual-users-prefer-chat-bots-that-code-mix-lets-nudge-and-find-out/); [ACM DOI 10.1145/3392846](https://api.crossref.org/works/10.1145%2F3392846)
- Contrasting result (unreviewed thesis, Cantonese–English public-housing chatbot): code-switching did not raise trust. The non-code-switching condition was trusted more, possibly because the task was serious and institutional. — [NCCU thesis](https://thesis.lib.nccu.edu.tw/detail/9313b2765552f9a898511940f730c087/)
- Collectivist values are associated with more risk-taking under loss frames. — [ECNU 2025](https://jps.ecnu.edu.cn/CN/10.16719/j.cnki.1671-6981.20250513)

### Inferences (rules + rewrites)
- **Refusals for India and East Asia:** soften the wrapper but keep the no clear. Acknowledge, state the limit, offer the alternative.
  - Low-context (US/EU) style: "No, we don't ship to Nepal. You can pick up from our Delhi store."
  - High-context-friendly style: "Thanks for checking. Right now we can't ship to Nepal, sorry. Our Delhi store can keep it for pickup. Shall I share the address?"
  - Both versions keep "can't ship to Nepal" explicit. Never write "We'll see" or "It may be difficult," because many users will read that as a soft yes. This ambiguity risk also applies to Indian English, where "it will be difficult" often means no.
- **Hinglish:** mirror the user. Reply in Hinglish only when the user writes Hinglish (the nudge policy). Keep fees, legal terms, dates and numbers in standard form inside a mixed reply ("Fee ₹499 hai, aur ye refundable nahi hai."). Stay in formal English or Hindi for payments, legal, health or government-style tasks.
- **Respect register:** default to "aap" forms and "please" or "kindly" sparingly in Indian English. "Kindly" reads as normal in India and stiff in the US/UK. This is an observation of usage, not tested evidence.
- **Hedging across cultures:** in high-context markets, light softeners ("Just so you know…") are polite. Uncertainty hedges about facts still hurt credibility everywhere. Soften the relationship, not the fact.
- **Directness for Western users:** fewer apologies and softeners, with the answer and number first. "Sorry" on every reply reads as powerless speech (section 2).

### Gaps
- No experimental study found that tests how gain/loss framing or the directness of a refusal affects Indian users in chatbot or website contexts.
- No Hinglish-specific trust study found. Bawa et al. measured preference, not trust.
- No evidence found comparing the perception of hedges in Hindi and in English.
- Cross-cultural claims about high- and low-context communication rest on Hall and Brown & Levinson typology plus practitioner literature. Large-scale empirical support for Hall's typology is contested. A specific critique was not retrieved in this session.
