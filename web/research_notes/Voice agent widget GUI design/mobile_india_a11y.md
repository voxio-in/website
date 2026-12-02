# Mobile, Indian-user and accessibility requirements for a floating voice-agent widget

Research budget was small (about 5 searches). WCAG criteria are cited from W3C Understanding docs, based on known stable criterion text; the exact page wording was not re-fetched this session.

## What screen sizes and devices dominate Indian web traffic, and what performance limits should animations respect?

### Takeaway
360x800 CSS px is the single most common Indian mobile viewport (about 15–18% in 2026). The next are about 384–393px wide, so design for a 360px baseline. Budget phones have 4–6GB RAM and Unisoc or entry-level chips, so animations should stay on transform and opacity only.

### Cited Findings
- StatCounter India, mobile only, June 2026: 360x800 18.49%, 393x873 8.26%, 360x804 4.42%, 393x876 3.89% — [StatCounter mobile India](https://gs.statcounter.com/screen-resolution-stats/mobile/india)
- StatCounter India, mobile+tablet+console, Sept 2026: 360x800 15.22%, 393x873 6.51%, 384x832 4.12% — [StatCounter mobile-tablet-console India](https://gs.statcounter.com/screen-resolution-stats/mobile-tablet-console/india)
- India shipped 154.2M smartphones in 2025 (-1% YoY), with Q4 down 7%. Memory-cost pressure ("RAMageddon") is pushing budget models toward less RAM — [btw.media](https://btw.media/en/ramageddon-hits-indias-smartphone-market); [Nokiamob, Dec 2025](https://nokiamob.net/2025/12/13/your-next-phone-in-india-might-have-less-ram-and-cost-more/) (a forecast, not measured)
- Typical 2026 budget 5G phone: Redmi 15A, 6GB RAM, Unisoc T8300 — [Digit](https://www.digit.in/top-products/best-6gb-ram-phones-in-india-409.html/amp/)
- 146 Android Go phones listed in India at Rs 6,699–16,999 — [91mobiles](https://www.91mobiles.com/list-of-phones/android-go-phones)

### Inferences
- Collapsed island width should fit at 360px with 16px gutters, which leaves 328px of usable width. An expanded caption panel should not exceed about 328px or 100vw-32px.
- Animate only `transform` and `opacity`. Avoid animated `box-shadow`, `filter: blur`, `backdrop-filter`, and continuous canvas or audio-reactive waveforms at 60fps. Throttle mic-level visualisation to about 15–20fps or use CSS scale on one element. Pause all animation when idle or when `document.hidden` is true. This saves battery and CPU.
- Keep the widget's JS and CSS small, and lazy-load it after interaction. Mobile data is paid per GB and users often browse on weak networks (Flipkart Lite PWA precedent, web.dev).
- Use `env(safe-area-inset-*)` with `viewport-fit=cover`. Use the `visualViewport` API or `interactive-widget=resizes-content` so the island moves above the virtual keyboard. Put primary controls in the bottom thumb zone, and keep drag optional with a snap to the corners.

### Gaps
- I found no 2025–26 benchmark of browser animation cost on low-end Indian Android phones.
- I found no Google/Kantar 2026 India device-share report (no source fetched).

## How should Devanagari text be sized and spaced in compact UI, and what are the truncation pitfalls?

### Takeaway
Devanagari needs more vertical room than Latin text. Matras sit above the headline (shirorekha) and below the baseline, so use about 1.4–1.6 line-height for body/caption text and never clip vertically.

### Cited Findings
- Recommended Devanagari body line-height is 1.4–1.6x, with headlines at about 120–130%. Extra leading stops the upper matras of one line touching the lower matras of the line above — [IndiaFont typography tips](https://indiafont.com/blog/indian-typography-tips) (low-authority source)
- Devanagari has no x-height in the Latin sense, so Latin sizing rules do not transfer directly. When mixing scripts, the Devanagari face often needs size matching against the Latin one — [Alphabettes: Devanagari Typography 101](https://www.alphabettes.org/devanagari-typography-101-a-guide-for-typesetting-with-latin/)

### Inferences
- Don't use fixed-height single-line caption boxes with `overflow:hidden` and a tight line-height. They cut off the tops of ि/ी/ॅ and the bottoms of ु/ू/्र. Use padding, or `line-height` of at least 1.5, for captions.
- With `text-overflow: ellipsis`, the browser can break a cluster (conjunct) visually. Prefer multi-line clamp (`-webkit-line-clamp`) or a scrolling caption region. Never truncate by character count in JS; use `Intl.Segmenter` with grapheme granularity.
- Hindi strings are often 20–40% longer than English, so make button labels flexible in width. Use a font stack with Noto Sans Devanagari, Mukta or Hind, and set `lang="hi"` on Hindi spans for correct shaping and screen-reader voice.
- For Hinglish, show captions in the script that was spoken: Romanised Hinglish stays Latin. Don't force transliteration.

### Gaps
- I found no authoritative (Google Fonts / Material) numeric spec for Devanagari UI line-height.
- I found no published research on Hinglish caption preferences.

## Which WCAG 2.2 success criteria apply to a floating draggable status island with captions and buttons, and how?

### Takeaway
At least nine WCAG 2.2 criteria apply directly. The widget must not hide focused page content (2.4.11), must work at 320px and 400% zoom (1.4.10), and needs targets of 24px or more (2.5.8). Dragging needs a single-pointer alternative (2.5.7). Status changes should go through polite live regions (4.1.3), and motion must be pausable or respect reduced-motion (2.2.2).

### Cited Findings (W3C Understanding docs)
- 2.4.11 Focus Not Obscured (Minimum, AA): a focused component must not be entirely hidden by author-created content such as sticky or floating widgets. Mitigations include `scroll-padding`, or letting the user move or collapse the widget — [W3C](https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html)
- 1.4.10 Reflow (AA): content must work at 320 CSS px width without 2-D scrolling (equivalent to 1280px at 400% zoom) — [W3C](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html)
- 2.5.8 Target Size (Minimum, AA): targets must be at least 24x24 CSS px, or have spacing so that 24px circles don't overlap — [W3C](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html). Platform guidance is larger: Material uses 48x48dp — [Material accessibility](https://m3.material.io/foundations/designing/structure); Apple uses 44pt.
- 2.5.7 Dragging Movements (AA): any drag function needs a single-pointer alternative, such as move buttons or snap-to-corner taps — [W3C](https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html)
- 1.4.13 Content on Hover or Focus (AA): tooltips must be dismissible (Esc), hoverable and persistent — [W3C](https://www.w3.org/WAI/WCAG22/Understanding/content-on-hover-or-focus.html)
- 2.2.1 Timing Adjustable / 2.2.2 Pause, Stop, Hide (A): moving or animated content that lasts more than 5s and runs alongside other content needs a pause mechanism. Auto-dismissing toasts need enough time or extendability — [W3C 2.2.2](https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide.html)
- 2.3.3 Animation from Interactions (AAA) and `prefers-reduced-motion` — [W3C](https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions.html)
- 4.1.3 Status Messages (AA): status messages ("Listening", "Thinking", "Navigated to Pricing") must be announced without moving focus, via `role="status"` / `aria-live="polite"`. Use `role="alert"` only for errors — [W3C](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html)
- 1.4.3 / 1.4.11 Contrast (AA): 4.5:1 for text and 3:1 for UI component boundaries and icons — [W3C 1.4.11](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html)
- 1.2.4 Captions (Live, AA) applies to synchronized media. Live transcript captions of the agent's speech are best practice for deaf and hard-of-hearing users — [W3C](https://www.w3.org/WAI/WCAG22/Understanding/captions-live.html)
- 2.1.1 Keyboard / 2.4.7 Focus Visible / 2.4.13 Focus Appearance: all controls must be keyboard operable, and a non-modal widget should not trap focus. Toggle buttons use `aria-pressed` (mic) — [WAI-ARIA APG Button](https://www.w3.org/WAI/ARIA/apg/patterns/button/)

### Inferences
- Don't announce every streaming caption token into a live region; it floods screen readers. Announce state changes, plus the final agent utterance once, politely. Or offer an "announce responses" toggle, since a TTS agent and a screen reader talking at once conflict. Duck or pause agent TTS when the screen-reader user is navigating.
- Give the widget a landmark (`role="region"` with `aria-label="Voice assistant"`) and a keyboard shortcut to reach it. Esc collapses it.
- A pulsing "listening" orb must stop or become static under `prefers-reduced-motion: reduce`, and must not loop indefinitely without a pause option.
- Always provide a text-input fallback for users who can't speak or are in noisy places.

### Gaps
- Exact W3C page text was not re-fetched this session; the criterion summaries come from the stable published WCAG 2.2.

## How do Indian consumer apps present voice assistants and status, and what do Indian users trust?

### Takeaway
Voice is mainstream in India. Google reports that more than 60% of Indian smartphone users interact with voice assistants, and that over 40% of Gemini's Indian-language users use voice. Trust in voice payments rests on explicit consent, clear audible or visual confirmation (the soundbox pattern) and an off switch.

### Cited Findings
- Google NBU (Caesar Sengupta, 2020): more than 60% of Indian users interact with voice assistants on smartphones, and voice is a preferred way to use Search and YouTube. New users don't think of the internet as mouse-and-keyboard — [YourStory](https://yourstory.com/2020/10/techsparks-2020-google-caesar-sengupta-internet-users)
- Assistant usage on JioPhone grew 6x within four weeks of launch (Hindi voice on feature phones) — [The Quint](https://www.thequint.com/amp/story/news/hot-news/google-voice-assistant-sees-6-fold-growth-in-jiophones)
- Over 40% of Gemini's Indian-language users rely on voice. Indian daily voice-search rates are about 2x the global rate — [afaqs](https://www.afaqs.com/news/digital/is-voice-becoming-the-front-door-to-ai-for-indias-next-billion-users-10993419) (reported company figures)
- NPCI "Hello! UPI" (2023) adds voice payments in Hindi and English across UPI apps. Guidelines require specific user consent to activate voice and an option to disable it. Commentators flag spoken PINs as a risk — [Business Today](https://www.businesstoday.in/amp/technology/news/story/hello-upi-npci-rolls-out-new-voice-enabled-payment-methods-and-more-features-check-details-397313-2023-09-07); [Paytm blog](https://paytm.com/blog/payments/upi/hello-upi)
- The Paytm and PhonePe soundboxes are audible payment confirmations (spoken amount) that merchants trust over screen notifications. PhonePe reported about 4M devices — [Smartprix](https://www.smartprix.com/bytes/upi-payments-with-voice-commands); [inkl](https://www.inkl.com/news/one-soundbox-soon-for-all-payment-apps-as-npci-readies-platform)

### Inferences
- Trust signals for an Indian voice widget:
  - an explicit mic-permission explainer before the browser prompt
  - a visible "listening" indicator plus a one-tap stop
  - spoken and on-screen confirmation of actions ("Pricing page khol diya")
  - never asking for PINs, OTPs or passwords by voice
  - the brand name, plus a "powered by" or privacy link
- Offer a language chip (EN / हिं / Hinglish). Lower-literacy users benefit from icons with short labels and from the agent reading outcomes aloud.

### Gaps
- No teardown of Jio/Haptik, Yellow.ai, JioMart or Bhashini widget UI was fetched, so their visual patterns (placement, orb vs mic, colours) are unverified.
- I found no independent (non-Google) 2025–26 study of Indian voice-first behaviour or literacy and UI.
