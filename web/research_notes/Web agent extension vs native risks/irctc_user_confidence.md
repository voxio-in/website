# IRCTC: user confidence and adversarial risk for a third-party voice web agent (extension)

Scope note: 7 web searches, no full-page fetches. Most sources are Indian news outlets that report Ministry or IRCTC statements; I did not read the primary IRCTC ToS text. Dated as of Nov 2026.

## 1. IRCTC rules and defenses: would our extension be treated as a Tatkal bot?

### Takeaway
IRCTC and the RPF treat "automation software" on the booking flow as illegal and act on it at scale: about 3 crore IDs deactivated in 2025, billions of bot requests blocked, and Section 143 cases against software developers. However, a Karnataka HC ruling says building a tool is not a s.143 offence unless someone procures and supplies tickets as a business. A user-driven, human-paced, consent-gated helper is legally different from a bot. Detection systems may not see that difference, though, especially during the Tatkal window.

### Cited Findings
- Aadhaar-authenticated users only for online Tatkal from 1 Jul 2025. OTP is required for counter and agent Tatkal from 15 Jul 2025 — [Business Standard](https://www.business-standard.com/india-news/aadhaar-verification-mandatory-irctc-tatkal-bookings-july-2025-125061101001_1.html); [FPJ](https://www.freepressjournal.in/india/indian-railways-makes-aadhaar-otp-verification-mandatory-for-tatkal-ticket-bookings-from-july-2025)
- Authorised agents are barred from the first 30 minutes of opening-day Tatkal (10:00–10:30 AC, 11:00–11:30 non-AC) — [FPJ](https://www.freepressjournal.in/amp/india/indian-railways-makes-aadhaar-otp-verification-mandatory-for-tatkal-ticket-bookings-from-july-2025); [The South First](https://thesouthfirst.com/news/from-1-july-aadhaar-authentication-mandatory-for-tatkal-bookings-on-irctc-website-and-app)
- Non-Aadhaar users must wait 3 days after registration before booking Tatkal, Premium Tatkal or ARP-opening tickets — [Angel One](https://www.angelone.in/news/stocks-share-market/irctc-deactivates-2-5-crore-user-ids-to-curb-ticketing-fraud-check-if-you-are-affected)
- About 2.5 crore IDs were deactivated by July 2025, rising to about 3.02–3.03 crore suspicious IDs in 2025. The Ministry says 60.43 billion malicious bot requests were blocked. Reports say up to 50% of logins in the first minutes of Tatkal are bots — [Business Standard](https://www.business-standard.com/india-news/irctc-blocks-25-million-user-ids-reason-ticket-fraud-prevention-125072600601_1.html); [Millennium Post](https://www.millenniumpost.in/big-stories/irctc-deactivates-302-cr-suspicious-user-ids-in-less-than-12-months-639567); [NewKerala](https://www.newkerala.com/news/a/train-tickets-over-crore-suspicious-user-ids-deactivated-303.htm). These are aggregators, so the bot-share figure is less certain.
- CAPTCHA is used at registration, login and booking specifically against automation software. There are per-ID limits (for example, 2 tickets per user ID between 08:00 and 10:00 for ARP). The parliamentary record names "scripting software" — [TaxHeal / Ministry reply](https://www.taxheal.com/railway-steps-on-irctc-website-to-control-ticket-booking.html); [Rajya Sabha PQ 259, Feb 2023](https://rsdebate.nic.in/bitstream/123456789/739637/1/PQ_259_03022023_U295_p382_p385.pdf)
- Agent declarations forbid "illegal software automating the bookings through IRCTC web portal". The penalty is criminal proceedings plus deregistration — [Scribd agent declaration](https://www.scribd.com/document/87067708/Agent-Declaration)
- RPF enforcement:
  - The 2020 crackdown caught about 60 illegal agents using software such as "MAC", and the developer was arrested — [Business Standard/PTI](https://www.business-standard.com/article/pti-stories/railways-roots-out-illegal-softwares-more-tatkal-tickets-for-passengers-now-120021801077_1.html)
  - An IIT alumnus was arrested under s.143(2) over the "Super Tatkal" Play Store app — [Inc42](https://inc42.com/buzz/iit-grads-faster-rail-ticket-booking-app-puts-him-behind-bars); [RailPost](https://www.railpost.in/?p=14055)
- The Karnataka HC quashed the s.143 case against the developer of "Tatkalforsure". It found no evidence of procuring or supplying tickets as a business — [Verdictum](https://verdictum.in/court-updates/high-courts/karnataka-high-court-gaurav-dahake-v-union-of-india-proceedings-section143-railways-act-software-developer-tatkalforsure-1550554); [LiveLaw PDF](https://livelaw.in/pdf_upload/crlp2926-24-03-09-2024-559786.pdf)
- A 2015 report described touts' speed software bypassing CAPTCHA at about 128 tickets per minute — [DNA](https://www.dnaindia.com/mumbai/report-railways-only-one-ticket-per-login-rule-to-trip-speed-software-touts-2071961)

### Inferences
- The legal line falls between a business of procuring tickets for others and a person booking their own ticket with an assistive tool. Voxio should stay clearly on the personal side:
  - one user, their own account
  - no commission
  - no multi-account use
  - no ticket resale features
- The technical line is behavioural. IRCTC's detection keys on speed, form-fill timing, CAPTCHA bypass, and many IDs per device or IP. An agent that fills passenger forms in milliseconds at 10:00:01 looks like a bot even if it is legal. It could get the user's ID deactivated, which is the user's worst outcome.
- "Tatkal helper" marketing would put us in the same category as the software IRCTC hunts. Never advertise speed or Tatkal success.

### Gaps
- I did not read the current IRCTC ToS or user agreement text, so I can't confirm whether it explicitly bans browser extensions or assistive automation. Read irctc.co.in's terms page before launch.
- I found no case of IRCTC acting against an accessibility or assistive extension.
- I don't know whether detection uses client-side fingerprinting that would spot injected scripts.

## 2. UX pain points a voice helper could genuinely solve

### Takeaway
The real pain is concentrated in Tatkal crashes, "money deducted, no ticket", and refund/TDR confusion. These are IRCTC-side failures that a helper cannot fix, but it can explain them and guide the user through them. I found no hard data on first-time or elderly users specifically.

### Cited Findings
- Survey (Business Standard, Jun 2025): 7 in 10 say Tatkal tickets sell out within 1 minute, and only 4 in 10 trust IRCTC — [Business Standard](https://www.business-standard.com/amp/india-news/irctc-tatkal-ticketing-error-indian-railways-agents-125060200354_1.html)
- Users report outages and repeated errors during Tatkal hours on both the website and the app — [The News Minute](https://www.thenewsminute.com/news/irctc-ticketing-services-down-website-and-app-users-complain-180147); [LatestLY](https://www.latestly.com/india/irctc-down-indian-railway-website-and-app-hit-by-technical-glitches-during-tatkal-ticket-booking-hours-netizens-complain-on-social-media-7248917.html)
- In consumer complaints, money is debited and shown as "SETTLED" but no PNR is generated, sometimes multiple times — [ConsumerComplaints.in](https://www.consumercomplaints.in/indian-railway-catering-tourism-corporation-irctc-complaint-regarding-failed-tatkal-booking-and-payment-deduction-multiple-times-c3539528)
- Refund timelines are confusing: guides say failed-transaction refunds take 5–7 working days, but TDR takes 15–60 days. Advice is to check Booked Ticket History before retrying, and the helpline is 14646 — [CitizenNest](https://www.citizennest.com/guide/irctc-payment-deducted-ticket-not-booked-fix) (commercial guide, low authority)
- The Minister reports 99.98% website uptime for Apr–Oct 2025, which contrasts with users' peak-hour experience — [FPJ](https://www.freepressjournal.in/amp/tech/9998-uptime-for-irctc-website-during-april-october-2025-says-union-minister-for-railways-ashwini-vaishnaw)

### Inferences
These are the high-value, low-risk jobs for the helper:
- explaining quotas (GN/TQ/PT/LD/SS), waitlist codes (GNWL/RLWL/PQWL/RAC), and fare classes in Hindi
- PNR status
- adding people to the Master List
- reading the "Booked Ticket History" after a payment failure, so the user doesn't pay twice
- guiding the user to file a TDR

All of these are read and explain tasks, not booking-race tasks.

### Gaps
- I found no structured app-review analysis or survey of elderly, rural or Hindi-speaking users.
- Play Store rating counts for Rail Connect were not retrieved.

## 3. Fraud landscape and trust signals

### Takeaway
Indians are being trained, correctly, to distrust "IRCTC helper" software. IRCTC itself warns about fake Rail Connect apps and APKs spread over WhatsApp and Telegram that steal UPI and card details, and UPI fraud runs at about 12–13 lakh cases a year. A new extension that touches IRCTC is presumed suspicious until proven otherwise.

### Cited Findings
- IRCTC warned (Apr 2023) about the "irctcconnect.apk" phishing app spread via WhatsApp and Telegram by people posing as IRCTC staff to steal UPI and card details — [Business Today](https://www.businesstoday.in/technology/story/irctc-warns-users-of-fake-irctc-apps-and-websites-details-and-how-to-stay-safe-377959-2023-04-19)
- In Aug 2023 IRCTC warned again about fake "Rail Connect" apps. The advice is to install only from the official stores — [Business Standard](https://business-standard.com/amp/india-news/irctc-sounds-alarm-about-fake-mobile-app-campaign-to-trick-customers-123081500579_1.html); [The Week](https://www.theweek.in/news/biz-tech/2023/08/15/irctc-sounds-alarm-over-fake-mobile-app-to-trick-users.html)
- Tamil Nadu cyber police issued a public warning about a fake IRCTC app — [DT Next](https://www.dtnext.in/news/tamilnadu/tn-cyber-cops-warns-public-of-fake-irctc-app-730798)
- UPI fraud figures (from Parliament replies):
  - FY24: 13.42 lakh cases, ₹1,087 cr
  - FY25: 12.64 lakh cases, ₹981 cr
  - FY26 to Nov 2025: 10.64 lakh cases, ₹805 cr
  - Sources: [YourStory](https://yourstory.com/2025/12/upi-frauds-peak-in-fy24-show-signs-of-decline-parliament-data); [IANS](https://ianslive.in/upi-frauds-worth-rs-805-crore-witnessed-this-fiscal-so-far-minister--20251215175703); [Inc42 H1 FY25](https://inc42.com/buzz/india-saw-upi-frauds-worth-inr-485-cr-in-h1-fy25)
- A Pakistani-origin ticketing software racket was busted by railway police — [DT Next](https://www.dtnext.in/news/national/railway-sleuths-bust-ticketing-racket-powered-by-pakistani-software)

### Inferences
- The likeliest trust signals are:
  - a known brand
  - the official Chrome Web Store, never an APK or link
  - "we never ask for password, OTP or UPI PIN", said aloud in Hindi
  - visible "Not affiliated with IRCTC"
  - no login to Voxio needed
  - word of mouth from family
- Anything resembling the scam pattern destroys trust instantly: asking for OTP, being installed via a WhatsApp link, or touching the payment page.
- Scammers will clone us ("Voxio IRCTC helper APK"). Plan a public warning page.

### Gaps
- I did not retrieve Google/Kantar or other quantified data on digital-trust signals in India.

## 4. Mobile reality

### Takeaway
About 89–90% of reserved tickets are booked online, and most of that is via the mobile app. A desktop browser extension addresses only a small slice of IRCTC users.

### Cited Findings
- The online share of tickets was 89.84% in Jul 2026 — [FPJ](https://www.freepressjournal.in/amp/mumbai/irctc-beta-website-speeds-up-tatkal-bookings-online-railway-ticket-share-climbs-to-record-8984-per-cent)
- IRCTC Chairman (Sep 2026): of online bookings, 53% are via the Rail Connect app, 17% via the website, 28% via third-party platforms (Paytm etc.), and about 2% via government channels — [Tribune](https://www.tribuneindia.com/news/business/irctc-names-paytm-among-platforms-driving-28-of-online-railway-ticket-bookings/)
- FY26 online share of reserved bookings was 88% — [FPJ](https://www.freepressjournal.in/tech/irctc-online-bookings-soar-88-of-reserved-train-tickets-now-digital-as-govt-strengthens-passenger-friendly-systems)

### Inferences
- Website bookings are about 17% of online, or roughly 15% of all reserved tickets. Some of those are mobile-web, which an extension can't reach (desktop Chrome only).
- The realistic audience is desktop users: offices, cyber cafés, and families where a younger member sets up the laptop. That means elderly or rural users are reached mainly through a helper relative, not on their own.

### Gaps
- I found no source split of irctc.co.in traffic between desktop and mobile.
- I did not cite Chrome Android's lack of extension support. This is well known, but not sourced here.

## 5. Where confidence breaks, ranked risks, and design rules

### Takeaway
Confidence breaks on irreversible or money-adjacent errors and on blame transfer. If IRCTC fails while our agent is on screen, users will blame the agent. The design must make every filled field visible and confirmed, stop hard at payment, and stay out of the Tatkal race.

### Cited Findings
- Tatkal sells out in about 1 minute and payments fail with money debited (see §2). These failures will happen while the agent is active — [Business Standard](https://www.business-standard.com/amp/india-news/irctc-tatkal-ticketing-error-indian-railways-agents-125060200354_1.html); [ConsumerComplaints.in](https://www.consumercomplaints.in/indian-railway-catering-tourism-corporation-irctc-complaint-regarding-failed-tatkal-booking-and-payment-deduction-multiple-times-c3539528)
- ID deactivation is IRCTC's main sanction against suspicious automation (see §1).

### Inferences: risks ranked
1. **The user's IRCTC ID is deactivated or flagged** because agent behaviour looks like a bot (fast fills, the Tatkal window). This is the worst outcome for the user and for our reputation.
2. **Wrong passenger details or a wrong train/date/class goes through to payment.** A Tatkal ticket has no refund, and a wrong name or age can invalidate the ticket at a TTE check.
3. **Blame for IRCTC failures**: debit with no PNR, crashes, sold out. Users may retry and pay twice.
4. **Being perceived as a scam extension or Tatkal software.** Press or RPF framing could follow, and the Chrome Web Store could take the extension down after reports.
5. **Privacy fear about passenger data** (names, ages, Aadhaar-linked accounts) being stored or sent to our servers.
6. **Small reachable market** because of mobile dominance (§4).
7. **Session timeouts or CAPTCHA mid-flow** where the agent appears stuck.

### Inferences: what would make IRCTC block us or users abandon us
IRCTC would block us if we:
- advertise Tatkal speed
- act during 10:00–10:30 or 11:00–11:30
- solve or bypass CAPTCHA
- submit forms faster than a human
- support multiple accounts
- monetise per booking (which risks s.143 "business")
- receive press coverage alongside touts

Users would abandon us after:
- one wrong-ticket incident
- any request for OTP, password or PIN
- the agent clicking anything on the payment page
- an ID block
- having to install outside the Web Store
- English-only or robotic Hindi
- the agent being slower than doing it themselves

### Inferences: confidence design rules
1. **Never:** type passwords, OTPs or UPI PINs; solve CAPTCHAs; click "Pay", "Book" or "Continue to payment" or anything on a payment-gateway domain; handle multiple accounts; run unattended or scheduled booking.
2. **Hard stop at the review page.** Read back in Hindi or the user's language: train number and name, date, from/to, class, quota, and every passenger (name, age, gender, berth). Fare is read aloud. The user says "haan" and then clicks Pay themselves.
3. **Show every field filled**, with an on-screen list ticked as the cursor fills each one. Allow per-field correction by voice ("dusre yatri ki umar 62 karo").
4. **Human pace.** Fill visibly at typing speed. No action in the first 30 minutes of Tatkal windows: offer to pre-fill the Master List the day before instead, and say honestly, "Tatkal mein main tez nahi kar sakti; yeh IRCTC ke niyam ke liye hai."
5. **Senior-specific checks:** confirm age ≥ 60 or 58 (F) for the senior concession or lower-berth preference, and confirm gender, because these are mismatch-prone.
6. **Failure honesty.** If IRCTC errors or a debit occurs without a PNR, say it is IRCTC's side, open Booked Ticket History, discourage an immediate repeat payment, and explain the refund or TDR route and the 14646 helpline.
7. **Privacy.** Store no passenger data. Page snapshots are processed transiently and redacted, and payment pages are never snapshotted. Say this aloud on first run.
8. **Honest identity.** Keep a persistent "Voxio — IRCTC se juda nahi hai" badge. Install only from the Chrome Web Store, and keep a public "we will never ask for OTP/PIN" page plus a clone warning.
9. **Lead with explain and read tasks:** PNR, waitlist meaning, quotas, refunds and TDR. Booking assistance comes second.
10. **One-tap stop.** User speech or a click halts the agent instantly, and every action is undoable before review.

### Gaps
- No user research was done with elderly or rural Hindi speakers. These rules are inferred and need testing.
- Senior concession rules have changed since 2020 (the concession was suspended), so verify current rules before building rule 5.
