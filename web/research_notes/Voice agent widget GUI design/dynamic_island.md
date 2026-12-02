# Dynamic Island / Live Activities pattern and web status islands

## What are the official Dynamic Island states and size limits, and the HIG rules for content in each?

### Takeaway
There are three Dynamic Island presentations: compact (a leading and a trailing element), minimal (used when more than one activity runs) and expanded (touch and hold). All three sit on a fixed black background, and content must hug the camera cutout. Expanded tops out at about 408 x 160 pt. Animations are capped at 2 seconds.

### Cited Findings
- **Compact** is used when one Live Activity is active. It has two elements, one leading and one trailing the TrueDepth camera. Content should be narrow and snug against the camera with no padding. Both sides should be about the same size, using shortened units or less precise data to keep them balanced. Don't cover key status bar information. A tap opens the app, and both sides should link to the same screen. — [Apple HIG: Live Activities](https://developer.apple.com/design/human-interface-guidelines/live-activities)
- **Minimal** is used when several activities are active. Up to three can show: one attached to the island and the others detached as circles or ovals. Show live data, such as time remaining, rather than a static logo. Tap opens the app; touch and hold shows expanded. — [Apple HIG](https://developer.apple.com/design/human-interface-guidelines/live-activities)
- **Expanded** appears on touch and hold, or automatically on an alert. It keeps the relative placement of elements from compact so the expansion looks predictable. Content wraps tightly around the camera, but not all the way to the edge; use inset containers to separate blocks. — [Apple HIG](https://developer.apple.com/design/human-interface-guidelines/live-activities)
- Sizes in points, portrait:

  | Screen | Compact (each side) | Minimal | Expanded |
  |---|---|---|---|
  | 430x932 | 62.33x36.67 | 36.67–45 wide x 36.67 | 408 x 84–160 |
  | 393x852 | 52.33x36.67 | 36.67–45 wide x 36.67 | 371 x 84–160 |

  In limited width (for example, landscape) the views must fit a 28 pt circle; use an abbreviation or graphic, or a leading view only. The system may scale these sizes. — [Apple HIG](https://developer.apple.com/design/human-interface-guidelines/live-activities)
- **Visual rules:**
  - Background colors cannot be customized; the island is opaque black.
  - In dark mode a key line appears around it, which can be tinted to match the content.
  - Text should be medium weight or heavier.
  - Margins should be concentric with the outer shape (`ContainerRelativeShape`).
  - Show the logo mark without a container, not the full app icon.

  — [Apple HIG](https://developer.apple.com/design/human-interface-guidelines/live-activities)
- **Interactivity:** add controls only for essential actions, such as pause/resume for music, workouts or audio recording. Prefer a single interactive element to avoid accidental taps. — [Apple HIG](https://developer.apple.com/design/human-interface-guidelines/live-activities)
- **Animation:**
  - Maximum 2 seconds.
  - Use content-replace by default, or scale, opacity and movement transitions; numeric content transitions suit counters.
  - Move existing elements rather than removing and reinserting them, and avoid overlap.
  - No animation on Always-On reduced luminance.

  — [Apple HIG](https://developer.apple.com/design/human-interface-guidelines/live-activities)
- **Lifetime:**
  - Meant for tasks of 8 hours or less with a clear start and end.
  - The activity is removed from the island immediately when it ends; it can stay on the Lock Screen for up to 4 hours.
  - A custom dismissal time of 15–30 minutes is recommended.

  — [Apple HIG](https://developer.apple.com/design/human-interface-guidelines/live-activities)

### Inferences
- For a voice agent, these map as follows:
  - Compact: a state glyph (listening, thinking, speaking) on the leading side and a short label or level meter on the trailing side.
  - Expanded: the transcript or current action, plus one control (stop or mute).
  - Minimal: an orb only, used when the page needs the space.
- Keep the shape's position stable and grow it outward from where it sits.

### Gaps
- I found no official spring constants. Apple publishes only the 2 s maximum.

## How does it show messages and progress, and when does it expand automatically versus on tap?

### Takeaway
Updates change content in place. Only "alert" updates auto-expand the island (screen lights up, sound plays). Otherwise the user touches and holds to expand, and a tap opens the app.

### Cited Findings
- An alert lights the screen, plays a sound and shows the expanded view (a banner on devices without the island). Alert only for essential updates, and don't also send a push notification for the same update. — [Apple HIG](https://developer.apple.com/design/human-interface-guidelines/live-activities)
- Update only when content or status actually changes. To track several events, prefer one activity whose layout rotates through them over several separate activities. — [Apple HIG](https://developer.apple.com/design/human-interface-guidelines/live-activities)
- The Lock Screen view can change height as content grows, for example a rideshare activity adding driver details. — [Apple HIG](https://developer.apple.com/design/human-interface-guidelines/live-activities)
- Apple's Alan Dye said the breakthrough was realising the island's animation "didn't have to be limited to the status bar area. It gets a little bigger and lets you know what you're doing." Craig Federighi tied it to Apple's physical, direct fluid-animation system. — [AppleInsider](https://appleinsider.com/articles/22/10/02/craig-federighi-alan-dye-talk-about-dynamic-islands-creation)

### Inferences
- Auto-expand the island only for turn-level events the user must notice, such as the agent asking a question, an error, or "navigating to X".
- Return it to compact on its own after a short time.
- Show progress in place in the compact view.

### Gaps
- Exact auto-collapse timing after an alert was not found.
- The per-app examples (timers, navigation, calls, music) were not fetched from Apple pages.

## What web implementations exist, how do they model states and animation, and what are their known problems?

### Takeaway
cult-ui is the main shadcn-ecosystem clone: a Motion-based size-preset state machine with a timed queue. Other versions are small demos. None of them model Apple's real semantics (compact/minimal/expanded, alerts, several activities) or accessibility.

### Cited Findings
- **cult-ui DynamicIsland:**
  - Install with `npx shadcn add @cult-ui/dynamic-island`.
  - Components: `DynamicIslandProvider` (props `initialSize`, `initialAnimation: {size, delay}[]`), `DynamicIsland` (the animated width/height/radius shell), `DynamicContainer` (enter and exit for each state), and `DynamicTitle`, `DynamicDescription`, `DynamicDiv`.
  - The `useDynamicIslandSize()` hook returns `state.size`, `previousSize`, `animationQueue`, `isAnimating`, plus `setSize`, `scheduleAnimation` and `presets`.
  - Size presets: default, compact, compactLong, compactMedium, large, long, medium, tall, ultra, massive, minimalLeading, minimalTrailing, reset, empty.
  - Built with Motion and must render client-side.
  - Its guidance: one job per state, keep heavy rendering out of views that change often, and use `isAnimating` to disable controls during scripted sequences. No limitations are documented, and the docs give no spring configuration.

  — [cult-ui docs](https://www.cult-ui.com/docs/components/dynamic-island)
- **Oliver Pan's clone (React, Framer Motion, CSS):**
  - States: None, Pill, Capsule, Split, Full.
  - Springs: stiffness 180, damping 30, mass 2 when splitting; stiffness 120, damping 50, mass 2 otherwise.
  - The shape is an SVG path morphed via `useMotionTemplate`.
  - Content enters with blur(8px)→0 plus opacity, staggered by about 140 ms.
  - The status bar behind it blurs to 3px at 0.6 opacity.
  - Sequencing uses hardcoded `setTimeout` calls, and the author calls it a demo.

  — [Oliver Pan](https://oliverpan.vercel.app/blog/building-ios-dynamic-island)
- **Others:**
  - On 21st.dev: BeUI Dynamic Island (dependencies motion, clsx, tailwind-merge) and several community variants.
  - On GitHub: lucas-dash/dynamic-island, a Next.js/shadcn navbar last pushed January 2024; felipetodev (Astro); monodyle (4 stars).
  - Reacticx's version is React Native only.
  - Framer marketplace has "Dynamic Island Nav" and "Dynamic Island bar" components.

  — [21st.dev](https://21st.dev/@cult-ui/components/dynamic-island), [ecosyste.ms](https://awesome.ecosyste.ms/projects/github.com%2Flucas-dash%2Fdynamic-island), [Framer](https://www.framer.com/marketplace/components/dynamic-island-nav/)

### Inferences
- A better state model for a voice agent is semantic rather than size-based: `idle`, `listening`, `thinking`, `speaking`, `acting`, `alert`, `error`, each mapped to a size.
- Interruptible springs (Motion `layout` or animating width and height) are better than scheduled delays, because voice state changes arrive at unpredictable times.
- Respect `prefers-reduced-motion`. None of the clones mention it.

### Gaps
- The cult-ui GitHub issues were not reviewed, so known bugs are unverified.

## Where does the pattern work or fail on the web, and what do designers say?

### Takeaway
I found no usability studies on island-style indicators for websites. Critiques of the iPhone version stress attention cost, being hard to reach, and overuse. Web commentary on floating pills stresses limited capacity and the need for a background that works over any content.

### Cited Findings
- The island demands a lot of attention each time it activates, sits in an area that is hard to reach, and could become annoying if overused. — [UX Planet](https://uxplanet.org/ui-ux-design-the-dynamic-island-ce6e3da925c9)
- Critical takes call it a gimmick and intrusive ([PhoneArena](https://www.phonearena.com/news/Why-I-hate-the-iPhone-Dynamic-Island_id175464), [BGR](https://bgr.com/tech/apples-dynamic-island-is-intrusive-and-im-still-not-a-fan)). Users have also reported it as distracting ([MacRumors forum](https://spy.macrumors.com/threads/dynamic-island-very-distracting.2359723)). Positive takes call it whimsical and alive ([Michael Tsai roundup](https://mjtsai.com/blog/2022/10/11/the-dynamic-island)).
- A floating pill hovers over content, so it needs a background that works over everything behind it. It holds about 4 destinations, compared with about 8 for a full header. Pills built from buttons that call a router can be invisible to crawlers and to anything that doesn't run JavaScript. — [21st.dev blog](https://21st.dev/blog/react-floating-navbar-components)
- Jim Nielsen's redesign mockups show a pill highlight bleeding up into the iPhone's status bar area (where the island sits) in one version and only down into the page in the other; he favoured the simpler option. — [Jim Nielsen](https://blog.jim-nielsen.com/2025/consistent-nav-across-inconsistent-sites-pt-ii/)
- A Windows notch-island app, Isle Notch, is described as distracting for users who prefer a minimal desktop. — [Toolradar](https://toolradar.com/tools/isle-notch)

### Inferences
- **No notch on the web:** the island has no physical anchor, so its meaning has to come from the content: a clear voice glyph and a label.
- **Placement:**
  - At top centre it can cover site headers and navigation.
  - Bottom centre, or a bottom corner on desktop, is likely safer.
  - On phones, keep it clear of the browser's own UI and the safe areas.
- **Desktop:** on wide screens a small pill at top centre is far from where the user is looking. Hover-to-expand can stand in for touch and hold, but needs a keyboard equivalent.
- **Discoverability:** add a visible affordance (chevron or label) and an `aria-live` region for state changes.

### Gaps
- I found no NN/g, Smashing or other empirical research on island widgets for websites.
- The UX Planet "good and bad" article returned 403 and was not read.
