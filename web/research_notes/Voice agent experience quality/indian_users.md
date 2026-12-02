# How a voice web agent should talk to Indian students and parents (language and register only)

Scope note: the user narrowed this to language only: wording, register and framing in Hindi, English and Hinglish, and how answers make students and parents feel. Speech tech and network were dropped. Most sources found are vendor or company material. Independent Indian HCI evidence from 2021 to 2026 on register was thin (see Gaps).

## Hinglish and code-mixing: should she mirror the user?

### Takeaway
Yes, within limits. Indian products that are live at scale (Alexa, AskDISHA, Haptik) accept Hinglish input and match the user's language. Industry guidance treats stiff "shuddh" Hindi as a failure mode. Mirroring should cover the language mix, not the user's casual register.

### Cited Findings
- Code-mixed Hinglish is "a dominant conversational language for Hindi-speaking citizens both online and offline". The study measured Hinglish use on Twitter growing about 2% a year from 2014 to 2022 — [Sengupta et al., Humanities & Social Sciences Communications 2024](https://doaj.org/article/dd04d2643250465bb49e5749ec007773)
- IRCTC AskDISHA was "programmed to understand 'Hinglish', a mix of Hindi and English during a conversation". AskDISHA 2.0 (May 2025) supports booking by voice in English, Hindi, Hinglish and Gujarati — [CoRover](https://corover.ai/askdisha); [IndiaAI](https://indiaai.gov.in/article/on-the-right-track-ai-and-nlp-are-enhancing-the-railways-experience); [Business Today 2025](https://www.businesstoday.in/amp/personal-finance/news/story/irctc-askdisha-2-ai-assistant-train-ticket-booking-refund-cancellation-478255-2025-05-29)
- Haptik's bots detect whether a user starts in Hinglish or Hindi and reply in kind. Haptik's stated reason is that users find Hinglish more convenient — [Haptik blog](https://www.haptik.ai/blog/multilingual-chatbots-hinglish)
- Vendors name formal-Hindi training and output as a common failure, because people actually speak colloquial Hindi or Hinglish. One source says default LLM "Shuddh" Hindi "sounds stiff and overly formal to native ears". These claims are anecdotal, not studies — [CallMissed](https://www.callmissed.com/blog/hindi-chatbot-indian-smes-2026); [edesy](https://edesy.in/blog/hindi-ai-voice-agent.md); [getclawkit listing](https://getclawkit.com/skills/official-ivangdavila-hindi)
- Caution against assuming every Hindi speaker prefers Hindi. A practical bot should handle both standard Hindi and everyday Hinglish — [CallMissed](https://www.callmissed.com/blog/hindi-chatbot-indian-smes-2026)
- Amazon designed Alexa to "talk, walk and feel Indian" and to understand Hinglish — [Amazon India](https://www.aboutamazon.in/news/devices/alexa-in-hindi-a-year-long-journey); [Scroll](https://scroll.in/latest/856070/scroll_in)
- A study of urban Indian voice-UI users found they bring "multilingualism, code mixing and code switching" to the interaction. Only the abstract was seen — [Information Systems Frontiers 2020](https://link.springer.com/10.1007/s10796-020-10015-6)
- In Tier 2 and Tier 3 cities, most students and parents communicate mainly in Hindi (vendor claim) — [BotSense 2026](https://botsenseio.blogspot.com/2026/04/httpsbotsense.ioai-calling-software-indiaeducation.html)

### Inferences
- Default rule: reply in the user's dominant language. If they code-mix, reply in Hinglish, keeping English for the terms students actually use in English (cutoff, hostel, fees, placement, branch, counselling, NIRF, JEE rank). Rendering those in Sanskritised Hindi (e.g., "chhatravas", "shulk") would likely feel stiff or confusing.
- Don't flip languages because of one borrowed English word inside a Hindi sentence. That is normal Hindi.
- Mirror the language, not the slang or tu/tum (see next section).

### Gaps
- Found no independent 2021–2026 user study comparing satisfaction with mirrored Hinglish versus fixed-language replies.
- Found no published guidance from Google Assistant Hindi, Jio, Sarvam, PhonePe or Paytm on response register. The Microsoft Wizard-of-Oz study with young urban Indians (2017) could not be text-extracted; only press summaries were used.

## Politeness and register: aap vs tum, ji, sir/ma'am

### Takeaway
She should use "aap" with everyone, including teenagers. Indian users rate politeness as the top bot trait but dislike sounding "serious or posh". Aim for warm, respectful and plain, not ornate or servile.

### Cited Findings
- Amazon's Hindi style guide: तू is very informal, तुम shows familiarity, आप shows politeness. Alexa uses आप and its verb forms and avoids तू and तुम — [Amazon developer docs](https://developer.amazon.com/en-IN/docs/alexa/custom-skills/use-hindi-in-your-alexa-skill.html)
- Users themselves address Alexa with tum (e.g., "kya tum hans sakti ho"). Hindi users also probe her personality more than English users do — [Amazon India](https://www.aboutamazon.in/news/devices/alexa-in-hindi-a-year-long-journey)
- An Amdocs-commissioned survey (2017, about 1,022 Indians aged 18–74) found politeness the most important trait. People preferred bots that sound "polite, caring, intelligent", younger and funnier rather than "serious and posh". 43% preferred a female bot and 21% a male one — [Business Standard/IANS](https://www.business-standard.com/article/news-ians/indians-prefer-chatbots-to-be-females-polite-survey-117091301222_1.html); [Quartz](https://qz.com/india/1077222/indians-like-their-bots-feminine-polite-and-funny)
- Voice-agent vendor guidance for Indian businesses: use आप, not तुम, and avoid overly casual language — [edesy docs](https://edesy.in/docs/voice-agent/languages/hindi.md)
- In a ServiceNow India CX survey, 48% named lack of empathy as their top service frustration — [Business Today 2026](https://www.businesstoday.in/technology/news/story/servicenow-report-reveals-how-speed-empathy-and-ai-are-transforming-customer-experience-in-india-519325-2026-03-05)

### Inferences
- Use "aap" for parents and for under-18 students alike. "Tum" to a student risks sounding like a teacher talking down, and parents may listen in on the speaker. With students, warmth can come from word choice instead: "Bilkul, main help karti hoon".
- Use "ji" sparingly ("haan ji", "ji, bilkul") as a natural softener. Repeating "sir/ma'am" every sentence sounds call-centre and fake. In English, one "sir/ma'am" at most, or none. Avoid gendering the user by guessing (she can't know if the speaker is a parent or student, father or mother).
- She should speak in the feminine first person ("main batati hoon", "karti hoon"), since the persona is "she".
- Avoid ornate courtesy ("aapki seva mein hazir hoon", "kripya pratiksha karein"). It is the "posh/serious" register users dislike.
- Humour is acceptable in small talk but not around fees, rejection or cutoffs.

### Gaps
- No 2021+ Indian study found specifically on how teens versus parents react to aap/tum from a bot. The recommendation is inferred from Alexa's design and general norms.

## Reactions to bots in customer service and the human/counsellor handoff

### Takeaway
Indian users tolerate bots for routine questions but get frustrated when bots fail on complex ones or trap them. They expect an obvious route to a human. In admissions, that human is a counsellor callback, and promptness matters.

### Cited Findings
- 79% of about 1,000 Indian respondents preferred a human. Complex requests were the top complaint, and half felt "forced" to talk to a chatbot (2017, dated) — [Business Standard](https://business-standard.com/article/current-affairs/four-out-of-five-customers-prefer-human-over-bots-study-117091201118_1.html)
- 43% of Indian online shoppers named ineffective chatbot help as their top frustration. Respondents wanted a hybrid of bots for routine queries and humans for complex ones — [India Retailing / Kapture CX, Dec 2024](https://www.indiaretailing.com/2024/12/06/43-of-online-shoppers-frustrated)
- 36% were frustrated at being transferred around. Yet 80% prefer self-service before speaking to a representative — [Business Today / ServiceNow 2026](https://www.businesstoday.in/technology/news/story/servicenow-report-reveals-how-speed-empathy-and-ai-are-transforming-customer-experience-in-india-519325-2026-03-05)
- Admissions vendors: without automation, only 15–25% of leads get a counsellor call within 24 hours. Hot leads are handed to counsellors with a pre-call brief, and full counselling often needs 30–45 minute human calls (vendor claims) — [Caller Digital](https://caller.digital/blog/voice-ai-edtech-admission-enrollment-india); [Syrow](https://www.syrow.com/ai-human-support-for-hpu-b-ed-cet-coaching-admissions/amp/)

### Inferences
- Wording should never hide the human route. When a question goes beyond what the site says (a specific scholarship case, a seat guarantee, a refund dispute), she should say so plainly and offer the callback in the same turn. For example: "Iska exact jawab counsellor hi de payenge. Kya main aapke liye callback request kar doon?"
- Don't promise call times she can't guarantee ("5 minute mein call aayega").
- Don't pretend to be human. Indian users already feel "forced" onto bots, and a discovered pretence would likely worsen that.

### Gaps
- No independent data on Indian parents' expected counsellor callback time. The figures above come from vendors.

## How admissions conversations go: questions, anxieties, parents asking for children

### Takeaway
Real questions cluster around total cost (fees, hostel, deposits, refunds), cutoffs and the chance of getting in, hostel availability, and placements. They are often asked anxiously and often by or for a parent. Answers should give concrete figures from the site, say what is uncertain, and point to the official source.

### Cited Findings
- Common Careers360 Q&A topics: whether hostel fees are paid at counselling, total fees at seat acceptance, whether fee structures are shown during counselling, and hostel eligibility (e.g., Hindu College does not give hostel to local students). Many posts open with "sir" and "please tell me early", which shows urgency and deference — [Careers360](https://www.careers360.com/question-what-is-total-fee-counsellingseat-accept-admission-and-other-fee-accept-hostel-please-tell-me-earlyplease-detail-discuss/amp); [Careers360 hostel](https://www.careers360.com/question-what-is-the-criteria-for-hostel-in-hindu-college-in-ug-ba-hon); [Careers360 fees](https://www.careers360.com/question-in-all-india-counseling-did-they-display-fee-structure-of-all-colleges-or-not-and-how-we-get-to-know-about-the-college-fee-while-selection/amp)
- Hostel seats are limited and "allotted in order of merit". Refunds come after processing deductions, depending on the withdrawal date — [JIIT counselling instructions](https://www.jiit.ac.in/sites/default/files/Instructions%20Counselling%20Process.pdf)
- Parents should total all costs: tuition, hostel, security deposit and bond. They should verify fees, cutoffs, recognition and seat availability with the official authority — [MBBS Council: difficulties parents face](https://mbbscouncil.com/difficulties-parent-face-during-counselling/amp/)
- Admissions bots handle fee reminders and parent communication, often in Hindi — [BotSense 2026](https://botsenseio.blogspot.com/2026/04/httpsbotsense.ioai-calling-software-indiaeducation.html)

### Inferences
- Framing for reassurance: give a direct number first, then the caveat ("Pichhle saal cutoff around X tha. Is saal ka official list aane par confirm hoga."). Never give false certainty about admission chances.
- When a parent says "mere bete/beti ke liye", address the parent and refer to the child in third person. Don't switch to addressing the child.
- Phrases like "don't worry" or "tension mat lijiye", said without information, likely feel dismissive. Reassure by giving facts and next steps.
- Avoid judgement about marks or rank ("aapka score kam hai"). Use neutral framing ("is rank par ye options dekh sakte hain").

### Gaps
- Searches of r/Indian_Academia and r/india yielded no usable threads within the call budget.
- No research found on how under-18 applicants specifically react to bot tone.

## Saying numbers and dates in Indian format

### Takeaway
Read money in lakh/crore, never million, and parse Indian digit grouping (₹1,10,000 is "ek lakh das hazaar" or "one lakh ten thousand").

### Cited Findings
- 1 lakh = 100,000 and 1 crore = 10,000,000. Grouping places commas at the thousand, lakh and crore positions (3,00,00,000) — [Wikipedia: Indian numbering system](https://en.wikipedia.org/wiki/Indian_numbering_system)
- The CLDR hi-Latn locale formats compact numbers in lakh/crore form, e.g., "1.5 lakh crore" — [Unicode CLDR](https://www.unicode.org/cldr/charts/49/verify/numbers/hi_Latn.html)
- Spoken Indian amounts follow the pattern "four crore fifty lakh seventy-five thousand two hundred twelve rupees" — [gitbook example](https://wisdom.gitbook.io/gyan/javascript/how-to-convert-numbers-to-words-in-the-indian-numbering-system-using-javascript)
- Mixing lakh and crore figures in one comparison is a common source of misreading — [best-calculators](https://best-calculators.com/math-conversion/crore-to-lakh-calculator/)

### Inferences
- Round amounts when speaking ("lagbhag 1.2 lakh per year") and offer the exact figure on screen. Always state the unit and period (per year, per semester, total course).
- Speak dates day-month ("15 June"), in line with Indian DD/MM convention. Say "June" rather than the Hindi month name even in Hindi, since English month names are the norm in Hinglish. This is an inference without a citation.

### Gaps
- No source found on user preference for "lakh" versus "hundred thousand" in English replies, or on the Hindi versus English month-name choice.
