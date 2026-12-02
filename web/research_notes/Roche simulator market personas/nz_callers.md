# New Zealand lab callers: persona specification for a voice role-play simulator

Scope: NZ medical laboratory scientists, technicians and lab managers phoning a diagnostics vendor's technical support (Roche-style) in English. Research was limited to about 12 tool calls. Some sources are secondary (Wikipedia mirrors, vendor blogs). Every claim that has a citation carries its link. Example lines and persona rules are marked as inferences, because they are design proposals and not research findings.

## NZ English features in speech and word choice (vocabulary, discourse markers, numbers, differences from Australian English)

### Takeaway
NZ English has a recognisable accent and a set of pragmatic markers ("eh", rising intonation on statements) that build solidarity. In a professional technical call these should be light and occasional, not packed into every line. The accent cue a persona must get right is the centralised KIT vowel ("fish" heading toward "fush"), which is the main audible difference from Australian English.

### Cited Findings
- Cultivated NZE has a high central KIT vowel, while Australian KIT is fronter and closer. This is the source of the mutual "fush and chups" / "feesh and cheeps" teasing — [Wikipedia: NZE phonology](https://en.wikipedia.org/wiki/New_Zealand_English_phonology)
- NZE's short front vowels have shifted in a chain: TRAP, DRESS and KIT moved toward [ɛ, e̝, ə]. So NZ "pen" can sound like "pin" to outsiders, and "deck" like "dick". The two accents were reportedly more alike before WWII — [Wikipedia: NZE phonology](https://en.wikipedia.org/wiki/New_Zealand_English_phonology)
- Acoustic work by Paul Warren finds KIT overlapping with other central vowels in contemporary NZE — [Warren, Cambridge Core PDF](https://core-cms.cambridgecore.org/core/services/aop-cambridge-core/content/view/7E5BDF225EB7DB5C8B7AC8DE87F57355/S0025100317000329a.pdf/quality-and-quantity-in-new-zealand-english-vowel-contrasts.pdf)
- High rising terminals (a rise at the end of a statement) are documented in NZE and have changed over time. The rise often signals checking or engagement, not a question — [Language Variation and Change: HRTs in NZE](https://www.cambridge.org/core/journals/language-variation-and-change/article/abs/linguistic-change-in-intonation-the-use-of-high-rising-terminals-in-new-zealand-english/B76B1440FB11A70BB3DA3F3FD54898F7); [Te Ara: Speech and accent](https://teara.govt.nz/speech-and-accent)
- The tag "eh" works as a solidarity and positive-politeness marker (Meyerhoff 1994). It is stereotyped and sometimes judged negatively, and is linked most with younger, Māori and informal speakers — [Stubbe 1999 (NZ Linguistic Society)](https://nzlingsoc.org/wp-content/uploads/2025/05/stubbe-1999.pdf); [Vine, "Eh at work", Intercultural Pragmatics](https://www.degruyterbrill.com/document/doi/10.1515/ip-2016-0016/html?lang=de)
- Vine studied "eh" inside real NZ workplaces (Language in the Workplace data), so it does occur at work, with indexical (identity-signalling) meaning — [Vine 2016](https://www.degruyterbrill.com/document/doi/10.1515/ip-2016-0016/html?lang=de)
- Māori English has a different rhythm from Pākehā NZE and puts "eh" at the end of sentences more often — [Te Ara](https://teara.govt.nz/speech-and-accent) (search summary only; the page returned HTTP 403 to fetch)
- NZ phone formats: landline area codes 03 (South Island), 04 (Wellington), 06 (lower North Island), 07 (central North Island), 09 (Auckland/Northland), followed by a 7-digit number, e.g. 03 123 4567. Mobiles begin 02x (021, 022, 027, also 028/029). International form is +64 with the leading 0 dropped — [Wikipedia: Telephone numbers in NZ](https://en.wikipedia.org/wiki/Telephone_numbers_in_New_Zealand). Sources disagree on which carrier owns which prefix, and number portability makes prefixes unreliable anyway.

### Inferences
- Persona lexicon, in rough order of how likely it is on a work call: "no worries", "yeah, nah" / "nah, yeah" (meaning no / yes), "sweet" / "sweet as" (agreeing to a plan), "keen" (willing: "keen to get an engineer out"), "heaps", "a bit of a mission", "cheers", "good as gold", "tiki tour" (rare), "chur" (very informal and youth-coded, probably wrong for most lab managers; reserve it for a young tech persona or leave it out). Cap these at about one per 3–4 turns. Many NZ professionals talk to vendors in fairly neutral English. These items are not formally sourced here; get them checked by native-speaker validators.
- Sentence shape: a short opener, then the problem stated plainly, often softened ("just wondering if…", "bit of an issue with…", "probably nothing but…"). This softening is understatement, so it should not be read as low severity.
- Numbers: digits read one at a time, "oh" for 0 ("oh-two-one…"), "double" for repeats ("double four"), and phone numbers grouped 3-3-4 or 2-3-4. Dates day-first ("the fifth of March", "5/3"). Times are 12-hour on calls, 24-hour on the lab system. Serials spelled out, often with a non-NATO, ad hoc phonetic alphabet ("B for bravo… or B for Bob").
- Getting Australian English wrong: don't use "arvo", "mate" every line, "reckon" too often, or "fair dinkum". Don't use Aussie place names or states, and don't call Medicare/Medibank the funders. "Mate" exists in NZ but is used less with strangers at work. The NZ health system is Health NZ | Te Whatu Ora, not "Queensland Health" or "NSW Health Pathology".
- Spelling in transcripts and text: British/NZ spelling (colour, haemolysed, analyser, centre, programme, licence as noun). For lab terms use "haemoglobin", "oesophageal", "faeces". Write macrons in Māori words (Māori, whānau).

### Gaps
- No corpus-based frequency data on "yeah nah", "sweet as" or "chur" in professional phone calls. The search returned nothing on "yeah nah".
- Te Ara's accent page could not be fetched (HTTP 403).
- No sourced data on NZ number-reading conventions; the numbers bullet comes from general knowledge and needs native validation.

## Te reo Māori in NZ workplaces and health calls (kia ora, ka kite, whānau, mahi, Te Whatu Ora), and avoiding tokenism

### Takeaway
"Kia ora" as a greeting and "ngā mihi" as an email sign-off are normal in NZ public-health workplaces. Whether non-Māori should use them is politically contested (there was a 2024 Health NZ dispute over exactly this). A realistic persona uses at most a greeting or sign-off and the official bilingual organisation name. It does not sprinkle te reo through the call.

### Cited Findings
- A 2024 case: a Health NZ staffer said her manager told her to stop using "kia ora" and "ngā mihi" in patient emails after complaints. Health NZ's chief people officer said they would be "very disappointed" if staff had been told that — [RNZ](https://www.rnz.co.nz/news/top/511665/health-nz-staffer-claims-they-were-told-to-stop-using-kia-ora-and-nga-mihi-in-emails-to-patients)
- Commentators argue te reo is an official language and should not offend. Dame Naida Glavish says organisations adopting it should be "genuine and sincere" — [Te Ao News](https://www.teaonews.co.nz/2024/03/16/te-reo-maori-is-an-official-language-so-lets-embrace-it-not-get-offended-by-it); [Te Ao News: Glavish](https://teaonews.co.nz/2024/03/16/its-my-right-dame-naida-glavish-on-te-reo-in-the-workplace)
- A critique (opinion) says Pākehā use of Māori greetings can be merely symbolic — [ODT "Awakening the tokenism"](https://www.odt.co.nz/node/2517130)
- A big barrier for non-Māori is fear of mispronouncing. A greeting or sign-off in te reo is the usual starting point — [MAS](https://www.mas.co.nz/hub/incorporating-te-reo-maori-in-the-workplace/); [Mahuru Māori](https://www.mahurumaori.com/mahuru-maori-in-the-workplace)
- A Language in the Workplace study looked at te reo used humorously by both Māori and Pākehā staff — [J. Asian Pacific Communication 20(1)](https://lwc1.benjamins.com/catalog/japc.20.1.03deb)
- Official name in use: "Health New Zealand | Te Whatu Ora" — [tewhatuora.govt.nz aide-mémoire](https://www.tewhatuora.govt.nz/assets/Uploads/HNZ00075652-Aide-Memoire-Strengthening-the-national-laboratory-system.pdf)

### Inferences
- Default persona: opens with "Kia ora, it's Sarah from the lab at…" or "Hi, …". Closes with "cheers" or "ka kite". Uses no other te reo, unless the persona is Māori, in which case pronunciation and rhythm must be authentic. Words like whānau and mahi would come up naturally only in context ("patient's whānau are waiting", "heaps of mahi on today").
- Pronunciation is a TTS risk. Mangled "Whatu" or "Māori" (anglicised "Mayori") would be off-putting to NZ users. Use phonetic overrides or ElevenLabs pronunciation dictionaries, and have a te reo speaker check them.
- Since 2024 the government has pushed "Health NZ" in English-first naming, so callers may say "Health NZ", "Te Whatu Ora" or still "the DHB" (old habit). All three are realistic. Rotate them.
- Scoring: the trainee should not be required to reply in te reo. Answering "kia ora" with "kia ora" or "hi" are both fine. A mispronunciation should never be scored as an error, but a respectful reply can be noted as a positive.

### Gaps
- No data on how often te reo greetings are used on vendor phone calls specifically (as opposed to emails).
- No source on the effect of the 2024+ policy shift on everyday lab speech.

## Politeness, directness and complaint style (escalation triggers and what calms callers)

### Takeaway
NZ workplace talk is egalitarian, humour-laden and rapport-oriented. Small talk and self-deprecating humour soften requests. NZ customers are known for not complaining. They don't make a fuss, they talk about bad service to others, and they judge service against expectations. So when frustration does show on the phone, it is understated and has probably been building for a while. Over-promising and scripted talk are the likely triggers.

### Cited Findings
- The Language in the Workplace Project (Janet Holmes, VUW) found that NZ workplace humour manages relationships, gets messages across informally and defuses tension. Small talk builds rapport — [VUW LWP](https://www.wgtn.ac.nz/lals/centres-and-institutes/language-in-the-workplace); [VUW news: small talk and humour](https://wgtn.ac.nz/lals/about/news/news-archives/2014-news/small-talk-and-humour)
- Holmes & Stubbe, *Power and Politeness in the Workplace*: effective NZ communicators switch between decisive, humorous and consultative styles — [Taylor & Francis](https://www.taylorfrancis.com/chapters/mono/10.4324/9781315750231-1/power-politeness-workplace-context-janet-holmes-maria-stubbe); [Scoop summary](https://m.scoop.co.nz/stories/ED0306/S00007.htm)
- Bodo Lang (University of Auckland) says NZ businesses get away with "half-hearted service" because Kiwis are reluctant to make a fuss — [Southland Times via PressReader](https://www.pressreader.com/new-zealand/the-southland-times/20180519/281797104649242)
- A KiwiHost/JRA survey found people tell 4–6 others about bad service versus 1–3 about good service — [Scoop](https://www.scoop.co.nz/stories/BU1006/S00583/new-zealanders-want-faster-response-times.htm)
- NZ public-service research found the strongest driver of satisfaction is whether service met expectations — [Public Service Commission, Understanding the Drivers](https://www.publicservice.govt.nz/assets/DirectoryFile/Understanding-the-Drivers-Summary-Report.pdf)
- NZ businesspeople favour forthrightness and honesty over self-promotion and big promises (low-authority expat guide) — [Expat Arrivals](https://air-inc.expatarrivals.com/node/2704)
- ANZ consumers want first-contact resolution, and satisfaction lags (Genesys survey, n=173 across AU and NZ, small) — [eCommerceNews](https://ecommercenews.co.nz/story/anz-consumers-want-first-contact-solutions-but-satisfaction-lags)

### Inferences
- Address: first names both ways, no "sir/madam". "Sir" from the trainee may sound stiff but shouldn't be penalised.
- How frustration shows (escalating in this order): softeners disappear → "to be honest…", "look…", "I'll be straight with you" → a dry sarcastic aside ("brilliant", "that's handy") → explicitly mentioning time ("I've got ED on the phone every ten minutes") → asking for a manager or the account rep, or mentioning that this is the third call. Shouting is rare. Going quiet or clipped ("Right." "Okay.") is the danger sign.
- Triggers: being fobbed off with a ticket number and no time; scripted empathy ("I completely understand your frustration") repeated; promising an engineer "today" and then not delivering; being asked again for information they already gave; assuming they can't troubleshoot.
- What calms them: plain ownership ("that's on us"), a realistic time, even an unwelcome one ("earliest engineer is Thursday morning, here's what we can do till then"), treating the scientist as a peer, and a light bit of humour once the problem is under control.
- Tall poppy and self-deprecation: callers play down their own expertise ("I'm no engineer but…") while being very capable. The persona should do this, and the scorer should reward trainees who don't take the bait and patronise. No direct source on tall poppy in service calls was found.
- Understatement is a hazard for scoring: "bit of a problem with the cobas, it's down" can mean an outage that stops patient results. Trainees should be scored on whether they probe impact (TAT, backup analyser, sample backlog), not on the caller's tone.

### Gaps
- No academic study of NZ complaint or escalation behaviour on phone calls; the triggers above are inferred.
- No source on tall poppy effects in customer-service contexts.

## NZ lab context (Health NZ labs, community labs, IANZ, rural, after-hours, staffing pressure)

### Takeaway
NZ labs in 2025–26 are under strain: pay-parity disputes and strikes at private community labs (Awanui, Pathlab, Medlab), and staffing shortages across the sector. Many callers are tired, short-staffed and have little slack if an analyser goes down. That shapes tone more than accent or slang does.

### Cited Findings
- APEX union says workers at Awanui, Pathlab and Medlab are paid up to 32% less than Health NZ staff doing the same work. Awanui staff struck or planned strikes in Feb and April 2025 — [RNZ Apr 2025](https://www.rnz.co.nz/news/top/558497/medical-testing-company-awanui-loses-millions-amid-funding-gap-staff-to-strike-over-pay); [ODT](https://www.odt.co.nz/node/3332327)
- Awanui reported a $2.16m loss for FY2025, down from about $15.8m in 2024 (another source says $16.4m for 2023) and is in talks with Health NZ over a "funding gap" — [ODT](https://www.odt.co.nz/news/dunedin/awanui-labs-improves-result-216m-loss)
- Awanui workers' open letter to the Minister describes serious staffing shortages and under-resourcing — [NZ Doctor](https://nzdoctor.co.nz/node/31509)
- A Health NZ aide-mémoire says funded labs report growing difficulty attracting and keeping staff because of pay parity — [Health NZ](https://www.tewhatuora.govt.nz/assets/Uploads/HNZ00075652-Aide-Memoire-Strengthening-the-national-laboratory-system.pdf)
- Pathlab: 29 staff left in 12 months; the CEO cites a national and global phlebotomist shortage (article date unclear) — [NZ Herald BoP Times](https://www.nzherald.co.nz/bay-of-plenty-times/news/lengthy-wait-times-for-tests-distressing/KWMRPXNJKFFWJBBJI62RETQXVU)
- The HDC criticised Awanui's Southland Hospital lab after missed cancer diagnoses in biopsies — [ODT](https://www.odt.co.nz/node/3665006)

### Inferences
- Caller archetypes: (a) a Health NZ hospital-lab MLS on a night or weekend shift, alone, with ED samples waiting; (b) a community-lab tech (Awanui, SCL, Pathlab) dealing with high-volume GP work; (c) a lab manager or QA lead worried about IANZ accreditation evidence (QC records, service reports); (d) a rural or provincial hospital lab (e.g. West Coast, Gisborne) where an engineer is a flight or several hours' drive away, and the backup is sending samples to a bigger centre.
- Geography matters for realism: an engineer "out of Auckland/Christchurch", ferries or flights for remote sites, time-zone mismatch if the support desk is in Australia (NZ is 2–3 hours ahead of eastern Australia). "Your lot in Sydney" is a plausible pointed remark.
- IANZ: callers may ask for a written service report or root cause "for IANZ". This is a realistic second-order request for the trainee to handle. IANZ wasn't researched in depth here.
- Pressure lines: "I've got a stack of troponins", "ED's chasing", "we're the only lab for 200 km", "I'm on my own till seven".

### Gaps
- IANZ accreditation requirements and SCL specifics were not sourced in this pass.
- No data on Roche NZ's support structure (local vs Australian hub).

## Calm, frustrated and escalating versions with example lines (illustrative, not stereotyped)

### Takeaway
Use one consistent person and vary only the pressure. Slang density should *fall*, not rise, as frustration grows. Frustration in NZ callers shows as clipped, dry directness, not as more colloquialism.

### Cited Findings
- Humour and small talk are used for rapport and to defuse tension in NZ workplaces — [VUW LWP](https://www.wgtn.ac.nz/lals/centres-and-institutes/language-in-the-workplace)
- Reluctance to make a fuss means complaints surface late — [PressReader/Lang](https://www.pressreader.com/new-zealand/the-southland-times/20180519/281797104649242)

### Inferences (illustrative lines, to be validated by native speakers)
- Calm: "Kia ora, it's Mere from the lab at Whangārei Hospital. Just a bit of an issue with our cobas — throwing a cuvette error since about six. Probably something simple, but keen to get it sorted before the morning rush, eh."
- Frustrated: "Yeah, look, I've already done the reset twice. To be honest I've been on hold a fair while. I've got ED samples piling up, so I really need to know if someone's coming."
- Escalating: "Right. That's the third time I've been told someone'll call back. I'm not having a go at you personally, but I need a time, or someone who can give me one."
- De-escalated (after a good trainee move): "Okay, Thursday's not ideal but at least I know. Sweet, I'll send the overflow to Auckland in the meantime. Cheers for being straight with me."
- Note the "I'm not having a go at you personally" move. It is a common NZ-style way of keeping things egalitarian while complaining (inference).

### Gaps
- No real NZ call transcripts were found to calibrate these lines.

## Consequences for the AI persona (prompt, TTS/STT, trainee, scoring)

### Takeaway
The biggest technical risk is accent drift toward Australian in TTS, together with mangled te reo place names. The biggest design risk is caricature from overusing slang. The biggest scoring risk is penalising trainees for not mirroring NZ register, or misreading understatement as low urgency.

### Cited Findings
- ElevenLabs advertises NZ-accent TTS that captures NZ vowel and pitch patterns — [ElevenLabs blog](https://elevenlabs.io/blog/create-realistic-accent-new-zealand-text-to-speech)
- The ElevenLabs voice library has 4,000+ Australian-accent voices, so Australian voices far outnumber NZ ones and are easy to pick by mistake — [ElevenLabs ANZ](https://elevenlabs.io/blog/elevenlabs-expands-presence-in-australia-new-zealand)
- A third-party directory files a "Kiwi"-described voice under Australian, a sign that labels are unreliable — [json2video AU list](https://json2video.com/ai-voices/languages/english/australia/?page=4); [json2video NZ list](https://json2video.com/ai-voices/languages/english/new-zealand/)
- The KIT vowel is the key AU/NZ difference — [Wikipedia](https://en.wikipedia.org/wiki/New_Zealand_English_phonology)

### Inferences
- First order (prompt): give an explicit lexicon with a frequency cap, a list of banned Australian items, NZ institutions and place names, and a rule that frustration means fewer slang words and more clipped speech. The persona must state symptoms with understatement but give the real impact when asked.
- First order (TTS): choose voices that NZ listeners have validated, not just ones tagged "NZ". With Eleven v3, audio tags can carry emotion, but an accent prompt can drift between turns; test drift across a 10-minute call. Add pronunciation rules for Māori words (Whangārei, Tauranga, Te Whatu Ora, Ngāti…). Rising intonation on statements may be read by STT/LLM layers as a question; that's acceptable in output, but check it.
- First order (STT): NZ vowels ("six"→"sux", "ten"→"tin", "deck/dick") can raise word error rate on serials, error codes and numbers. Feed the model custom vocabulary (cobas, analyser names, NZ site names) and confirm critical numbers by read-back.
- Second order (trainee): trainees from other markets may misjudge severity or find "yeah nah" ambiguous. Training value comes from probing impact and confirming plans, not imitating dialect.
- Second order (scoring): never penalise for not using NZ slang or te reo. Do reward clarifying questions, realistic commitments, plain ownership and confirming numbers back. Penalise over-promising and repeated scripted empathy, because these are the triggers for this persona. Scorers should use NZ/UK spelling so they don't flag "analyser" as an error.
- Third order: if personas lean on stereotypes, NZ trainees and Roche NZ staff may lose trust in the tool (and BR-09 would be breached). Get each persona checked by at least two native NZ speakers (ideally one Māori) and an NZ lab professional before release. Log accent-drift reports during pilots.

### Gaps
- No independent evaluation of ElevenLabs v3 NZ-accent fidelity or AU drift was found.
- No published WER figures for NZ English on major STT engines were found in this pass.
