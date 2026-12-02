# Trust Psychology of AI Assistants: how wording shapes trust, competence and feeling

Scope (per user note): language only, meaning the wording and framing of her answers and what users feel and conclude because of them. Voice delivery and latency are out of scope.

## 1. Trust calibration: hedges, confidence statements, source attribution, transparent action

### Takeaway
A first-person hedge ("I'm not sure, but...") lowers how much users agree with an answer but makes their final decisions more accurate. Citing a source raises trust even when the source is irrelevant, so attribution is persuasive but can mislead. For an agent the aim is calibrated trust: hedge only when actually unsure, and cite only the page that really supports the answer.

### Cited Findings
- Kim et al. 2024 (FAccT; preregistered, N=404, medical Q&A with a fictional LLM search engine). First-person uncertainty ("I'm not sure, but...") lowered user confidence in and agreement with the AI's answers, but raised task accuracy because it reduced (did not eliminate) over-reliance on wrong answers. General-perspective hedging ("It's unclear, but...") showed similar effects that were weaker and not significant. — [arXiv 2405.00623](https://ar5iv.labs.arxiv.org/html/2405.00623); [Microsoft Research](https://www.microsoft.com/en-us/research/?p=1030965)
- Ding, Facciani et al. 2025 ("Citations and Trust in LLM Generated Responses", AAAI; about 303 Prolific participants, per a secondary summary). Answers with 0, 1 or 5 citations that were either relevant or random. Having citations at all raised trust, even random ones. Random citations were trusted less than valid ones. Trust fell when participants actually checked the citations. — [summary](https://www.themoonlight.io/en/review/citations-and-trust-in-llm-generated-responses); [co-author post](https://matthewfacciani.substack.com/p/does-it-matter-if-an-ai-chatbot-cites); arXiv 2501.01303. The N comes from a secondary source and is unverified.
- Microsoft's Human-AI Interaction Guidelines include "make clear how well the system can do what it can do," "make clear why the system did what it did," and "support efficient correction." — [Microsoft Research, Amershi et al. CHI 2019](https://www.microsoft.com/en-us/research/publication/guidelines-for-human-ai-interaction/)
- Google's People + AI Guidebook treats explainability and trust as calibration: show confidence and the reasons behind outputs so users neither over-trust nor under-trust. — [PAIR Guidebook](https://pair.withgoogle.com/guidebook/)

### Inferences
- "It says on the fees page that..." is likely to raise trust, and it holds up if the user checks only when the page really says that. Attributing to the wrong page is worse than giving no attribution, because the drop in trust happens exactly when the user checks.
- Use the first person ("I'm not certain, but the admissions page suggests...") for real uncertainty. It is the form that measurably reduced over-reliance. Hedging every answer would probably erode perceived competence (see section 2), so hedges should track actual confidence.
- Narrating actions ("I'm opening the pricing page now") fits the HAX guidance "make clear why the system did what it did." I found no wording-level experiment that tests action narration directly.

### Gaps
- I found no study that tests repeated or blanket hedging against selective hedging for perceived competence.
- I found no study specific to spoken source attribution in a voice agent.

## 2. Anthropomorphism, politeness, flattery/sycophancy, apologies and empathy (CASA, warmth/competence)

### Takeaway
People respond socially to computers (CASA), so politeness and apology wording matters. Apologies that explain the cause restore trust best. Empathic wording helps mainly with socially loaded errors. Human-like cues raise warmth and forgiveness but can dilute perceived competence in task-focused service. Flattery and agreement are liked in the moment but lower behavioural reliance when they are obvious.

### Cited Findings
- CASA: people apply overlearned social scripts such as politeness and reciprocity to computers. For example, they rate a computer's performance more positively when that same computer asks them. — [Nass, Steuer & Tauber CHI 1994 / Media Equation overview](https://en.wikipedia.org/wiki/The_Media_Equation); [Nass & Moon review](https://www.bibsonomy.org/bibtex/210b09e9c317f73d10a590095578c2a77/mortimer_m8)
- Ashktorab et al. 2025 ("Who's Sorry Now"; preregistered within-subjects, N=162). Rote ("Sorry for the error"), explanatory (why it happened) and empathic apologies from LLM chatbots were compared across bias, fabrication and hallucination errors. Explanatory apologies restored the most trust overall. Empathic apologies won only for bias-related errors. No apology type was preferred for hallucinations. The authors propose "error–apology calibration." — [arXiv 2507.02745](https://arxiv.org/html/2507.02745v1)
- Choi, Mattila & Bolton 2021 (Journal of Service Research). Humanoid service robots are seen as warmer but not more competent. Failures by humanoids hurt satisfaction more. A sincere apology restored warmth only when it came from a humanoid. — [Penn State record](https://pure.psu.edu/en/publications/to-err-is-human-oid-how-do-consumers-react-to-robot-service-failu/)
- Cao, Li & Jiang 2024 (Telematics & Informatics; N=580). Highly anthropomorphic chatbots were forgiven more for errors, through lower perceived severity and more blame placed on the user. — [CityU](https://scholars.cityu.edu.hk/en/publications/when-chatbots-make-errors-cognitive-and-affective-pathways-to-und/)
- Hu, Acikgoz & Yu 2025 (Psychology & Marketing). Emotional and physical anthropomorphic cues signal warmth, and autonomous cues signal competence. Warmth cues can weaken competence-driven benefits in utilitarian service. — [record](https://www.citedrive.com/en/discovery/the-physical-emotional-and-autonomous-anthropomorphism-of-service-chatbots/)
- A KTU study applying the Stereotype Content Model found that competence traits in a chatbot's verbal expression were more positively linked to trust than warmth traits. — [KTU](https://epubl.ktu.edu/object/elaba:235117774/index.html)
- Carro et al. 2024 ("Flattering to Deceive"; N=100). Users followed a standard ChatGPT 94% of the time but a deliberately sycophantic GPT only 58% of the time, and self-reported trust also fell. The authors caution that the sycophancy was exaggerated. — [arXiv 2412.02802](https://arxiv.org/html/2412.02802v1)
- Cheng et al. (Stanford, Science; 3 preregistered experiments, N=2,405). Sycophantic responses were preferred, rated higher quality and trusted more, but they made users less willing to repair conflicts and more convinced they were right. — [EBSCO record](https://www.ebsco.com/articles/social-sciences-and-humanities/b97e12e3-f8f7-57bb-b906-7956732ee30e/sycophantic-ai-decreases-prosocial-intentions-and-promotes-dependence)

### Inferences
- The two sycophancy studies tension rather than conflict. Subtle agreement is liked and trusted (Cheng), while obvious flattery is detected and lowers reliance (Carro). For a website agent the risk is that agreeing with a user's wrong assumption ("Yes, it's free!") wins short-term liking and then fails badly when the fee appears.
- Her default register should signal competence (specific, factual, action-oriented), with warmth in light touches. For a task error, the apology should be explanatory: "Sorry, I opened the wrong page. I misheard 'fees' as 'features'. Opening fees now." Generic "Sorry for the inconvenience" is the weakest kind.

### Gaps
- Most anthropomorphism studies vary avatars or robots, not just wording. Evidence on purely verbal warmth cues is thin.
- I found no study on how often apologies can be repeated before they backfire.

## 3. Agency and control: autonomy, the IKEA/effort effect, handing control back

### Takeaway
People accept imperfect automated agents much more readily when they keep some control, even a token amount. Wording that offers a choice or confirms before consequential steps keeps users feeling in charge.

### Cited Findings
- Dietvorst, Simmons & Massey 2018 (Management Science). Participants were considerably more likely to use an imperfect algorithm if they could modify its output. This held even when the modifications allowed were severely restricted and was insensitive to how large they were. Modifiability also increased satisfaction, tolerance of errors and belief that the algorithm was superior. — [Penn repository](https://repository.upenn.edu/marketing_papers/389); [PDF](https://marketing.wharton.upenn.edu/wp-content/uploads/2020/07/Dietvorst-Overcoming-Algorithm-Aversion.pdf)
- HAX guidelines: "support efficient invocation, dismissal and correction" and "scope services when in doubt" (ask or disambiguate rather than act). — [Microsoft Research](https://www.microsoft.com/en-us/research/publication/guidelines-for-human-ai-interaction/)

### Inferences
- Wording that leaves a small choice ("I can open the fee table or just read the total. Which do you prefer?") or a veto ("Opening checkout now. Say stop if not") probably triggers the same "slight control" effect.
- Ask for confirmation in proportion to consequence. Navigation can just be narrated, while form submits and payments need an explicit yes.

### Gaps
- I found no source here on the IKEA effect or effort heuristic applied to AI agents. Not researched in this pass.
- I found no study that quantifies the autonomy level at which users feel out of control in web agents.

## 4. Delight, word of mouth vs abandonment; error recovery paradox

### Takeaway
A well-handled failure can raise satisfaction (the service recovery paradox), but per meta-analysis it does not reliably raise repurchase intent or word of mouth. Recovery limits damage and does not reliably create delight.

### Cited Findings
- de Matos, Henrique & Rossi 2007 (Journal of Service Research meta-analysis, reportedly 21 studies). The recovery paradox has a significant positive effect on satisfaction but non-significant effects on repurchase intention, word of mouth and image. The effect is moderated by study design and service type. — [Ulisboa record](https://cegist.tecnico.ulisboa.pt/bibcite/reference/2880); DOI 10.1177/1094670507303012
- Darwesh et al. 2025 (secondary report). Emotion-sensitive LLM chatbots were rated more trustworthy and competent even though issue resolution was unchanged. — via [Ashktorab related work / search summary](https://arxiv.org/html/2507.02745v1). Weak and unverified.

### Inferences
- Do not plan on errors plus apologies producing fans. Avoiding the wrong fee matters more than recovering from it gracefully.

### Gaps
- Peak-end rule (Kahneman et al. 1993): I did not fetch a source for it in this pass, so whether a strong closing line ("Done, your demo is booked for Tuesday") lifts overall evaluations is unverified here.
- I found no assistant-specific research on what drives word of mouth.

## 5. After one bad experience: algorithm aversion

### Takeaway
After seeing an algorithm make a mistake, people abandon it faster than they would abandon a human who made the same mistake, even when the algorithm is better overall. One wrong fee can cost disproportionate trust. Giving users control and explaining the cause are the best-evidenced mitigations.

### Cited Findings
- Dietvorst, Simmons & Massey 2015 (JEP: General; 5 studies). Participants who saw an algorithm forecast and err lost confidence in it more quickly than in a human making the same errors, and chose an inferior human forecaster instead. — [Penn repository](https://repository.upenn.edu/fnce_papers/58); [PDF](https://faculty.wharton.upenn.edu/wp-content/uploads/2016/11/20-Dietvorst-Simmons-Massey-2015.pdf). Per-study Ns were not extracted in this pass.
- MIT IDE follow-up: the degree of aversion scales with the size of the error. — [MIT IDE](https://ide.mit.edu/research/understanding-algorithm-aversion-when-do-people-abandon-ais-when-they-see-them-err/)
- Mitigation: modifiability reduces aversion and raises tolerance of errors (Dietvorst 2018, above). Explanatory apologies restore trust best (Ashktorab 2025, above).

### Inferences
- High-stakes facts like fees and prices are where a single error matters most, because the aversion effect is likely largest for big errors. She should source-attribute or hedge on these and never guess.
- After an error, an explanatory apology combined with an offer of control ("want me to read it straight from the page?") is the best-supported combination for repair.

### Gaps
- Per-study sample sizes for Dietvorst 2015 were not extracted.
- I found no longitudinal data on how many correct interactions it takes to rebuild trust after one error with a conversational agent.
