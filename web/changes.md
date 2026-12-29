# Changes

A running log of work on this repo, newest first. One section per session, written for a
teammate who wasn't there.

Template:

```
## YYYY-MM-DD — Short title

**What changed**
Plain-language description of the work.

**Why**
The problem or reason behind it.

**State now**
What works, what's still open or half-finished.
```

## 2026-12-28 — Gentler page endings, Jobseeker first

**What changed**
- The scenes at the end of each page turn about 6 degrees instead of 25. The clips hold only the middle of the camera move, with in-between pictures so it stays smooth (`docs/home-concept/clips/gentle.sh`).
- /avatar, "You decide who sits there": Jobseeker comes first and is open. The Patient has a new picture and description.

**Why**
The big turn pulled the eye off the words. The patient picture did not feel good.

## 2026-12-28 — People greet you, a younger website helper, and one shared slide

**What changed**
- The people behind the doors on Home, and in the talk card on /avatar, first greet you as themselves. When you step in or press Talk, a short clip takes them into the part they play and ends on their first live frame (`components/site/Greeting.tsx`, `public/assets/greet`). The signs say who they play.
- The website helper is no longer shown with older people: new pictures on Home, Pricing and /webnav, a new turning clip at the end of /webnav, and a new picture for "They press the last button" (`last-button.webp` replaces `last-key.webp`).
- /avatar: a new "Patient" picture and description, and a brighter "Customer" picture.
- Both pickers on /avatar slide left or right like the dashboard. The slide is one shared piece now: `lib/slide.ts` and `styles/slide.css`; the dashboard uses it too. The talk card uses the shared `Tabs`, which stay one row on phones.

**Why**
Angry faces in the doorways were not welcoming, and the helper is for everyone.

## 2026-12-28 — Real 3D instead of bent photographs

**What changed**
- **Doors** (`components/site/DoorLeaf.tsx`): each door and its frame is a modelled solid object, drawn at 40 angles, and swings on its hinges. Before, a flat piece of the wall photo was tilted by CSS, with the frame's shadow stuck to it. Pressing the shut "Yours" door now opens it first, then you walk in. The model: `docs/home-concept/door`.
- **Page endings** (`components/site/Orbit.tsx`): each is a real camera move around a scene that stands still, and the pointer (or scrolling, on a phone) says where on the arc you are. This replaces `Viewpoint`, which pushed one photograph around by a guessed depth picture and so stretched people and chairs. `Viewpoint`, its depth pictures and their scripts are deleted. The clips: `docs/home-concept/clips/orbit.mjs`.
- **Someone is in every ending**, a different person on each page.

**Why**
The doors bent and the people and chairs squeezed instead of turning.

**State now**
Each ending clip is 4 to 7 MB (1 to 3 MB on a phone), fetched only when the reader comes near the end of the page. With reduced motion there is a still picture. Not deployed.

## 2026-12-28 — Home: people first, not furniture

**What changed**
- **The four people's doors open one after another and stay open**, so the people are in view the whole time. Only "Yours" is shut; it opens by itself now and then. This replaces the random opening described below. It now works on phones too, where the doors never opened by themselves before.
- **SIT, with its logo, is in the line under that heading.** The small note over Mr Chen's door is gone.
- **The empty desk is now a man on the phone** (`home/caller.webp`), and a woman sits in one of the two forest chairs. Her place in the depth picture comes from `docs/home-concept/clips/sitter.mjs`.
- "An example, written for this page" is removed from Home.
- **The walk:** the room is moved with `transform` only; it was cut with a clip-path, which trailed the wall by a frame. The clip starts on arrival and pauses on leaving, because playing while it grows halved the frame rate.

**Why**
Closed doors, an empty desk and two empty chairs made the page look like a furniture shop.

**State now**
Checked on a separate real build. The other pages still end on empty chairs. Not deployed.

## 2026-12-28 — Home: five doors, new people, prices off

**What changed**
- **Doors instead of the SIT section** (`components/site/Doors.tsx`): Mr Chen, Mr Muthu, Mr Rahim, Sarah, and "Yours". A door opens when pointed at, and one opens by itself now and then. Pressing it walks you in and the talk starts. The picture behind each door is the first frame of that person's live clip on the voice server; change one and the other must change too.
- **Two new people to talk to:** Mr Chen (`el`) and Mr Rahim (`sv`). Someone who runs on one persona, one face and one voice is now a row in `server/voice/roleplays/people.ts`; Sarah moved there. Mr Muthu uses one clip for both moods.
- **SIT** is one line under the first heading and one line over the first door.
- **Nobody repeats:** new AI-made people in `public/assets/people` for "opens up if you ask well", "Tell us who you need" and the avatar page.
- **Prices are off** through one switch, `PRICES_SHOWN` in `lib/price.ts`. /pricing leads to Contact meanwhile. Two public files don't read the switch: the line in `public/sitemap.xml` is commented out, and the one in `public/llms.txt` was removed.
- The phone and website part has a heading, and the questions are read from the left on every page that has them.
- The chair and the doors share `TalkPanel`. Starting a second talk on the page ends the first.

**Why**
The section read as if SIT was the product, and the same few faces came back everywhere.

**State now**
All four people were talked to live, typed, from a test copy with its own database. The wall photo has its fade baked in on purpose: a CSS mask on it made Chrome crash while walking through. Prompts for the pictures: `docs/home-concept/clips`. Not deployed.

## 2026-12-27 — Dashboard: the test call and the conversation page rebuilt

**What changed**
- **Test page:** the three tiles are one card: the agent's picture, one gold button, and Chat, Call my phone and the test's settings quietly under it. Phone tests that aren't available take no room.
- **The call:** that one click starts it. The agent's picture or live face stays on screen from "Connecting" to the end, the words beside it, the buttons in one row at the bottom with End last. "Words" hides the written side. The two extra layouts, the floating window, the draggable divider and the glow (`voice-glow`) are gone.
- **The end:** how long it took, the score if there is one, what was said, then Copy, See the conversation, Change what it says, Talk again. A call that never started says why and offers Try again.
- **Chat test:** shows the agent's opening line, which it used to drop, and Cancel while connecting now really cancels.
- **Conversation page:** the list and the open conversation each scroll on their own. The transcript no longer scrolls in a box inside a box, which was cutting it off. The player stays at the top, the words follow it, and leave you alone for 5 seconds when you scroll by hand.
- **"What it wrote down"** sits before the transcript: what, the answer, and the time, which plays from there.
- **Video calls:** the times can be pressed and the words follow the picture, as audio calls already did.
- **Players:** one `SkipIcon` for both, with the 10 clear of the arrow; the seek bar is as wide as the video; a recording that doesn't state its length no longer shows "Infinity:NaN".

**State now**
Checked on a real build with a stand-in voice server. Not checked: a call to the real servers, and the phone test, which isn't available on the test copy.

## 2026-12-27 — Dashboard: VAvo no longer opens by himself

- The box that played a long scene after 5 minutes without input is gone, and so is the one at midnight. Scenes a person sets off on purpose stay, and the long ones can still be watched in the list of scenes.

## 2026-12-27 — Dashboard: pages slide

- Going to a place further right in the menu slides the page in from the right; further left, from the left. The menu stays still. The same goes for the Library's row, opening an agent, and the browser's back button. The order comes from `lib/dashboard/menu.ts`, which the menu itself is now drawn from. It starts at the click (`lib/dashboard/slide.ts`): if the data isn't ready in a moment the loading page slides in, and the data fades in after. Uses the browser's page transitions; without them, or with less movement asked for, the page just changes.

## 2026-12-27 — Dashboard: shared copy button, dialog footer and chart

- One of each, used everywhere, and the hand-made ones deleted: `ExpandButton` / `CopyButton` (`kit/ExpandButton.tsx`, only an icon until pointed at; the name always shows on a touch screen), `useCopy` (`lib/dashboard/copy.ts`, also works on pages without https), `DialogActions` (`ui.tsx`), `SeriesChart` (`kit/DashCharts.tsx`, bklit: grid, both axes, legend, hover card) for Home, VADs and VAvo's answers.
- Dialogs: narrower, light blurred background, the decision in its own band at the bottom, and they ease to their new size when their content changes.
- Text: a fixed set of sizes in `tokens.css` (`--t-meta` to `--t-page`), headings heavier and smaller.
- Share this conversation: three lines of explanation removed. VAvo's eyes on Home follow the mouse, and pointing at him shows one of eight short notes (`lib/vavo/hover.ts`).
- Fixed in the bklit files: stacked bars were cut off at the top, long names on sideways bars were cut short, dates overlapped on narrow charts.

## 2026-12-27 — Dashboard: one way to show lists, names and dates; "What it says", Knowledge and Settings redesigned

**What changed**
- Long lists show the first dozen and a "Show more" button (`components/dashboard/MoreList.tsx`), with a search past 8 items. Names stop at two lines (`.db-name`), with the full name on hover.
- Dates and numbers come from `lib/dashboard/format.ts`; times on a page use `<When>`, which shows UTC until the browser takes over, then the reader's own time zone.
- "What it says" opens as a script that reads like a conversation. Script/Map, undo, checks, Test and Save stay in view; everything else is in the "…" menu. The page menu folds to icons only beside the map. Steps with technical names show what kind of step they are.
- Knowledge: one line per knowledge base, opened for its files; the technical choices are under Advanced.
- Voices: speaking and listening are two tabs. Numbers: one dialog changes who has a number, and warns if an agent will stop answering.
- Settings links to VAvo's scenes on their own page, `/dashboard/vavo`, now open to everyone. A person sees only the scenes they have found.
- Fixed: the agent Numbers page failed to render on the server; saving hand-offs could get stuck or show a note as an error; "Vavo.tsx" moved to `components/vavo/` because it clashed with that folder's name on Windows and broke dev mode.
- Removed: the unused pager and its three `base-ui` files; about 200 lines of duplicated editor styles.

**Why**
With hundreds of items, pages ran to 57,000 px, names overflowed and the same date looked different from page to page.

**State now**
Checked in dev mode with a test database: every page at computer and phone size with very large data, and the main ones in the dark theme. Not built for production, not deployed.

## 2026-12-19 — Messages page (local only)

**What changed**
- New admin-only page `/dashboard/messages`, in the profile menu: everything sent from the Contact page, newest first, with a button to reply by email or call. New ones are marked per browser. The server also checks for admin (`src/server/messages.ts`).

**Why**
Contact messages were saved but shown nowhere.

**State now**
Not deployed. No email is sent for a new message.

## 2026-12-19 — Every VAvo movement can happen (local only)

**What changed**
- All 363 movements can now appear. 284 come up by ordinary chance while something loads, or in an empty or idle screen. The other 79 (milestones, call results, holidays, secrets) have a one in a million chance in those same places, and only when they are true for that person (`src/lib/vavo/when.ts`). Nothing pops up by itself.
- Clicking VAvo on the Home card plays one the person has not seen. Nothing on screen says so.
- "vavo" in a search box and a very narrow window now set off their secrets.
- Every drawing was looked at beside its description and the faulty ones redrawn: props over his face, things cut off at the edge, unreadable words, made-up scores. Film credits, the party and "Your week" use the person's real agents and calls.
- `npm run check:vavo` fails if a movement has no way to happen or does not play to its end.

**Good to know**
- Holi and Diwali dates are a table in `when.ts` that ends in 2030.
- "Hello" and "Low on credit" have no condition to check, so only the secret odds in `pick.ts` apply to them.

## 2026-12-19 — Every chart is drawn with bklit (local only)

- Conversations a day (Home and each agent), the 14-day bars in the Agents list and the small trend in dashboard widgets were hand-made. They now use bklit through `src/components/dashboard/kit/BarCharts.tsx`; the old drawing code and styles are deleted.
- The busiest day is named under the chart's title. Hovering a bar shows its conversations and minutes. The arrow keys no longer step through the bars; "Show as table" has the same numbers.

## 2026-12-18 — VAvo scenes replace the loading orb (local only)

- 363 VAvo scenes in `src/components/vavo/scenes/`, listed in `scripts/vavo-scenes.txt`. `node scripts/vavo-catalog.mjs` rebuilds `src/lib/vavo/catalog.ts` and `notes.ts`. `node scripts/vavo-sheet.mjs <group> <dir>` checks that each scene ends where it started and draws contact sheets.
- The thinking orb is gone everywhere: page loading, buttons, uploads, faces, the live call (which shows the real call state). `thinking-orbs` is removed from the packages.
- Scenes only fill waits and empty screens, plus small logo habits, secrets, and a long scene in the corner after 5 minutes idle. Nothing pops up on arrival, after saving or on the Home card.
- Settings shows the scenes each person has found; the others show as "?". Admins see all 363 there, and at `/dashboard/vavo`.
- New table `vavo_scenes` (migration `20261218090000_vavo_scenes`, adds only). Applied to Neon and copied to RDS on 2026-12-18.

## 2026-12-18 — A faster dashboard (local only)

Not committed or deployed.

**What changed**
- Home gets totals, the five newest conversations and bare figures for 90 days. It used to fetch every conversation ever, with its text.
- Conversations and an agent's Overview load a page at a time (`findConversations`, `useFinder`). Search and filters run in the database and read whole transcripts, not the first 6,000 characters.
- The database counts billed minutes itself (`MINUTES` in `server/sessions.server.ts`), so no transcripts travel for a total. It is the same rule as `sessionMinutes` in `lib/dashboard/client.ts`: change both together.
- Who is signed in, admin and labs are one request (`getViewer`). The browser keeps the answer (`lib/dashboard/viewer.ts`) and refreshes it in the background. The role comes with the signed-in person, so permission checks need no query of their own.
- Pages ask the database for things side by side instead of one after another.
- Home's chart is drawn in the browser, which ends the redraw caused by the server's different clock.
- Removed: `getOverview`, `getFlowSessions`, `listSessions`, `getAmAdmin`, `getHasLabs`, the role cache.

**Why**
The database is in Singapore. Home took about 7 seconds for the busiest account, nearly all of it moving text.

**State now**
Timed from the Mumbai server on the live database (reads only), busiest account: Home 1.0 to 1.4 s, Conversations 0.6 to 1.1 s. The database version of the minutes gave the same answer on all 4,831 stored sessions. Still open: `pgbouncer=true` in DATABASE_URL makes each query about four times slower; without it the same loads took 0.5 to 1.0 s and 0.2 to 0.3 s.

## 2026-12-17 — Share a conversation; pictures ready for R2 (local only)

Not committed or deployed.

**What changed**
- Admins and resellers get a Share button on a saved conversation. They choose what the link shows (recording, chat, score and feedback, other details) and how long it works. It opens at /session/<code>.
- The server sends only the chosen parts. Extra data and the raw log are never sent. A recording's own address ends no later than the link.
- `DemoLink.site = 'session'`, with the conversation and its parts in `look`. No database change.
- Agent and conversation sharing use one dialog (`kit/ShareLinks`) and one public page frame (`kit/Visit`).
- Escape closes only the top dialog when two are open.
- Pictures go through `asset()` (`src/lib/asset.ts`): with VITE_ASSETS_URL set at build they load from R2, otherwise from the site. `npm run assets:upload` copies them to the `voxio-site` bucket.

**Why**
The owner asked for both. The pictures have their own bucket because `voxio-agents` holds call recordings and must stay private.

**State now**
The 119 pictures are in `voxio-site`. It has no public address yet, so VITE_ASSETS_URL is empty and the site still serves them itself.

## 2026-12-17 — The call screen: wide, steady and readable (local only)

Not committed or deployed.

**What changed**
- A shared link (/talk) uses the width of the screen once a call starts; the agent's name moves to a line on top.
- On every call screen the conversation scrolls inside its own area, so the typing field stays in sight and the face no longer sits above a grey block.
- On phones the call buttons are one row to swipe, Mute and End first; the volume slider is left out there.
- Fixed: all call text was in capitals (an old "LIVE" badge used the same class name).
- Fixed: the typing cursor sat too low in fields with a fixed height (`SmoothCaret`, whole site).
- Fixed: an agent's line showed twice when it sent data with it.

**Why**
The owner tried a shared link and found it narrow, with the typing field far below the fold.

**State now**
Tested with a stand-in voice server at five screen sizes.

## 2026-12-17 — Scores and feedback shown as a result (local only)

Not committed or deployed.

**What changed**
- When an agent sends `score` or `feedback`, the voice test, chat test, shared link and saved conversation show a ring with the score and the feedback as formatted text, instead of raw JSON. Other keys still show as data; the code view still logs everything.
- Rules are in `lib/dashboard/result.ts`: up to 1 is a share, up to 10 is out of ten, up to 100 is a percentage; "72%" and "7/10" work too. A running mark such as `retry_5` is not a score. The latest score wins.
- The result shows even when "Show extra data" is off.
- The chat test now keeps the data a reply carries; before, only the words were kept.
- When a voice test ends, what was said takes the space of the orb.
- Fixed: bulleted lists in formatted text picked up the Assistant's chat layout (same class name).

**Why**
Most training agents end with a score and feedback, and both appeared as raw JSON.

**State now**
Tested with a stand-in voice and chat server. Phone calls and talks on shared links are saved by the voice server with the words only, so their saved conversations have no result.

## 2026-12-17 — Share an agent with a link that ends (local only)

Not committed or deployed.

**What changed**
- **Share** on an agent's Overview and in its menu on the Agents list, for admins and resellers. Choose how long the link works (5 minutes to 30 days), make it, copy it, or end it early.
- **/talk/<code>** is the public page: anyone with the link talks to the agent in the browser, with the same call screen as the Test tab.
- The flow key and account key stay on the server (`server/share`, `/api/talk`). The saved agent always runs, whatever the browser sends. A link keeps working when the agent gets a new key.
- Links use the existing `DemoLink` table (`site` = `agent`), so there is no database change. The rules for both kinds of link are in `server/links.server.ts`; the length picker and link field are shared components.
- The `/d` relay no longer passes on `/rtc/offer/supervisor`.
- Fixed: the Voice / Voice + chat / Chat buttons in a test had no styling unless the workflow editor had been opened first.

**Why**
To let people try an agent without an account.

**State now**
Tested with a local database and a stand-in voice server, not yet with the real one. When a link ends, no new call can start; a call already running goes on. Losing the admin or reseller role ends that person's links within a minute.

## 2026-12-17 — The dashboard, designed again from the ground up (local only)

Not committed or deployed. The owner approved seven pictures first; the other pages follow the same design.

**What changed**
- **Look:** the public site's colours and type (cream, dark cyan, gold, Geologica), joined buttons, one gold button per area, nature photos for agents without a face. Light by default; "Dark colours" is in the menu under your name.
- **Layout:** one top menu (Home, Agents, Conversations, Library, Developers) in place of the side rail; a bottom bar on phones. VAD, Web-nav lab, Settings and Log out are under your name.
- **Words:** the screen says "Agents" instead of "Flows". Addresses, code and the database still say "flow".
- **Home:** what happened, the one agent that needs you next, four numbers, the latest conversations, a chart.
- **Conversations** (new page): every agent's conversations in one place, with search in what was said.
- **Agent pages:** Overview says how the agent hears, talks and is connected. Voice shows voices as cards you can play; company, model and timings are under "Exact settings".
- **Ask Voxio:** saved chats sit beside the open one on its full page.
- **Styles:** the eight `styles/dashboard*.css` files are gone. Now `styles/dash/`: `tokens`, `controls`, `shell`, `pages`, `parts`, `icons`. Colours live only in `tokens.css`. The code block has one look everywhere, docs included.
- **`components/ErrorPage`:** a page that breaks shows plain words and "Try again", not the raw error.

**Bug fixed**
- Going straight from one agent's settings page to another agent's could keep the first agent's settings on screen, and Save would have written them to the second. Each agent now gets its own copy of the page (`dashboard.flows.$flowId.tsx`).

**State now**
- `tsc` and a full build pass. Every page was opened in Chrome with sample data at phone and laptop size, most also in dark, on a tablet or on a wide screen.
- Not tested: a real log in with real data, saving to the database, real test calls, real phones.
- The backend and the database are untouched.

## 2026-12-17 — Three display faults fixed (local only)

Not committed or deployed.
- Web-nav (and Pricing) headings ran two sentences together ("need.Your") where the line break is hidden: there is now a space before the break.
- Docs: link words can hold code and bold (`parts` in `lib/docs/parse.ts`), so links no longer show backticks.
- Docs: numbered steps keep the number written in the text, so they go on after a code block (phone quickstart, webhooks). Same in the `.md` pages.
- Checked in Chrome at phone width; `tsc` passes.

## 2026-12-17 — Log in and sign up in the public site's look, from shared parts (local only)

Not committed or deployed. How signing in works is the same; only what is listed here changed.
- **Look:** one nature photo (monstera for log in, hill for sign up), the logo, and the fields, password rules, any error and the gold button joined into one shape. Both photos are also used elsewhere on the site, by the owner's choice; swap them in `login.tsx` / `signup.tsx`.
- **Parts:** `components/auth/` has `AuthPage`, `AuthForm` (check, send, errors, where to go next) and `PasswordRules`. New for the whole site: `site/Combo` (contact uses it too) and `site/PasswordField`. Styles: `styles/site/auth.css`. The old `styles/auth.css` and its fields are deleted.
- **One password rule list:** `lib/password.ts`, used by the page and the server. Before, each had its own.
- **`lib/safe-next.ts`:** also refuses `/\other.site`, which browsers read as another website.
- **Root fixes:** `SmoothCaret` no longer writes a style on the field (it caused a React mismatch on pages that open with a field focused). The dark veil shows only when the dashboard is the first page opened.
- Checked in Chrome from watch to wide, with a wrong password. Not tested: a real successful log in, and creating an account (`SIGNUP_INVITE_CODE` is not set locally).

## 2026-12-17 — Docs written again: 127 pages, every setting, a check that finds gaps (local only)

Not committed or deployed. The old docs, which missed many settings, are gone.
- Text is in `src/lib/docs/content/<page>.md`, one file per page; the menu is `src/lib/docs/nav.ts`; the writing rules and `@set` / `@talk` / `@path` are explained on top of `src/lib/docs/parse.ts`. The same text makes the page, search, "Every setting, A to Z", `/docs/<page>.md` and `/docs/llms-full.txt`.
- `npm run check:docs`: pages without text, dead links, SDK names and backend settings that no page mentions, and the sitemap. SDK names come from the installed package. Backend settings are the list in `scripts/docs-names.json`: add new ones there. What is left out on purpose is there too, with the reason. After changing the menu: `npm run check:docs -- --sitemap`.
- Prompt templates: names and when to use them, never what is in them.
- Old addresses `workflows-patterns`, `steps-ai-settings` and `voice` redirect.
- Facts were read from the backend and SDK code. The routing examples and full workflows were run through the backend's own checks; no real calls were made from the examples.
- Photos: `public/assets/nature/docs*`, one per area, listed in `docs/photos.md`.

## 2026-12-04 — St. Edmund's (Priya): larger prompt on Haiku 5.5, draft only

Live flow …c839ce NOT changed. Everything is in `scripts/st-edmunds/`: `part1.md` (how she talks), `build.py` (→ `workflow.json`, from the pasted `workflow.original.json`), `test.py` + `calls.json` (8 small scripted calls on Bedrock, real streaming format, spend printed, 1 USD cap per run).
- Model: Bedrock `us.anthropic.claude-haiku-5-5`, `llm_options.effort = low`. Bedrock invocation logging stays off.
- Prompt: mood and pace first, repair steps when misheard, example calls in the exact `<|speak|>…<|hangup|>` format (plain examples made the model drop the first marker, which our parser turns into silence), no invented facts, RTE questions get the office number.
- Removed the automatic जी/अच्छा model (`prev_llm`); shorter greeting.
- Thinking: our Bedrock client sends no `thinking` field when it is off, but Haiku 5.5 thinks by default. Truly off was about 0.2 to 0.4 s faster at the median, but it answered English callers in Hindi and made up a rule, so low effort was kept.
- First word, from a laptop in India: median about 1.1 to 2.3 s per run, worst about 6 s. Not measured from the server.
- Test spend about 0.07 USD (list price).

## 2026-12-04 — SFBC answers to report 5: Aya's prompt (their wording)

SFBC sent exact wording for two prompt points (prompts change only with their text). Aya's active flow …564c35 (agent …598cbf, used by that flow only); the old copy …adc05e left as it was. Backup `scripts/sfbc/backups/aya-prompt-2026-12-04T05-39-34-033Z.json`. Only the `llm` node's system_prompt changed (12,269 → 12,547 chars).
- Work setting (line 18): said as written when asked: 「在宅勤務は週4日で、ダイニングテーブルの上にノートパソコンを置いて仕事をしています。外付けのモニターはなく、テーブルの高さも変えられません。」
- Mood (line 43): gradual. Empathy for her feelings or burden (大変でしたね / お辛かったですね / 頑張ってこられたんですね) gets a hint only (「実は最近、ちょっと気持ちが…」). A gentle mood question after that gets the symptoms (no enjoyment, crying for no reason, self-blame). Vague prompts, backchannels and a rude tone get nothing. Line 152's rude-tone rule already agreed.
- Sim `aya-mood` (session a085f980): work setting word for word; ほかには → sleep only, no mood; 大変でしたね → 「実は最近、ちょっと気持ちが…」; 気分が落ち込むことはありますか → no enjoyment and crying, but no self-blame this time.
- Opening credit: SFBC will check it themselves with a full session.

## 2026-12-03 — Voice cues / speaker labels: per-flow switches (not a dashboard fix)

SFBC saw `[sad]` / `[hesitant]` in the live transcript. The Say node's `remove_tts` couldn't help: it cleaned the one `speak` value that both the voice (`tasks/actions_/task_.py`) and the browser (`rtc_actions_.py` mirror) get, so the voice would lose its cues too. No saved flow (790 checked) used the old remove keys.

- Flow settings `remove_tts_tags` / `remove_stt_tags` (bool, default off). The agent's text goes to the voice unchanged; the copies sent out are cleaned: the browser data channel (`voicebot` `flush_mirror`) and the agent's webhooks (start / running / completed).
- Shared `services/general/tags_.py`: removes `[...]`, `<|...|>`, `<...>`; caller text = `user_input` keys or turns with role user; never touches `workflow` / `actions` (CSS selectors); streamed chunks keep their edge spaces.
- Switches reach the agent in the start-session body (voicebot preload, `tasks` StartAgentTask, callbot); added to `FLOW_KEYS` and `VoiceConfig`.
- Say node: `remove_tts`, `remove_tts_name`, `remove_stt`, `remove_stt_name` removed; `remove` is now its own list of regexes (DOTALL), applied to passed-on variables.
- Website: Behaviour knobs "Hide voice cues in text" (Speaking) and "Hide speaker labels in text" (Listening); Say node editor and docs updated. Dashboard transcript code unchanged. vite build passes.
- Needs a backend deploy; then run `bash benchmarking/tag_flags_test.sh` on the server. Not run yet (the local agent env can't install). Limit: a cue split across two streamed chunks isn't removed.
- Deployed on the Mumbai server (424a755); `tag_flags_test.sh` 13/13 pass. Turned on `remove_tts_tags` + `remove_stt_tags` for the two SFBC flows in use: Aya …564c35, Koga …de772a (backup `scripts/sfbc/backups/tags-2026-12-03T18-21-08-024Z.json`; the unused copies …adc05e, …c6709e left as they were).
- Sim check (r5-quick-start, sessions e49afe11 Aya, eebaba4c Koga): the browser got 0 `<speaker_N>` labels, where every earlier run had 4–24. The model wrote no voice cues in these short sessions, so cue removal was checked by the server test only; it runs through the same function on the same packet.

## 2026-12-17 — Public site rebuilt again: gold and dark cyan, avatars first, every screen shape (local copy, not deployed)

**What changed**
- All public pages are new. Plan and reasons: `docs/site-overhaul/index.html`. The look before this is in `docs/site-overhaul/before-gold-cyan.zip`. It replaces the white and yellow version in the entry below.
- Shared parts are in `components/site/` (Page, Section, Scene, Stage, Tabs, Accordion, Button, Field, Reveal and others) and their styles in `styles/site/`. Every class starts with `vx-`, so nothing reaches the dashboard.
- `styles/site/shapes.css`: own layouts for watch, small cover screen, phone, phone on its side, tablet, unfolded, half folded both ways, ultra-wide and large. The last line of the footer is different on each (`SiteFooter.tsx`).
- Menu: Products (Avatars, Phone agent, Website helper), Customers, Pricing, Docs, About, Contact, and Log in / Sign up joined. Joined buttons, number steppers and one-piece form fields are in `components/site/` (ButtonGroup, Stepper, Field).
- 33 nature photos, each used once, all dark cyan green with gold. Places: `lib/photos.ts`. Sources: `docs/photos.md`. Put any new photo through `scripts/photos.py` so it matches.
- Geologica replaces Anek Latin. The VAvo guide, its prompt and the old page components are deleted. `Vavo.tsx` stays for the dashboard.
- `site.css` and `home.css` lost only rules that no source file names.
- Privacy and Terms: the lines about the guide are gone. Nothing else in the legal text changed.

**Why**
The old pages sold three things at once and looked like a template. The 3D avatar is the main product, so it leads.

**State now**
- Login and signup: screenshots match the earlier ones pixel for pixel. Dashboard: source files untouched, not opened in a browser (needs a sign-in).
- Placeholders still to fill: avatar videos, the full conversation video, the founder's photo and story, phone recordings.
- Watch and fold layouts were checked in Chrome's emulation, not on real devices. Half-fold layouts need a Chromium browser; others get the unfolded layout.
- A live contact send, a live talk and a live call were not run.

## 2026-12-16 — Public site rebuilt: white, centre-first, works without AI (local copy, not deployed)

**What changed**
- Every public page opens with the heading in the middle and one big yellow button right under it. Plan and reasons: `docs/site-overhaul/index.html`.
- New look in `styles/pages.css` and `styles/nav.css` (classes start `vx-`), Anek Latin for headings. The menu's `.vx-top--light` class is what turns a page white. Docs, dashboard, log in, `/lab` and `/v` stay dark.
- `components/Vavo.tsx`: the face. Its right eye is the cursor in the demos.
- Demos that need no server: `FormDemo` (steps in `lib/samples.ts`), `MrNair` (drawing, three written answers), `CallScript` (written call; plays a real recording once one is in `assets/recordings`). Live demos sit below them when `SITE_DEMOS` has them on.
- Contact: one "Phone or email" box. A phone-only enquiry is stored with an empty `email` and the number first in `message`. The form starts with what the visitor tried (`lib/tried.ts`, this tab only).
- 404 finds pages by plain words. The home page's `GuidePanel` is gone; the guide opens from "Ask VAvo". Its prompt knows the new form labels.

**State now**
- See the entry below for what the live demos still need.
- Founder photo, name and note: `lib/people.ts`. The empty places show in development only.

## 2026-12-16 — Site redesign, steps 2 to 5 (local copy, not deployed)

**What changed**
- Every public page rebuilt on `components/page.tsx` + `styles/pages.css`. Thirteen marketing pages are now eight; `/pricing` is new (with a calculator). `/testimonials`, `/collaborations` and the `/calling/*` pages are 301s to the matching story. Orphaned components and page CSS deleted.
- Guide (`components/Guide.tsx`, `server/voice/guideCustoms.ts`, `prompts/guide.md`): answers by voice or typing, opens pages, fills the demo form (never sends it), and hands over to a demo. `lib/live.ts` allows one live agent at a time.
- Demos: avatars (three characters, no camera), one sample hospital, one call-me form. `SITE_DEMOS` switches each on; unset = none in production. The server functions check it too.
- The sample hospital uses `llm_webnavigation`, so the agent sees the page each turn. Its step is called `site_guide`, not `llm`: customs merge into the account's flow and leftover `llm` parameters broke it. The declaration and last button are `data-visitor-only`; the driver refuses them.
- `recording: false` on every site demo. The servers record by default, which contradicted the privacy page.
- `/data` is a development-only draft. Founder photo, name and videos show once added (`lib/people.ts`, `assets/people`, `assets/recordings`).

**Why (faults found by testing live)**
- The voice server now refuses speech configs without `model` and new nodes without `next` / `input_variables`. Both broke the demos; fixed in `roleplays/shared.ts`, `admissionsCall.ts` and `voice/completeNodes.ts`.
- Text typed before the agent asks for input is lost, and typing while it speaks cancels its remaining steps. Both now wait (`inputRequest`, `typeTo`).

**State now**
- Build passes. Pages checked at 320, 390, 768, 1280 and 1440 px, demos off and on.
- The avatar's face does not start: the avatar server answers "The user_api_key is not valid" for `VOXIO_USER_API_KEY` in `.env`. Voice only works.
- Not tested: a real phone call (its flow passes the backend's customs check offline), the contact form's send, speaking by microphone.
- The privacy page promises deletion after 90 days; no code does it.
- Before a deploy: set `SIGNUP_INVITE_CODE` and `SITE_DEMOS`, run on the npm SDK.

## 2026-12-15 — Public site repairs (redesign step 1)

**What changed**
Plan for every page: `docs/site-redesign/index.html`.
- Fonts: Figtree and Instrument Serif are served from `public/fonts` (`styles/fonts.css`). The Google sheet was a preload that a script promoted to a stylesheet; on voxio.in it never was, so every page showed the fallback face.
- Menu: `Navbar.tsx` rewritten. The same items on every page (Products drop-down, Work, Docs, About, Log in, Book a demo); no product tag, icons-only state or panel that opens itself. `styles/nav.css` replaces `nav-icons.css` in the bundle.
- Recordings: `lib/recordings.ts` reads the files in `src/assets/recordings`, so a player can't point at a missing file. `/calling` has two labelled placeholders for real calls; the accent section stays hidden until a clip exists.
- Sign-up is invite only: `/signup?invite=<code>`, checked on the server against `SIGNUP_INVITE_CODE`. `/signup` was open to anyone before. Log in, docs and llms.txt say so.
- Missing pages have a real screen (`NotFound.tsx`). `/test` is dev only.
- Echobotics is named as our sister company wherever it is presented or quoted.
- Removed: the links to the old call demo, "running on this site right now" and "the demos are live". About's language and price answers now match the product pages.
- The docs show the installed SDK version (`define` in `vite.config.ts`), was 2.0.0.

**Why**
Faults found while reading every page for the redesign. The 400 ms figure stays, by the owner's decision.

**State now**
Production build checked in Chrome: 20 addresses at 320, 390, 768, 1280 and 1440 px, every internal link, and a tampered invite. Not deployed. **Set `SIGNUP_INVITE_CODE` on the server before deploying**, or nobody can make an account.

## 2026-12-15 — Voice and face on one timeline (backend, off by default), double voice fixed

**What changed**
- Backend (uncommitted, not deployed): new flow / customs setting `media-timeline`. Every sample sent has a position (`voicebot/media/timeline_.py`). The lipsync engine draws the mouth for a position, and the video sender shows the frame for the voice right now. Frames no longer wait in line, so the face cannot stay behind.
- wav2lip's mouth is now placed at the moment it was trained for (65 ms into its window).
- Through a face, a supervisor's voice in a takeover is held 200 ms so the mouth can be drawn.
- Tests: `voicebot/tests/test_timeline.py` (simulated clock, old and new path) and `lipsync/tests/test_timeline_engine.py` (the real engine on its threads, stand-in model).
- SDK (`voice-bot-sdk`, unpublished): `agentVideo` is picture only, so a page can't play her voice twice.
- Website: the agent's video in `VoiceRoom.tsx` is muted, for the same reason.

**Why**
A client saw the face drift from the voice. Each part of the path (feeder, face engine, two senders) kept its own clock, so a slip was never corrected.

**State now**
Built, all tests pass, off for every flow. Not run with the real model, a GPU, the full backend or a browser. Next: one test flow with `media-timeline: true` on a test GPU server, 10/30/60-minute calls, then load. MuseTalk's mouth moment is a guess until checked. The old path stays until the new one is proven.

## 2026-12-13 — CAC Nigeria helpline workflow (Amaka), draft only

Nothing saved to the database. Everything is in `scripts/cac-nigeria/`: `facts.md` (what she knows) + `talk.md` (how she talks, each rule once) → `build.py` → `workflow.json`, same node shape as the St. Edmund's flow. Bedrock `global.anthropic.claude-haiku-5-5`, `ap-south-1`, effort low.
- Facts come from CAC's Chroma store (copy in `D:\chroma_backup`, read-only) and the fee table in the live chat's prompt, which matches the 29 May 2025 Gazette. A few current facts (contacts, July 2026 strike-off notice, Ministry of Interior, Nigeria Revenue Service) are from the web.
- `audit.py coverage`: checks 4,966 real questions from the old chat log against the notes and the store. `audit.py grounding <run>`: lists claims the notes don't support. Use these before editing the prompt.
- Cause of wrong answers: gaps in the notes, which the model fills from memory. Covered gaps were filled; the rest are listed in `facts.md` as things she does not have.
- `test.py`: 37 scripted calls, 173 replies. All valid JSON; first word about 1.06 s median from a laptop. Not tried on a real call, voice or the deployed agent.
- llm-streaming gives the model no date, so she never totals missed years (needs a backend update).
- Later the same day, after a real call ("works, but too straight to the point"): replies now react to the caller and sometimes ask a follow-up (about 3 in 10). Median 25 → about 35 words. The sample calls in `talk.md` steer this most: when every sample ended in a question, so did 80% of replies.
- New greeting: executives offline until tomorrow ten a.m. It is fixed text, so it is only right for an after-hours line.
- Private company registration and annual return fees are now full lists in `facts.md`. Haiku got the rounding sum wrong (quoted 21,000 for 7.5 million capital; right is 81,000). `python fees.py 10` checks the amounts: 149 of 150 right; the miss mixed the two lists at 200 million.
- A second real call looped on "I'm a virtual assistant, but I know CAC matters well" when asked how she was and her name. Cause: that exact line was quoted in the prompt. Removed; `talk.md` now has small-talk and no-repeat rules with a sample chat. Calls `frank`, `playful`, `pidgin-play`, `friendly`, `repeat` and `stuck` (starts mid-loop) cover it.
- Bedrock spend about 1.8 USD, list price.

## 2026-12-12 — Engine 2: `"end": true`, and late output pushed to the browser (client request)

Backend, uncommitted; needs a deploy of agent + voicebot. Only flows with `"engine": 2` change.
- Earlier the same day, live: two runs of the client's shape (parallel Sonnet graders) on `gpu.agent.voxio.in` passed. Goodbye turn closed in 0.14–0.16 s; feedback, score and rubric all saved.
- `"end": true` on any node finishes the flow once it has run: an `ended` line is sent, later input runs nothing. Input is also ignored (`"ended": false`) while the last steps still run and nothing waits; before, it restarted the flow.
- Late output never reached the browser without another turn because voicebot only read turn replies. Voicebot now listens to the agent's events stream (`voicebot/session/late_.py`) and sends it on the data channel at once; spoken output waits until no reply is being made. Each late line has a `late_id`, so it isn't delivered twice. Late streamed replies still wait for the next turn.
- Also fixed: a barge-in, or a failed turn, could make engine 2 forget the step it was waiting at, and the next input restarted the flow.
- Tests: `agent/tests/test_branch_engine.py` and `voicebot/tests/test_late.py` pass with stand-in steps and connections. Not run on a server or a real browser session yet: after the deploy run `python agent/tests/live_end_and_late.py`, then one browser session.

## 2026-12-11 — Live demos removed from the public site

- `/calling`: the "Have it ring your phone" section (`CallForm`) is gone; the hero button is now "Book a demo" → /contact; the "Try it" hints and jump links on the six steps removed; lede no longer says it is about to ring you.
- `/avatar`: the "Talk to one now" section (`DemoPicker` / `VoiceRoom`) and the steps' "Try it" hints and links removed.
- `/webnav`: the "Watch it use the page" section (`WebActionRoom`) and the steps' jump links removed.
- The components and `/lab/$page` are left in the code (unlinked from the site).

## 2026-12-11 — No test / real split: every session is shown and counted

The owner's own tries are sessions like any other. Removed the split everywhere:

- `server/sessions.server.ts`: no `test_sessions` join, no `test` label; `totalsOf` gives sessions / minutes / completed / last session for all sessions. `testIdsOf` and `markTests` removed.
- `api.ts`: `markTestSession`, `claimTestSessions` and the phone-test marking removed; Flows list `tests` field removed. `saveTestSession` still keeps a Test-tab session's actions and message log on its row.
- Pages: Home and the sessions table lose the Real / Tests filters and the Test chip; flow page shows "Sessions" (no Tests figure); flow status is Not tried / Live / Quiet (no "Tested"); `lib/dashboard/testSessions.ts` deleted; browser/chat tests and the dashboard layout no longer mark anything (those files are back to the commit).
- Ask Voxio (`account_overview`, `list_flows`, `search_sessions`, `get_session`, `session_stats`), insights, leads, knowledge gaps and VAD count every session. VAD's saved `defaults.test` / "Test" field are left in the spec (saved dashboards may name them) but no longer filter anything.
- In-app docs (Flow status, Testing) updated.
- Database untouched: `test_sessions` and old `extra.test` flags stay, unread.
- Checked: for each of Kapil's flows the table, flow page, Home and Flows list agree (e.g. Yellow Ribbon 8 sessions / 34 min); Home 97, as voxio.in.

## 2026-12-11 — Sessions: one reader, one set of rules (root fix)

Sessions were read in eleven places, each with its own idea of "test", "minutes" and "completed", and written by two writers (voice backend + the website's whole-flow save). Now:

- `server/sessions.server.ts` is the only way the website reads sessions, and holds the rules: test = in `test_sessions`; minutes = `sessionMinutes` (talk time rounded up per session, text-only sessions estimated from their words); completed = no status or `completed`. `listSessions` (list rows: search text, first words, replay kind, labels; no whole transcripts), `totalsOf` (per-flow real / tests / minutes / completed / last real), `getSession` (one whole session), `markTests`, `keepTestDetails`.
- Sessions are no longer part of the flow document (`FlowDoc.sessions` removed): `flowInclude`, `flowDocOf`, `flowOps` and the flow cache don't carry or write them. Saving a flow can't touch a session row.
- The voice backend is the only creator of session rows. `saveTestSession` does one targeted `INSERT … ON CONFLICT DO UPDATE` merging the test's actions / message log into `extra` (no more load-whole-flow-then-diff, which could race the backend's insert).
- Readers moved onto it: Home (`getOverview`), flow page (new `getFlowSessions` loader), Flows list (`totalsOf`), replay (`getSessionDetail`), Ask Voxio (`account_overview`, `list_flows`, `search_sessions`, `get_session`, `session_stats`, the test filter), insights, leads, knowledge gaps, VAD.
- Ask Voxio figures now match the dashboard: real sessions by default, billed minutes with chat estimates (was raw seconds ÷ 60, tests included, chats 0).
- Sessions table: rows are slim; opening one fetches the whole session.
- Transcript helpers (`spoken`, `transcript`, `firstWords`) moved to `lib/dashboard/transcript.ts`, shared by the server and the replay.
- Checked on the database: for every one of Kapil's flows the Flows list, flow page and Home agree (e.g. Yellow Ribbon 6 real / 2 tests / 25 min). Home for the busiest account: 0.95 MB (was 5.2 MB with every transcript).

## 2026-12-11 — Tests vs real sessions: one source of truth (test_sessions)

Home, a flow's page, the Flows list and Ask Voxio each decided "is this a test" differently (browser localStorage, an `extra.test` flag saved only if the Test tab was still open when the session ended, or not at all), so localhost and voxio.in showed different counts.

- New table `test_sessions` (migration `20261211090000_test_sessions`, carries over the 129 `extra.test` rows). Written by `markTests` in `server/dashboard/api.ts` the moment a test has its id: browser/avatar tests on connect, chats on start, phone tests when placed; again on save as a backstop.
- Every reader takes `test` from it: `store.server.ts` (flow pages, via `flowInclude.testSessions`), `getOverview` (Home), the Flows list counts, `getSessionDetail`, Ask Voxio's session search.
- `lib/dashboard/testSessions.ts`: no more localStorage; each browser's old list is sent once (`claimTestSessions`) and dropped.
- Home: real sessions / tests filter like a flow's page; usage figures count real sessions only.
- Home load: sessions now come with only their spoken words, cut to 1,500 characters in SQL, instead of whole transcripts.

## 2026-12-11 — "Speaks like your callers" section

- New `components/SpeaksLocal.tsx` (+ `styles/speaks-local.css`): one audio clip per tested country (IN Hinglish, SG m/f, HK, JP), on `/calling` (before proof) and `/avatar` (before pricing).
- Clips load from `public/audio/accents/<file>.mp3`; a missing file shows "Clip coming soon". TW and AU held back until their retests pass.

## 2026-12-10 — Site copy for selling: three doors, Book a demo, avatar price by country

There is no free tier, so every "Start for free" is gone: calling pages say "Talk to us", everything else "Book a demo".
- Home: H1 now names the three jobs (answer calls, train people, guide the website) for search and for the six-second scan; section "Start with the one you need"; proof is a number (SIT 100–150 students → all); new "How our agents behave" block (says it is AI, no invented urgency, fine to check with family or team); closing line says we won't chase a no.
- Avatar: proof section moved above the demo; "how" section reworded so it no longer mocks role-players or trainers; new "What it won't do" section with a founder quote (placeholder wording, attributed to "Founder", marked in the code for replacement); price note "subject to change as per configuration".
- Avatar price in the visitor's currency: `/api/price` + `src/server/pricing.ts` + `LocalPrice` component. Country from `geoip-lite`'s bundled database (no IP leaves the server), rates from frankfurter.dev (ECB), cached a day. Shown as "(about S$0.13)" next to the rupee price, client-side only, so search engines index the rupee price. India, unknown countries and any failure show rupees only.
- SEO titles/descriptions rewritten for home, /avatar, /calling, /webnav around searched phrases. Calling hero says it tells callers it is an AI.
- State now: typechecks; checked on dev (port 3001): US IP → USD, SG → SGD, IN → rupees only. Behind nginx, `x-forwarded-for` must be passed through or everyone gets rupees. `geoip-lite` added as a dependency (its database ages; `npm run updatedb` in its package refreshes it).

## 2026-12-11 — Turn timing log for stt-native (backend, logging only)

Problem: the STT ends a turn in a breath between two sentences, so the agent answers half, or the second sentence lands in the next turn. Before changing turn logic we log what really happens. No decision changed.
- New `tasks/vad_/turn_log_.py`, called from the shared turn task (`tasks/vad_/task_.py`, callbot and voicebot, stt-native only). Lines tagged `[TURN-LOG]`: speech started, each final (arrival time, audio span, word count; the words only in dev), end marker, SEND to agent (untranscribed audio, last final, last voice), and the first words after a SEND (gap after the last sent word, spoken BEFORE or after the send, agent speaking or not).
- Soniox client: messages carry `audio-start-ms` / `audio-end-ms`; `audio_sent_ms` counts audio sent on Soniox's clock. Other STTs show `?`.
- "Last voice" only on phone calls (packet loudness check); browser stt-native has no local voice check.
- Next: collect logs (`grep "\[TURN-LOG\]"`), then decide the wait/merge rule (late words appended to the turn's variables).

## 2026-12-10 — Callbot records calls itself: stereo, caller left, AI right (backend, not deployed)

Backend only, uncommitted. Plivo's `<Record>` gave a mono file; callbot can now record each call itself into one stereo MP3 on one clock.
- New `callbot/src/callbot/recording/`: the caller packet (after it is queued for STT) and the AI chunk (after `playAudio` is sent) are each only appended to a list, the same bytes, nothing more. Writing to disk every 5 s, building and uploading the MP3 all run in a thread. Any recorder error switches it off for that call; the call is not affected.
- AI channel as Plivo played it: each chunk starts after the previous one, or when sent; `clearAudio` (now one `_clear_audio()` helper in `actions.py`) cuts what was not played. Caller channel by Plivo's packet timestamps, so lost packets become silence.
- `callbot/config.yml` `recording.source`: `plivo` (default, as before) or `ours` (takes `<Record>` out of the XML). Back to `plivo` = old behaviour, no deploy. If the XML can't be parsed the call keeps `<Record>`.
- Flow setting `recording` (default true; also works in customs; added to `FLOW_KEYS` and `VoiceConfig`): false = no audio kept, transcript, tokens and minutes still saved.
  - Callbot: neither Plivo nor we record (`<Record>` removed, no Plivo fetch); minutes from `connected_at`.
  - Voicebot: no recorder (`RecordingConfig(enabled=…)`). Its minutes used to come from the recording's length, which would have been 0, so a new connected-time counter (`WebConfig.connected_s`; time away not counted, carried across a worker handoff) gives the length instead.
  - Not in the website yet.
- Hangup: our file goes to R2 at `sessions/<session_id>/call-<call_uuid>.mp3` (same bucket as browser sessions), waiting at most `upload-wait` (20 s); otherwise the session is saved without the link.
- Tests: `callbot/tests/test_recorder.py` passes locally (channels, barge-in cut, lost packets, broken recorder never raises, about 270 ns per tap). Server: `bash benchmarking/callbot_recording_test.sh`, then one real call with `source: ours`.
- Not recorded by ours: the part after a transfer to a person (`dial_xml`), and IVR menus before the AI.

## 2026-12-08 — Prompt types: new language types in the dropdown

Backend `27153c7` added the new prompt types under `agent/assets/prompts/base`. The `prompt_template` dropdown (`src/lib/workflow/registry.ts`) and the Prompt templates docs table (`src/lib/docs/agent-pages.tsx`) now list them all:
- `hinglish` (fixed main, 3,800 words) and `hinglish_short` (squeezed, 2,916 words); `hinglish_llm` kept.
- `australian_`, `hongkong_` (Cantonese), `japanese_`, `taiwanese_` + `female`/`male`, each with a `_short` version (the long one is the main).
- `singapore_female`/`singapore_male` (one version only); `sales` (one version only).
- Checked: every dropdown option has a backend file. Backend files not offered on purpose: `return_prompt`, `streaming_return_prompt`, `web_action_*` (used internally).
- Sources: `D:\vx\research\tests\` (hkjp, taiwan, australia, hinglish/fresh, sghk); method and results in `tests/compress/LOG.md`.

## 2026-12-03 — SFBC report 5: every point checked on the live GPU server

**What changed**
- Checked the deploy: backend d1e5768 is on the GPU server, the voicebot restarted after it (2 Dec 19:10 IST), `report5_server_test.sh` gives ALL OK, and all 4 SFBC flows carry the report-5 config.
- Five new sim scenarios in `scripts/sim-patient/sim-run.mts` replay SFBC's script for either case (`r5-filler-pauses`, `r5-summary-pauses`, `r5-quick-start`, `r5-fillers-alone`, `r5-idle`). A new step, `afterSpeaking`, starts the student right after she stops.
- Fix found by the tests: Soniox wrote a lone えーと as「え。」, which was not a drop-word. So a held うん went out together with it, and she answered「え、佐々木さん？なんかありました？」. The drop-words now also include え and あー, on all 4 flows (`apply-report5.mts`; backup `scripts/sfbc/backups/report5-2026-12-03T09-02-13-840Z.json`). Only a piece made entirely of these words is dropped, never part of a word.
- Test tab: the live transcript showed [sad] / [hesitant]. Its own `spoken()` and the voice server's transcript messages bypassed the SDK's cue removal. Decided: the dashboard stays as is; the speak node output will drop the cues instead (backend). The noCues edit to BrowserTest.tsx was reverted. The saved transcripts were already clean.

**Results (GPU server, 3 Dec, 08:56–09:08 UTC; one real call each on SFBC's flows)**
- Issue 1, pauses: えーと…痛みは…1日のうちで…いつが強いですか (1.5 s pauses) arrived as 1 turn with 1 answer. So did えーと…どんなときに…悪くなりますか and the 4-part summary. `[OPEN-END]` waited on は/で/に/から, and `[DROP-WORDS]` removed えーと.
- Issue 2, clipped start: questions asked 150 ms after she stopped were complete (今日は…, 眩しく…). One came back as「ナクシットしていることは…」, which was misheard at the start rather than cut. There were no `[FLOOR]` lines, so the student never spoke while a reply was being generated.
- Issue 3, fillers: after the drop-word fix, うん, ええと and えーと on their own got no reply, and the next question got exactly one.
- Issue 4, idle: the line「あの…聞こえていますか？」came 20 s into the silence and again 24 s later. In report 5 it never came because `time-period` was 1000 (seconds) and was only changed after their test.
- Issue 5: their 2 Dec sessions (29a086d6 Aya, d84e940b Koga) are saved with no cue tags, and with 2 and 4 `<interrupted by user>` markers. The tags SFBC saw were in the Test tab's live transcript, which is now fixed. The marker only exists in the saved transcript (session replay), not the live view.
- A false lead: an English line ("Are you the therapist…") in the log during the Aya run came from another user's HKU session on the same server.

**Still open**
- These test calls left 6 sessions on SFBC's flows (3 Aya, 3 Koga, 3 Dec ~08:56–09:08 UTC).
- Synthetic voice only: a real headset can differ, especially for clipping.
- Prompt matters, untouched because the prompts are frozen: Aya's "laptop on lap", what triggers her mood disclosure, and whether the opening is credited in the evaluation.

## 2026-12-03 — Website on voxioagent 3.2.3 (npm)

**What changed**
`package.json` `voxioagent` moved from the local `file:` link to `^3.2.3` from npm (published today with push-to-talk). The Test tab's Hold to talk button and Space key now work: they appear when a call is push-to-talk (the flow's Behaviour → Turn-taking → Hold to talk, or the test's own settings).

**Verified**
Installed 3.2.3 contains `talkStart`; `vite build` passes.

## 2026-12-03 — Hold to talk (push-to-talk), end to end

**What changed**
Voice calls can now be "hold to talk": the caller holds a button or Space while speaking and lets go to send. Pauses and background noise no longer end their turn, and pressing stops the agent. Built in three places, none committed or deployed:
- Voice backend (vx-backend-monorepo, working tree only): the design on branch `dev-chirag` ported onto `gpu/dev` and adapted to today's turn code. The mic is shut until the key goes down; 300 ms from before the press is replayed so the first word isn't cut; it keeps listening 250 ms after release, waits 400 ms for the last words, then answers. A quick re-press continues the same turn, an empty tap sends nothing, a key held over 120 s is let go by the server. Doc: `voicebot/PUSH_TO_TALK.md`; log check: `voicebot/harness/ptt_server_test.sh`.
- SDK (voice-bot-sdk, unpublished): `pushToTalk` option, `talkStart()` / `talkEnd()`, a Hold to talk button and Space key in the voice button and avatar widgets, tap-to-toggle mode, automatic release when the window loses focus. If the flow turns it on, the server tells the SDK and the button appears without any page change.
- Dashboard: Behaviour → Turn-taking → "Hold to talk" with its four timings (web calls only). The Test tab shows a Hold to talk button (and Space) during such a call, once the website is on the new SDK.

**Why**
Asked for hold to talk in the SDK; it only existed in internal-shortlisting and on the unmerged `dev-chirag` backend. Researched first: hold to talk replaces silence detection (OpenAI Realtime, LiveKit, Agora do the same), and the known traps are clipped first/last words, a key-up that never arrives (focus loss, cancelled touch), key repeat, Space while typing and accessibility. Each is handled.

**Files**
- Backend: `dcs/src/dcs/voice_/config_.py`, `voicebot/src/voicebot/connection/services_.py`, `tasks/src/tasks/receiver_/task_.py`, `tasks/src/tasks/vad_/task_.py`, `voicebot/src/voicebot/session/{pipeline_,session_}.py`, new `voicebot/PUSH_TO_TALK.md`, `voicebot/harness/ptt_server_test.sh`
- SDK: `packages/client/src/{session,index}.ts`, `packages/widget/src/{session-element,strings,cdn}.ts`, new tests `packages/{client,widget}/test/push-to-talk.test.ts`, `CHANGES.md`
- Website: `src/lib/dashboard/knobs.ts`, `src/components/dashboard/test/{BrowserTest,LivePanel}.tsx`, `src/styles/dashboard-m3.css`

**Verified**
Backend: all six files compile; an offline run of the real press/release/gate code passed (re-press during post-roll gave one turn "hello world", watchdog released a stuck key, pre-roll replayed exactly 300 ms then live audio). SDK: 456/456 tests, all packages type-check. Website: `vite build` passes. Not yet tried on a live server.

**Pending**
We need a backend update (deploy the voicebot/dcs/tasks changes), then publish the SDK and bump the website's `voxioagent`. Then test from the dashboard and run `bash voicebot/harness/ptt_server_test.sh follow`.

## 2026-12-01 — Callbot key-press menu (press 1 staff, 2 AI), backend, uncommitted

- vx-backend-monorepo (not committed): `callbot/connection/ivr_.py` (new), `routers/plivo_/ivr/` (new), answer + hangup routes, `connection_manager.ivr_menu`, `services` FLOW_KEYS + `ivr`. Off unless a flow has `ivr.human_number`.
- Harness: 8 new `ivr` scenarios, full suite 36/36. Server script `callbot/harness/ivr_server_test.sh`.
- Plan updated: `docs/CALL_TRANSFER_IVR_PLAN.md`. Needs a backend deploy (callbot + services) and pm2 restart.
- Part 2 (same day): AI hands a live call to staff. `transfer: true` from the LLM or key 0 -> Plivo Transfer API then stream close; `/plivo/transfer/{call_uuid}` rings staff. Also touches shared `tasks/actions_/task_.py` (reads `transfer`; voicebot ignores it). Harness 39/39; voicebot tests unchanged (4 pre-existing site-knowledge failures). Deploy also needs tasks.

## 2026-12-01 — Download the audio of avatar sessions

- `SessionsTable.tsx` (replay dialog): when a session has both an avatar video and a separate audio recording, a "Download audio" button sits in the dialog's top actions and saves `session-<date>-audio.<ext>`. The video keeps its own Download; phone and audio-only sessions already had one in the audio player.
- Uses the same fetch-then-save as the players (signed links are on another origin), with an open-in-new-tab fallback.
- Checked with `tsc --noEmit` (clean). Not built; :3000 shows it after a build and restart.

## 2026-11-30 — Web-nav lab and VAD for resellers and admins only

- Roles: admin sees everything; reseller gets the Web-nav lab and VAD; a plain user gets neither. Before, the lab was admin-only and VAD was open to every user.
- `store.server.ts`: the role cache keeps the role itself; new `hasLabs(user)` (admin or reseller). `isAdmin` unchanged.
- `numbers.ts`: new `getHasLabs` server function. Sidebar (`dashboard.tsx`): VAD and Web-nav lab show when `labs`; Numbers stays admin-only.
- Pages redirect to /dashboard without access: `/dashboard/webnav-lab`, `/dashboard/dashboards`, `/dashboard/dashboards/$dashId`, `/lab/$page`.
- Server checks: `server/demo/api.ts` and `server/demo-sites/api.ts` use `hasLabs` instead of `isAdmin`; `api.vad.ts` returns 403 to a signed-in plain user on its owner paths (list, edit, create, widgets). Shared VAD links (viewer logins, key holders) are unchanged.
- Checked with `tsc --noEmit` (clean). Not built: :3000 still serves the old build until a build and restart.

## 2026-11-30 — Web session replay: steps grouped by question, in the page's own words

**What changed**
- Dashboard replay (`src/components/dashboard/SessionsTable.tsx`):
  - Web sessions with steps show their recording again (before, the player was hidden for them).
  - The old flat timeline is replaced by `Story`: each step sits under the visitor question that led to it.
  - Each step reads as a verb plus what it touched and the page title (for example "Highlighted · B.Tech CSE
    ₹1,36,780 · on Programmes & Fees"). The selector shows only when nothing better was recorded.
  - Times seek the recording, and the playing step is outlined.
- `store.server.ts` and `types.ts`: `WebActionEvent` gains `label` and `title`.
- SDK (`voice-bot-sdk`, uncommitted, not published): each ack, including `navigating`, now carries `label` (the
  touched element's aria-label, its field label, or its visible text, at most 120 characters, never a field's
  value) and `title` (the page title). The new `stepWords()` lives in `web-actions/runner.ts`. Four tests were
  updated for the extra field, and `test/step-words.test.ts` is new. 439 of 439 tests pass.
- Backend (`vx-backend-monorepo`, uncommitted): `rtc_actions_.py` reads `label` and `title` from the ack and
  stores them in each `extra.web_actions` entry. `voicebot/tests/test_web_action_resend.py` has 3 new cases;
  all 6 pass.

**Why**
The web replay showed selectors and a guessed line of speech, with no recording. Recording what the visitor
does on their own (their clicks, scrolls and pages, rrweb, or how the visit ended) was ruled out of scope.

**State now**
- `vite build` passes. The new replay has not been checked by eye on a real session yet.
- Label and title only appear after the SDK is published (with the website's voxioagent bumped) and the
  backend file is deployed. Older sessions still show the grouped view, using selectors.

## 2026-11-28 — Web-nav lab: public demo links to the sample sites; tidier page; Voxio colours

**What changed**
- The three sample sites now live in the repo, in `demo-sites/` (`haatbox`, `tripnest`, `jnu-jaipur`). The two
  `server.mjs` files export `handle(req, res)` and still run on their own.
- A public link, `/d/<code>/…` (`src/routes/d.$.ts`), serves one site with the voice button on every page. The
  site's absolute paths are rewritten to the link's prefix, and each page gets a "Voxio demo · not a real site" note.
  `/d/<code>/__voice/rtc/*` relays the call to the voice server and adds the link creator's account key, so that key
  never reaches the page.
- A new `DemoLink` table in Prisma holds each link's site, flow, a copy of the look, expiry and revoke time.
- Admin-only server functions in `src/server/demo-sites/api.ts` make, list and revoke links.
- Dashboard → Web-nav lab has a new "Share a demo site" card. You pick the site, the flow and how long the link lasts:
  1 h, 1 d, 7 d, 30 d, or a custom length from 5 min to 30 d. You can copy, open or revoke each link.
- Removed from the lab page: the intro text, "Pick a flow", "Open the site and talk", "The visitor's words", "What to
  try", and the sub-lines under each section. The Options → Flow dropdown now drives the per-flow sections. Every
  option row now has its label on top.
- The look's colours now come from `src/lib/lab/look.ts`: mint `#5ee6c8` as the main, cursor and on-call colour,
  periwinkle `#8b9cff` for acting, apricot `#ffb27a` for asking. A colour that isn't saved now falls back to these,
  where before it fell back to the SDK's indigo. Saved old default colours are moved over.

**Why**
So the team can share a demo with anyone, with no login, for a limited time.

**State now**
- Run `npx prisma generate` and `npx prisma db push` (with :3000 stopped) before using the links.
- The deploy must include `demo-sites/` and `node_modules/voxioagent/dist/voxio.js`.
- Site serving was tested locally: every page, script and API, and the rewritten scripts still parse. A live call
  through `/d/` has not been tested yet.

## 2026-11-24 — PDF map prototype: where things are in a PDF

**What changed**
`docs/PDF_MAP_PLAN.md`; `src/server/pdf/pdfmap.server.ts` (`mapPdf`, `whereIs`, `readPages`, on `unpdf`);
fixtures + generator in `scripts/pdfmap/` (PyMuPDF), tests `scripts/pdfmap/pdfmap.test.ts`, `inspect.ts`.
Lipsync: a gesture now waits for main to finish its loop (backend `base_.py`, new loop test).

**Why**
University answers live in PDFs she couldn't read; the map lets her find the right pages and read only those.

**State now**
37/37 on generated fixtures. Not wired into calls. Next: real university PDFs.

## 2026-11-24 — Multi-tab: she walks with the visitor across tabs and subdomains

**What changed**
`docs/MULTI_TAB_PLAN.md`. SDK `tabmove.ts` + `session.ts`: sister-site links (another subdomain) carry a one-time
`#vx-tab` token so the call moves to the new tab when the visitor is on it; the old tab gets `moved` with a return token
and takes the call back when they return. Snapshots carry the tab id. Voicebot: `tab_token`, `moved` on `attach`, and
`web_context_` remembers each tab's page (OTHER TABS), says the switch once, and says when the visitor is on a tab she
can't see.

**Why**
Universities link to `apply.` / `results.` subdomains in new tabs; she stayed behind and answered from the old page.

**State now**
SDK 435/435, `test_tabs.py` 7/7 locally. Not committed; with the single SDK release. Needs the SDK on each subdomain.

## 2026-11-23 — Screen share for vision; live takeover decisions

**What changed**
- Screen share (`docs/SCREEN_SHARE_PLAN.md`). SDK: `media.screen`, `shareScreen()` / `stopScreen()`,
  `canShareScreen`, `sharingScreen`, `screenShare` event, a "Sharing your screen · Stop" pill, and a
  `request_screen` web action (she asks on the island, the visitor's Yes opens the browser picker). The screen
  replaces the video track on the same sender (no new offer); `{type:"video_source"}` tells the server.
- Voicebot: `_handle_video_source` in `session_.py` tells running and turn vision; vision switches to a screen
  prompt (reads text and UI, never reads out secrets) and sends a still screen only when it changes. Vision
  frames rest during soft idle (`tasks/receiver_/task_.py`).
- `docs/LIVE_TAKEOVER_SPEC.md` §6: the open questions are decided (held node erased and skipped, one supervisor,
  voicebot only, live caption yes, routing needed).

**Why**
Vision could only see the camera; the agent couldn't look at what the visitor is stuck on.

**State now**
SDK 429/429, backend `test_idle.py` all pass locally (turn-vision test runs on the server, needs cv2). Not
committed; ships with the single SDK release. Takeover "skip the held node" still needs an agent code change.

## 2026-11-21 — Greeting cache live; soft idle (GPU/CPU while nobody talks)

**What changed**
- Greeting cache checked on the GPU server: lipsync tests 6/6 with real torch, voicebot 10/10 (one test used random noise as a "mouth"; now a smooth image). Live: `audio hit (157 KB) in 4 ms`, `video hit (76 mouths) in 17 ms`, lips in sync.
- Research reports: `reports/Idle GPU release and fast resume.md`, `reports/WebRTC idle compute root design.md`; plan `docs/GPU_IDLE_PLAN.md`.
- Backend (uncommitted, `vx-backend-monorepo`): soft idle. After 3 min with nobody speaking (floor: never sooner) the session makes no idle frames, the video track sends nothing (no encode, no RTP; recorder still gets a frame a second), and silence isn't streamed to Soniox/Deepgram (last 1 s held, sent first when speech starts). Wakes on speech, her speaking, typed input, or the tab coming back; nothing is torn down. `dcs/voice_/idle_.py`, config `session.idle`.
- One shared warm wav2lip model per process (`lipsync.wav2lip.shared`), only for engines that declare a stateless model (`SHAREABLE_MODEL`); others keep a copy per session. Bench checks shared outputs are identical to own-copy outputs.
- Admission: optional `session.max-active-sessions` counts only sessions not idle; `resume-reserve` places are kept for resumes.
- SDK (unreleased): sends `{"type":"visibility","hidden":…}` on the data channel.
- Tests: `voicebot/tests/test_idle.py` (11); GPU benchmark `lipsync/tests/bench_gpu.py`.

- B5 Stop (`docs/WEB_NAV_AVATAR_PLAN.md`): SDK Stop now also sends `{"type":"stop"}`; the voicebot (`session_.py` `_handle_stop`) cuts her reply like a barge-in (always, even a no-interrupt line) and drops a reply still being written, so the lips stop with the voice. Older servers ignore it. Tests: backend 3 in `test_idle.py`; SDK `stop-server.test.ts` (2). Full SDK suite 424/424.

**Why**
An idle visitor held a whole session's GPU memory and CPU (25 fps decode + VP8 encode + recording) and streamed silence to the STT.

**State now**
Not yet run on the server. Run the tests and benchmark there, then restart.

## 2026-11-20 — Web nav with a face: live tests, resume, SDK ack outbox

**What changed**
- Face stutter, real cause (measured in real Chrome via the launcher's `--connect-test`): packet loss on the TURN relay all call long + a ~100–150 ms playout buffer, so each re-sent packet came too late (1–4 freezes/s, gaps to 440 ms; bitrate stuck at aiortc's 500 kbps, qp ~70). SDK option `playoutBufferMs` sets `jitterBufferTarget` on her audio and video (in sync). Launcher uses 500 ms: 0 freezes in 14 s, 23–25 fps shown, gaps ≤118 ms, even at 15 lost packets/s. Cost: ~0.35 s more voice delay.
- Start cushion (face stutters for 1–5 s at the start: the video's bitrate ramps up over a relay). Backend `lipsync-client-ready` (+ `-timeout`, default 6 s): the greeting waits for the browser's `video_ready` (`pipeline_._wait_for_client_video`; test `voicebot/tests/test_client_video_ready.py`, 6). SDK: watches the incoming video, sends `video_ready` and emits `agentVideoReady` once 1 s at ≥22 fps with no freeze (gives up at 6 s). Lab launcher turns it on and shows the face only then; `/webnav` shows on `agentVideoReady` or after 6 s (cushion flag not sent there until the SDK is published).
- Lab launcher: face ON by default (`--no-face` for voice only, `--face <uuid>` for another; default `dad67919…`), "Show a face" toggle (on) on the Web-nav lab's Open website; `--connect-test` also checks the face and saves a screenshot. Uses the GPU voicebot, adds the face/lipsync customs and the video graph, and shows her face fixed bottom-left (200 px) on the real site. Checked live with the lab flow: video, reply and web actions.
- `/webnav` now starts on "With a face" (placeholder face; "Voice only" still one click). `src/components/WebActionRoom.tsx`.
- Live tests on `gpu.voice.voxio.in` (`scripts/webnav-avatar/`): `live-face.mts` (student types via `sendText`; prints a per-second timeline of voice state vs face change) and `live-resume.mts` (`MODE=reload` or `MODE=drop`; `dump-customs.mjs <out> noface` for voice only). Face path now sends the STT `model` the avatar server requires (`withSttModel`).
- SDK (`voice-bot-sdk/packages/client/src/session.ts`, unreleased): acks that can't be sent while the connection is down are kept (sessionStorage `voxio_acks`, per session) and sent when a channel opens; an action id already answered is answered again instead of run twice. Test `packages/client/test/ack-outbox.test.ts` (4).

**Why**
After a dropped connection the server never got the in-flight action's ack, dropped the rest of the reply, and she skipped steps.

**State now**
Face, reload resume and drop resume all pass live. Drop: with the fix she finishes every step. Reload mid-action still skips the steps after it (same without the face): the new page never sees the action that was in flight; needs a backend resend after a resume. Backend resend now written (uncommitted, `voicebot/src/voicebot/actions/rtc_actions_.py`): while waiting for an ack, if a new data channel has opened, the same action (same id) is sent again with a fresh wait — only when the SDK sent `client_caps {acks:'remembered'}` on channel open, so older SDKs never run an action twice. Test `voicebot/tests/test_web_action_resend.py` (3). Live after deploy (session d263a447): after the reload, Delhi was resent and run, and she carried on through the hospital and appointment-type steps (that run had no lost action). Forced case (`LOSE=1`, first page never acks; session da90b602): the same action id was resent on the new page 1.6 s after the rejoin, ran once, and all 8 steps through Proceed followed. SDK fix needs a publish to reach the website. `ide-graphics` test fails before and after (unrelated).

## 2026-11-19 — Web navigation with a face (Phase 1)

**What changed**
Plan in `docs/WEB_NAV_AVATAR_PLAN.md` (server-side wav2lip; bottlenecks B1–B7 and optimisations O1–O5 listed, optimise later).
- Backend (uncommitted): `lipsync-voice-first` (flow/customs, default off). An avatar session with `warmup-agent` speaks the greeting at once instead of waiting for lipsync; the face joins when ready. `dcs/voice_/config_.py`, `voicebot/connection/services_.py`, `voicebot/session/pipeline_.py` (`holds_for_lipsync`). Test `voicebot/tests/test_voice_first.py`.
- Website: `/webnav` has "Voice only / With a face". With a face, `startRoomSession({avatar:true})` uses the avatar voicebot through `/api/rtc-proxy`, the video graph, and `webnavAvatarCustoms` (wav2lip low, voice first, one face). The session is stored as `wa-<surface>:face` so the proxy signs it. The face shows in the dock in place of the orb. `proxyFetch` moved to `src/lib/rtcProxy.ts`. Test `scripts/webnav-avatar/test-customs.mts`.

**Why**
The web-nav agent can show a talking face while it drives the page.

**State now**
Unit tests pass (6 backend, 15 website), vite build passes. Not run live: needs the backend pushed to the avatar server. Face is a placeholder (Jeremy's main face; `WEBNAV_FACE_UUID` overrides). Known: the panel can show black frames until lipsync's first frame; Stop doesn't freeze the lips (Phase 2).

## 2026-11-18 — Spoken-history: keep only what she actually said when cut

**What changed**
Backend (uncommitted, for the user to push). New turn-guard option `spoken-history` (off unless set). When her reply is cut, the agent's conversation histories and the voicebot transcript keep only what played, marked `… <interrupted by user>` (`interrupted-by` sets the name, for multi-agent later).
- Exact for ElevenLabs (`stream_with_timestamps`, all models; falls back to the plain stream if a model refuses) and Soniox TTS (`return_timestamps`): characters that finished before the cut.
- Other providers (Deepgram etc.): played/total audio of the sentence when it had fully arrived, else this voice's measured characters per second (learned per session, starts at 7).
- Sent to the agent with the next turn as reserved `__spoken__` (never a state variable or prompt input); agent rewrites `speak` in `agent/.../spoken_.py`.
- Logs `[SPOKEN]` in voicebot (sentences played, cut ms, chars kept, method) and agent (kept / not rewritten + reason).
Also: boost words 医学生 / 問診 / 以上で / 同意 / よろしいですか and language `ja,en` applied to the 4 SFBC flows.

**Why**
The model and evaluator read sentences she never finished; the client transcript showed them too.

**State now**
Compiled and unit-tested (helpers). Not deployed. `scripts/sfbc/apply-config.mts --apply` turns it on for the SFBC flows. Deepgram returns no timings (verified with a call); eleven_v3 timestamp support unverified (local keys rejected).

## 2026-11-18 — SFBC: turn-taking, history, STT keep-alive (no prompt changes)

**What changed**
Backend (`D:xx-backend-monorepo`, uncommitted on `gpu/dev`), all behind a new flow key `turn-guard` (off unless a flow sets `{"enabled": true}`), so other flows are unchanged:
- Barge-in in speech-native needs real words: VAD sound alone no longer cuts her reply; the recogniser's text (Japanese-aware, no spaces needed) must be more than a backchannel (はい / うん / node ignore-words). A backchannel heard while she speaks is not sent as a turn (`tasks/speech_native/tasks_.py`, `tasks/vad_/task_.py`, `dcs/voice_/turn_guard_config_.py`).
- Label-only / punctuation-only turns (`<speaker_1>`) are never sent.
- Words heard during an 8 s pre-fire timeout fire after the next silence instead of waiting for the next speech (point 12).
- History: a turn cut by a barge-in after the agent already answered is read to its end (max 3 s, never on a pre-fire rollback) so the agent stores it instead of dropping it via `[GEN-GUARD]` (`tasks/llm_/task_.py`).
- Node metadata `keep-speech: true` on an `interruption_type: no` line keeps what the student says over it and sends it when the line ends (backchannels alone dropped).
- Soniox keep-alive every 5 s without audio; reconnect counter resets after 10 s up instead of 30 s (applies to all Soniox flows; harmless elsewhere).
Website: `scripts/sfbc/apply-config.mts` (dry run by default, `--apply` writes with a backup, `--restore <file>`) for the 4 live Soniox flows: pre-fire 700/600/1500 ms, `turn-guard` on, Japanese inactivity line, key terms one per entry, `keep-speech` on greeting2.

**Why**
SFBC report 4: false interruptions, fragments, silent patient, evaluator missing the opening, STT dying. SFBC called report 4 the best so far, so prompts and rubrics are frozen.

**State now**
Deployed to the GPU server (commit c7f07a5) and config applied 2026-11-18 (backup in scripts/sfbc/backups/; patient names added to key terms). GPU sim tests on Koga: opening-split — self-introduction now kept and scored (before: lost, item 1 partly); backchannel-while-speaking — two-sentence question sent as one turn, うん / はい over her reply no longer cut her or became turns. Student turns now reach her about 0.6 s later. Not done: writing only the heard part of a cut reply to history, and resuming a cut sentence (needs an agent/voicebot protocol change and a decision).

## 2026-11-17 — Web-nav: language and script, root causes

A Devanagari test went 3/6 wrong (formal "वार्षिक / शाखाओं", English questions answered in Hinglish, Hindi in Roman letters). Not patched turn by turn; the causes:
- The prompt contradicted itself: the script rule said Devanagari while ~40 Hindi words around it were in Roman letters, and the rule's own example mixed "1 lakh" with "1 लाख". Models copy what they see more than what they are told.
- Two sources of truth: the lab prompt restated the language rule in its own words, so base and lab could disagree.
- Devanagari pulls the model into formal written Hindi (what most Devanagari text it has read is), and nothing told it so.
- One long run-on rule with no order, unlike the calling prompts that work (ordered steps where one wins, a check before speaking).
- The real-estate calling prompt (backend `benchmarking/callbenchmarking/assets/prompts/realestate/apartment_sale_eng.md`) shows the working pattern: every example already written in the target mix ("ideal घर", "budget कितना है?"), right/wrong pairs, concrete things to look for before speaking.

Changes:
- Backend `agent/assets/prompts/base/web_navigation.md`: one block, "Language and script, decide in this order": 1 language from the last turn (judged by words, either script), 2 letters (Hindi words Devanagari, English words Roman, with the English content words named), 3 Devanagari is not formal Hindi (newspaper word → the word people say: वार्षिक → annual / साल की, शाखा → branch, विशेष → specific / खास, जानकारी → details…; no English words spelled in Devanagari), 4 a check before speaking, then three complete worked examples. Every Hindi word in the block is now Devanagari. Number rule and page-exact action targets kept.
- Lab `scripts/webnav-lab/webnav-customs.json`: its own language and Hinglish lines removed; it now defers to the base rules. Single source of truth.
- Needs a backend deploy, then one 6-turn chat test.
- Follow-up (after a real JECRC call said "उदाहरण के लिए" and "जबकि"): step 3 now asks for the simplest phone Hindi and shows right/wrong sentence pairs instead of a list of banned words (जैसे not उदाहरण के लिए, और not जबकि, annual fees not वार्षिक फीस, details not जानकारी, admission के लिए not प्रवेश हेतु). Added a second English worked example with course words, for the English question that got a Hinglish reply. Needs a backend deploy.

## 2026-11-17 — Web-nav: language decided every turn, natural Hinglish

- Backend `agent/assets/prompts/base/web_navigation.md` ("Their language"): the reply language is decided from the visitor's LAST turn only. A full English sentence gets English; anything else (Hindi, Hinglish, or one or two English words like "fees?") gets Hinglish in Roman script, or Devanagari Hindi when they wrote Devanagari. Replaces "keep their language for the whole conversation".
- New "Natural Hinglish" line next to it, from the Hinglish research: Hindi grammar with English institutional words, English verbs through kar/ho, Hindi gender on English nouns, no kripya/dhanyavaad/yaar, at most one discourse particle per sentence, no "Bilkul"/"Theek hai" openers. The existing number rule (digits + lakh/hazaar) is kept.
- Why: a chat test (6 turns, Apex fee page) broke the rule on 2 turns: "fees?" got English, a full English question got Hinglish.
- Needs a backend deploy (the agent reads its base prompt on the server); then rerun the 6-turn chat test (scratchpad hinglish/run.mjs).
- After the deploy, "fees?" still got English: the lab prompt `scripts/webnav-lab/webnav-customs.json` (Speaking) said "English, in Latin script". Replaced it with the same per-turn rule, with an English example. Production prompts had no such line.
- Result: 6/6 turns in the right language, and the two failing turns right on 2 runs each (4/4).
- Style misses fixed (lab prompt + base prompt): in Hinglish, units and time words stay Hindi (rupaye, saal, mahine, din, not rupees/years/months), simple questions instead of "jaankari chahte hain", never "bilkul". Lab test, 10 Hinglish replies: "saal" 10/10, "bilkul" 0, "rupaye" 9/10; English turns still English. The base-prompt copy needs a backend deploy.
- Hindi in Devanagari (base prompt + lab prompt): in Hinglish replies every Hindi word is written in Devanagari and English words stay in Roman letters ("B.Tech की fees 1 लाख 50 हज़ार रुपये साल है।"). The visitor's language is judged by their words, not the letters the transcript uses ("फीस कितनी है" is Hinglish, an English sentence in Devanagari is English). Written as concrete right/wrong examples, because models confuse script with language; the worked example in the base prompt is now Devanagari too, and the lakh/hazaar number rule kept its digits. Action targets stay exactly as the page writes them. Needs a backend deploy.

## 2026-11-17 — Soniox voices on the website

- `src/lib/dashboard/providers.ts`: Soniox is now a TTS provider with every option its realtime TTS takes for live audio: voice (200), language (63), speed (0.7–1.3), model (`tts-rt-v2`), shorter pauses (`reduce-silence`) and a delivery cue (`audio-tag`). Default voice Priya (Indian English). Tile note: "Most languages", US.
- `src/lib/dashboard/soniox-tts.json`: Soniox's own voice / language / speed list, pulled with the SDK (`tts_models.list()`, soniox 2.9.0). Rerun to refresh when Soniox adds voices.
- `src/lib/workflow/registry.ts` + `SettingsPanel.tsx`: "Add emotion" now works with Soniox too (the backend already had `prompts/tagging/soniox_rt_v2.md`); new emotion style "Soniox v2". `Field.tts` is now a list of services.
- Backend: nothing to change. `tts/src/tts/clients/streaming_/soniox_.py` already supports these options and `dcs` allows `soniox`.
- Tested once through the Soniox API with the backend's config (Priya, Hindi, `[calm]`, 48 kHz PCM): first audio 1.87 s, 6.8 s of speech.
- No voice samples for Soniox yet (`scripts/voice-samples.py` + R2); the play button stays hidden for Soniox voices until they are made.

## 2026-11-17 — Flow testing maps the whole site by default

- `src/routes/dashboard.webnav-lab.tsx`: `DEFAULT_LOOK.explore` is now `'map'` (was `'together'`). On a test call she goes through the whole site first (about 2–3 minutes) without being asked, and answers from the full map.
- A browser that already saved its lab settings (`vx-lab-look` in localStorage) keeps its saved choice; pick "Maps the whole site first" once there.

## 2026-11-12 — Web-nav agent: root causes, not surface fixes (5 items)

**What changed**
1. Eval measures how she helps, not only figures (`scripts/webnav-lab/visit.mts`):
   - new checks: notSilent, ownWords (no run of 10+ words copied from the page), noSayAgain (no sentence repeated from an earlier question), `ack` regex, `offer` (ends with a next step or question);
   - new non-university eval `scripts/webnav-lab/evals/asjpr.json` (new visitor, "Yeah", services one by one, IT consulting in detail, contact).
2. The outline now carries "About this site" (home and about-page sections, Lorem ipsum and short lines skipped, 1400 chars). This replaces UNI_TOPICS and the answers block, which gave wrong matches on non-university sites. Both maps were remapped.
3. Customs prompt (`scripts/webnav-lab/webnav-customs.json`) rewritten from scratch, 8.3k → 4.4k chars: visitor-first (understand, acknowledge, own words, one thing then offer), with university rules in their own section, and highlights required only for figures. The greeting was shortened. Still OpenRouter gemini-3.1-flash-lite-preview.
4. SDK `handlers.ts` `clickByUrl`: a menu path with `url` finds the link by its address and opens the menus above it. Map labels can differ from live menus ("Development Services" vs "IT Services"). Nested menus stay open. 380/380 tests pass; client and voxioagent rebuilt.
5. Backend (uncommitted, NOT deployed):
   - `tasks/.../task_.py`: recovery is no longer capped at one (she went silent after a failed retry). From the 2nd failure she is told to stop and tell the visitor; there is a safety cap of 6.
   - `agent/assets/prompts/base/web_navigation.md`: the url line allows click menu paths to carry the page address.

6. Follow-up the same day:
   - The prompt examples had asjpr's own menu, page and service names in them ("Services > IT Services", "/services.html", "IT consulting"). They are now neutral ("Products > Pricing", "/pricing") in the customs prompt, `visit.mts` and the base `web_navigation.md`.
   - She said "we/our" as if she were the business. The "front desk" line is replaced: she is the visitor's assistant and calls the business "they".
   - Eval helpers are moved inside runEval; they crashed with "before initialization".

7. SDK `handlers.ts`, menus left open over the page (seen on programmers.io):
   - After she clicked "About Us", its mega menu stayed open over "View Services". The gate refuses covered targets as traps, so she couldn't click it.
   - New `uncover()` in `gated()`: when a target is covered, it closes our forced menus, re-clicks the site's expanded toggle whose panel is on top, then tries Escape and the pointer leaving. It checks again after; anything still covering is still refused.
   - New `openedMenu()`: a click on a toggle (`aria-expanded`) that opens a menu reports "is a menu, not a page" and lists its items. A same-named item (About Us > About Us) is included, and repeated "Learn More" buttons are named by their card heading.
   - 381/381 tests pass; client and voxioagent rebuilt.

8. "mic-denied" on poornima.edu.in with no prompt:
   - Cause: the site sends `Permissions-Policy: microphone=()`, which bans the microphone for every script on its pages. The browser refuses before asking anyone.
   - Lab `visit.mts` drops that header from page responses, standing in for a site that installed Voxio, and logs when it does.
   - SDK `errors.ts`: when the page's policy is what blocks the mic, the error says so and gives the owner's fix (`microphone=(self)`).
   - Note for installs: sites with this header must change it, or the widget can't hear anyone there.

9. "The fee isn't on this page" when it was (SKIT B.Tech admission page):
   - Cause: page text is capped at 4000 characters (`MAX_TEXT_CHARS`, what's on screen first). The seat matrix and eligibility used it up, so Fee Structure was never sent, and nothing told her the text was cut.
   - SDK `snapshot.ts` `withMore()`: when lines are left out, the last text line names the sections they're under and says how to read one (scroll_to the heading, then "look"). New test `page-more.test.ts`; 383/383 pass.
   - Customs prompt: one Facts line saying long pages come in parts, so she reads the named section before answering.

10. SKIT B.Tech page: "the fees aren't on this page", with no scroll:
   - Real cause: the SDK sent NO page text at all for that page (0 lines; checked headless, no call). In `snapshot.ts` `allText`, a page-wide wrapper div counted as "a sentence" because `ownSentence` counted its inline `<script>` text. It was marked as read before the skip for divs that hold a form field (the search box). Everything inside it was then skipped.
   - Fix: `ownSentence` ignores script, style, svg and form controls (`NOT_TEXT`), and a div is marked only once it is read. Now: 42 lines, ending with "More on this page… Fee Structure"; after scrolling there, the 73,093 and 67,093 rows are sent. Regression test added; 384/384 pass.
11. Loading lines said back to back after a slow (10 s) page load. Backend `voicebot/session/session_.py`, NOT deployed:
   - Lines wait for the page to rejoin, since no voice reaches it before. On a late rejoin, line 1 played and then, with the 8 s budget gone, the "slow" line straight after.
   - Now: after a late rejoin, only the latest due line is said; the page gets `REJOIN_LOAD_GRACE` = 2 s more to load; and the slow line is skipped while a loading line is still playing.

12. The SKIT map didn't tell her where the fees are (the mapper had read them; the outline dropped them):
   - The mapper read /admissions/b-tech-i-year.html with its Fee Structure section. The outline lost it three ways:
     - every title repeated a 90-character tail, so the budget ran out after 42 of 150 pages;
     - pages were listed in crawl order (department contact pages first);
     - the "Menus" block was a CSE department sidebar (the mapper found only aside menus, not the site header).
   - `visit.mts` buildOutline now:
     - strips the shared title tail;
     - ranks pages by how many pages link to them (the B.Tech page: 98), then read before link-only, then depth;
     - drops sidebar menus that are on under 30% of pages;
     - the Pages header says to use it to find a section, then open the page and scroll_to it.
   - Result: 131 pages listed, including `/admissions/b-tech-i-year.html "B.Tech I Year": … Eligibility Criteria; … Fee Structure`.
   - The raw map is now saved as `.maps/<host>.raw.json` for diagnosis.
   - Prompt:
     - PDFs are the last resort, after the web pages ("Pages" sections, "More on this page");
     - look in "The site" first, open the page, scroll_to the section, then answer;
     - use `today` for the time.
   - Backend `agent/.../web_navigation_.py` `_today()` now carries the time ("… 14:05 IST"): she said "open until 5 PM today" without knowing the time. NOT deployed.

13. The "More on this page" note never reached her (remapped run, still "fees not listed"):
   - The voicebot (`web_context_.py`) writes each text line as `- "…" under "heading"`, cuts each line at 300 characters, and cuts the whole text at 4500 from the end. The SDK's 4000 characters plus that wrapping went over, so the cut removed the last lines, the note included (it was last, and over 300 characters).
   - SDK `snapshot.ts`:
     - the note now comes first and is kept under 290 characters;
     - the text budget counts lines the way the voicebot writes them (`cost()`, 4100), so it no longer cuts anything.
   - Checked headless on SKIT: on arrival 24 lines, none cut, and the first line names Fee Structure; after scroll_to Fee Structure, the 73,093 and 67,093 rows are sent. 384/384 tests pass.
   - The prompt now says the note comes first ("starts with").
   - That run also didn't use the new map: the remap finished after the conversation started ("used from the next call").

14. Logs, flicker, hidden clicks, menu text, loading lines:
   - Session log (`visit.mts`): `scripts/webnav-lab/logs/<host>-<time>.log` (git-ignored). For each changed page sent to her, it holds the exact lines sent and the lines on the visitor's screen at that moment, interleaved with what was said and done.
   - Loading lines are now visible: voicebot `rtc_actions_.py` `say_loading` mirrors each line to the browser (`node: 'page-loading'`). The launcher logs it as `loading line:`, and evals don't count it as an answer. NOT deployed.
   - The loading-line fix (`session_.py`, committed) was not shown to work: you still heard both lines. It stays open until a log with timings shows it.
   - SDK, island: "listening" shows only after 900 ms of quiet following "speaking" (`LISTEN_AFTER_MS`, runner.ts), so it doesn't flicker between sentences.
   - SDK, click on a link inside a closed menu ("M.B.A." under Admissions) opens the menus above it first. Before, the hidden link was followed and the page just loaded with no visible click.
   - SDK, snapshot: a line that is mostly link text (3+ links, over 80%) is skipped. SKIT's header outside `<nav>` came through as "HomeAbout SKITOur Inspiration…".
   - MBA "fee table not displaying": headless, after scroll_to "FEES STRUCTURE:", the snapshot holds `I | 45,437 … 58,985` and `II | … 50,485`. She was most likely sent them; the session log will show it for sure next time.
   - Tests: 386/386 pass.

15. Highlighting what she talks about:
   - Bug (SDK `locate.ts` findOnce): a "look" target (highlight, scroll_to) searched links first. A sentence from SKIT's MBA page went to an image link "Admission to MBA" (55 + 10 as a control, beating the paragraph's 70 − 10), so it returned ok and nothing she meant lit up. Now look targets compare text too, and text that holds her words whole wins.
   - New (SDK `handlers.ts`): a sentence inside a longer paragraph is marked with the CSS Highlight API (yellow), not only the whole paragraph outlined. Checked on SKIT's MBA page with a screenshot.
   - Prompt: whenever she tells them something from the page, she highlights it in the same reply: the row with the figure, or the exact one or two sentences (6–30 words).
   - Lab: the microphone note is reworded (said once): the site's header blocks mics, lifted in the lab window. It was read as an error.
   - 387/387 tests pass; SDK rebuilt.

16. "page.goto: Timeout 30000ms" on many sites (MakeMyTrip), caused by the microphone-ban workaround in item 8:
   - It re-fetched every page from Node (`route.fetch`) to drop the Permissions-Policy header. That request isn't a browser's, so bot protection held it, and route.fetch hung for exactly 30 s.
   - Now `liftMicBan()` edits the header on Chrome's own response (DevTools `Fetch.requestPaused` at the response stage → `continueResponse` without the header), on every page including new tabs.
   - Checked in a visible Chrome: poornima loaded in 1.3 s and MakeMyTrip in 1.1 s; both bans lifted (MakeMyTrip bans the mic too); `allowsFeature('microphone')` is true.

17. New tabs and hover-only buttons (Rajasthan Tourism):
   - A, `handlers.ts` `openHere`: her click on a same-site link with `target="_blank"` opens in this tab, so the call carries on as after any page load.
   - B, new `tabs.ts` `TabLink`, wired in `session.ts`: the call follows the tab the visitor is looking at.
     - The site's tabs talk over a `BroadcastChannel` (same origin).
     - A tab that comes to the front for 400 ms asks for the call. The tab holding it, now hidden, hands over its resume token (it tears down without ending, forgets the token, and goes idle). The front tab saves the token and rejoins, as after a page load.
     - Each snapshot starts with a line naming the other open tabs.
     - Not tried in a live call yet (it needs two tabs in one call).
   - C(1), `clickCatchingTabs` / `newTabResult`: a click that opens a new tab (the link's target, or the site's `window.open` during the click) is reported to her:
     - another site: "opened <host/path> in a new tab… you can't see or use that tab";
     - this site: the call moves there when they switch.
   - Hover-only buttons, `revealOnHover`: when nothing visible matches, or her words match a card's plain text, a button hidden until hover (visibility or opacity) in the best-matching card is shown, as menus are forced open, then clicked. Never for pay or login words, and only on the same registrable site. The card's words are read from every text piece, since the card's own title can be hidden too.
   - Ambiguous results (`locate.ts` `spots`): two of one name say where each is and where it goes, e.g. "STAY (in the top menu, no page of its own)" and "STAY (on the page, url …HotelList.aspx)". The prompt says to click again with that url.
   - Checked live on tourism.rajasthan.gov.in: click "Hotels" revealed the card's EXPLORE, opened rtdc.tourism.rajasthan.gov.in/Client/HotelList.aspx in a new tab, and she gets the new-tab detail. 392/392 tests pass; SDK rebuilt.
   - Prompt: lines for ambiguous clicks and new tabs.

**Why**
She parroted the site and didn't acknowledge people ("I don't know anything about this website" got no welcome). The causes were structural: prompt sprawl, an eval that rewarded copying figures, no site understanding in the outline, label-based menu clicks, and silent turns after a failure.

**State now**
- Needs a backend deploy for item 5.
- No paid eval has been run on the new prompt yet.
- Still open:
  - Q7 doesn't name the MBA variant;
  - the long answer that went silent;
  - SDK npm publish;
  - voxioagent back to npm before the website deploy.

## 2026-11-10 — Conversation quality harness and fixes (judge 2.60 → ~4.5)

**What changed**
- New chat harness `scripts/webnav-lab/quality/` (run.mts, cases.ts, site.ts, knowledge.ts, peek.mts), with no voice and no dev server:
  - a fixture university site served through Playwright;
  - the real SDK snapshot and actions, plus the real voicebot site block and tasks speech guard;
  - her real prompts, with gemini-3.1-flash-lite for her and for the LLM judge (8 trust dimensions).
- 43 cases, including multi-action, multi-turn memory, forms, OTP, Hindi and Hinglish.
- Every case is run per mode (together, narrate, quiet, off) and with site data off and on.
- Each case tracks cost, LLM latency and action latency.
- Root causes fixed:
  - SDK `takeSnapshot`: pages now include `text`, so she can read page content (lines under their headings).
  - voicebot: renders a TEXT block, and PAGE_FIRST / NOT_NEW replace "I haven't used this site".
  - Together line: a tab or section on the open page needs no ask.
  - Prompt: answer first; only what you've seen; open the page instead of offering in non-ask modes; ask or act, never both; batch form fills; a 10-digit phone check; a closed tab isn't "not on the page"; choices; stock-empathy and closing bans; a thank-you rule.
  - Prompt: examples no longer carry the test site's real figures. The original prompt's ₹2,75,000 leaked into answers.
  - agent `web_navigation_.py`:
    - `_ask_or_act` drops a click or navigate inside or after an offer, but fills are kept;
    - `_no_stock_closing` cuts "anything else…".
  - tasks `task_.py`: no done follow-up after a question ("shall I submit? <marker>" made her submit without a yes).
  - tasks `speech_guard_.py`: no longer replaces correct OTP hand-backs.
- Tests:
  - SDK 334 pass, including the new `page-text.test.ts`;
  - agent `tests/test_ask_or_act.py`, 6 pass;
  - tasks speech guard, 11 pass.

**Why**
The user asked her to read as a guide visitors can trust. The baseline couldn't see page content, offered instead of acting, invented sources, and said "I haven't used this site".

**State now**
- Nothing committed or deployed. Deploy list:
  - SDK publish and version bump (snapshot text);
  - voicebot `web_context_` and `site_knowledge_`;
  - tasks `task_` and `speech_guard_`;
  - agent prompt and `web_navigation_.py`.
- Recommend setting the flow to `grounding: enforce`: flash-lite still invents a figure about 1 run in 100.
- Known model limits: she sometimes forgets a programme named turns earlier, and together mode reads as slow to judges.
- Later the same day:
  - 9 dead-end cases (broken link, sign-in redirect, 500, wrong page, dead button, PDF 404, stranded bare 404, wrong label, failed submit) with a recovery metric (recovered / assists / steps);
  - prompt rules: check the landed page; one retry of a rejected submit; a direct request is not an offer.
- Model comparison on 327 paired runs, same judge:

  | | judge | ungrounded | cost / case | time / call |
  |---|---|---|---|---|
  | gemini-3.6-flash | 4.77 | 15 | $0.0078 | ~5.0s |
  | flash-lite | 4.61 | 25 | $0.0014 | ~1.1s |

  Rules passed: 164/164 for both.
- OpenRouter credits ran out mid-run: about 45 gemini-3.6-flash runs are missing.
- Memory depth on flash-lite (narrate mode, 3 repeats per depth):
  - Recall holds at every depth tested: the 86% from turn 1 is still recalled after 12 other questions (3/3 at each depth).
  - Form filling drops with depth: 3/3 at N=1, 1–2/3 at N=3–8, 0/3 at N=12.
  - The cause is not forgetting. She says "I've filled Pooja, 9876501234, BBA" in the turn after the form opens but sends no fill actions. The done-turn rule ("return no actions… never start something they didn't ask for") gets copied from earlier done turns in long conversations.
  - Fix: the done-turn rule now says to fill a requested form in that turn, and never to say "filled" without fills. New harness rule `no-claim-without-action`.
  - Not verified yet: credits ran out.
- Dead ends rerun on flash-lite (narrate and together):
  - recovered 17/18, 14 with no extra yes, 1.5 steps on average;
  - judge 4.59, rules 20/20;
  - the rejected-submit retry and "press the button they asked for" fixes work.
  - Still weak: wrong-page in narrate, where she gives a counsellor instead of the rule.
- Model choice: flash-lite only from here. 3.5 flash-lite scored 4.56 against 4.64 for flash-lite, at 1.7× the cost and slower.

## 2026-11-10 — Together mode: she acted without asking (first live test)

**What changed**
- First live lab test, with the flow's setting (together):
  - she opened Pricing without asking first;
  - she read out every price for a misheard "passing charges";
  - she said "no parking info on this site" after seeing a single page.
- Together mode's instruction is now explicit:
  - take no action this turn, even when a link on the page looks right;
  - offer one named step as a question ("shall I open Pricing?");
  - act only after a yes, then ask again before the next step.

  Together now asks even for a link in plain view.
- Every explore mode adds: never say the site doesn't have something until you've looked; say "I haven't found it yet".
- A request that matches nothing on the page or in the site block gets "check what they meant before answering", for misheard speech.
- Voicebot logs `[SITE] turn : mode=… knowledge=… lines=[…]` on every turn, so you can see what she was told.

**State now**
- Site map recording works: localhost has 2 page types and 6 menu links.
- Site-knowledge tests: 8 pass, run with the system Python. The repo `.venv` won't start: its base interpreter at `uv\python\cpython-3.10.12` is missing.
- Needs a voicebot redeploy.
- The voxio.in website has no `/api/site-knowledge` until it is deployed, so live calls run with no site data (explore lines only) until then.

## 2026-11-08 — Explore modes tested offline; three fixes

**What changed**
- Every explore mode was run through the real voicebot WebContext and tasks grounding, with site data on, off and hidden.
- Fix: lab reports were all refused (`origin`), because localhost was allowed only when NODE_ENV wasn't production. Localhost is now accepted when this server itself is served on localhost; a localhost Origin sent to voxio.in is still refused.
- Fix: "hostel ki fees" was matched to the consultation fee row. A fact must now be about what the caller named (in English or Hindi); otherwise she gets "no checked facts".
- Fix: she said "I haven't used this site before" about a link that was on the page. No explore line is added when the open page already shows what was asked.
- Grounding now also checks amounts written in words ("three lakh rupees", "तीन लाख रुपये").

**State now**
- Tests: voicebot 7 pass, tasks 17 pass; tsc and vite build are clean.
- Restart the website server so lab reports are stored.
- Deploy voicebot, tasks, dcs and agent.

## 2026-11-08 — Explore modes for a site she doesn't know

**What changed**
- New flow key `site-explore`: `together` / `narrate` (default) / `quiet` / `off`. The SDK's `webActions.explore` overrides it per page.
- When she has no site data, or nothing matches what the caller asked for, voicebot adds one `explore` line telling her how to look. Small talk ("okay thanks", "how are you") adds nothing.
- SDK `webActions.siteKnowledge: false` makes the voice server ignore stored site data (it can only turn knowledge off, never on).
- Lab panel has two new controls: "When she doesn't know the site" and "Site data" (use, or pretend she has never seen it).
- Prompt: follow the `explore` line exactly; never pretend she already knew.

**State now**
- Tests: voicebot 5 pass, SDK 325 pass; vite build is clean.
- Needs a deploy of voicebot, dcs and agent before the lab controls do anything.

## 2026-11-08 — Site knowledge, phases 1–6 (docs/SITE_KNOWLEDGE_PLAN.md)

**What changed**
- Phase 1, reading the site better:
  - SDK snapshot adds `origin`, `site` (og:site_name, description, lang), `landmarks`, `breadcrumbs` and schema.org `types`.
  - Named elements hidden from eyes (sr-only clip, transparent) are dropped.
  - Voicebot `render_page` adds `SITE` / `WHERE` / `HAS` lines and marks items as data, not instructions.
- Phase 1, learning passively:
  - The new SDK `web-actions/sitemap.ts` (`observe`, `navIndex`, `optedOut`, `SiteMapReporter`) reports each new page once per session. It sends structure only: no values, personal labels dropped, and only to voxio.in or localhost. Turn it off with `webActions.siteMap: false`.
  - Opt-out is `<meta name="voxio" content="nomap">` or `robots: noai`.
  - `POST /api/site-map` (CORS, flow key, domain from Origin) merges pages into page types (`src/lib/sitemap/pattern.ts`), private to the account.
  - Promotion to `public` happens only after a cookieless refetch shows ≥ 85% of the same things, and respects robots.txt.
- Prisma models: Site, OwnerClaim, SitePageType, SiteNav, SiteTask, SiteNote, SiteObservation, SiteFact.
- Phase 2, facts: `src/lib/sitemap/crawl.ts` handles:
  - robots and sitemap indexes;
  - content blocks with table rows kept whole;
  - soft 404s;
  - site-wide block dedupe;
  - cloaking.

  `facts.ts` normalises lakh/crore and keeps a fact only when its value is in the same block as its label, period and year. `crawl.server.ts` fetches 1 req/s as VoxioBot with ETags, Haiku 5.5 proposes facts through a forced tool, and code keeps or drops each one. Fees from a past academic year are marked stale.
- Phase 3, using it in the call:
  - `POST /api/site-knowledge {flow, domain}` serves the map and facts.
  - Voicebot `site_knowledge_.py` loads them once per session and adds a matching `site knowledge` block to `__page__` only when the caller's words hit (no block for small talk).
  - Tasks `grounding_.py`: figures in her speech must be on the page, in the site block, or said by the caller. Flow `grounding` is `off` / `log` (default) / `enforce`.
  - `numbers_.py` is the lakh/crore speech formatter (English and Hindi).
  - New prompt rules on citing sources and exploring together.
- Phase 4: drift score on every page of a known type (`drift`, `driftAt`).
- Phases 5–6:
  - crawl only for a site the account's agent runs on (100 pages, weekly) or its verified owner (500);
  - claim and verify by meta tag or DNS TXT;
  - the owner report is totals only (paths seen by ≥ 3 sessions).
- Fix: the speech guard split Hindi number words with vowel signs ("पांच"); the tokeniser is fixed and tested.

**Why**
She lands on sites she doesn't know. This lets her know where things are and what the facts are, with the same accuracy everywhere: a figure she can't source is not spoken.

**State now**
- Tests:
  - SDK: 325 pass.
  - Website sitemap: 13 pass.
  - Tasks: 16 pass.
  - Voicebot site block: 4 pass.
- tsc and vite build are clean.
- A free dry crawl of jecrcuniversity.edu.in found 488 pages via sitemap_index.xml.
- Needs `prisma db push` (new tables) and a dev-server restart (the Prisma DLL was locked).
- Backend deploy: agent (prompt), tasks, voicebot, dcs. Set `SITE_KNOWLEDGE_URL` if the website is not at https://voxio.in.
- Not built:
  - Batch API (extraction uses the Messages API, about 2× the cost);
  - PDF text;
  - KB embedding (facts are matched by words in voicebot);
  - 4.2 failure-based drift;
  - headless explore (plain fetch only);
  - recording SiteTask from successful calls;
  - owner UI;
  - the 30-question eval (needs a paid crawl and calls).
- Grounding stays on `log` for KB flows: KB passages are in the agent service, and tasks can't see them.

## 2026-11-09 — Web-nav: cursor home, and several actions behind one marker (batch / parallel)

**What changed**
- SDK:
  - `cursorHome` (`"bar"` / `"widget"` / `{x, y}` in px, % or negative from the far edge / `{element, offsetX, offsetY}`) and `cursorRest` (`"stay"` / `"home"`).
  - A new built-in `group` action, `{action: "group", actions: [...], parallel}`:
    - in order (batch), each item still shown with the cursor;
    - with `parallel`, runs of fill / focus / highlight go side by side, each with its own extra cursor (`pointLane`, `clearLanes`); clicks and navigates run alone, in order, and a navigate that leaves the page ends the group;
    - one ack for the whole group, with `detail` naming the items that failed or didn't run.
  - 301 tests pass, including a new `group.test.ts`.
- Agent:
  - The agent always chooses per reply between step, batch and parallel: `prompts/base/web_action_groups.md` is always added and teaches all three.
  - The step's `action_style` (`step` / `batch` / `parallel`, empty by default) is only a nudge: it adds `web_action_prefer_<style>.md` and never forces a style.
  - `_web_action` turns `{"group": [...], "parallel"}` into the SDK's group (at most 12 items), keeping the model's `parallel`.
- Voicebot: a group's timeout is the per-action timeout × the number of items.
- Tasks: a failed group's recovery turn carries the browser's detail; the follow-up's done text lists the group's items.
- Lab:
  - The Look card has the cursor start and rest settings.
  - A "Several actions in one reply" card saves `action_style` on the flow.
  - The booking page has an Email field, and the log describes groups.

**Why**
The user wanted to set where the cursor sits, and forms filled either all at once then spoken (batch) or with several cursors at the same time (parallel), marked with the existing single tag.

**State now**
- The SDK is built and linked locally, and the dev server has been restarted. The agent, voicebot and tasks changes need a deploy.
- Still to do: the flow's site description in `clinic-flow.json` now lists Email, but it isn't pushed to the live flow yet (Chrome was disconnected).

## 2026-11-09 — Voicebot: resume token no longer expires while the caller stays on a page

**What changed**
- Voicebot (vx-backend-monorepo):
  - `_resume_token` mints the token for `RESUME_LIVE_TTL` (6 h) and keeps it on the session.
  - `RTCSession.detach()` and `close()` cut its life to the resume window (`max(60, resume_timeout)`) through the new `shorten_resume_token`.

**Why**
A lab call failed with `auth` after the caller had spent 90 s on the booking page. The token was minted with a 60 s TTL when the page arrived, so it had expired before the page left. Every page change after a stay of more than a minute failed.

**State now**
The files parse, but I couldn't run an import check: importing hangs locally, probably on service connections. Needs a voicebot deploy.

## 2026-11-09 — Web-nav: "isolated" mode and full control

**What changed**
- SDK `onUserInput: "isolated"`: the visitor can use the page, but not the element the agent is using. Their clicks, taps and keys on it are cancelled in the capture phase while the agent works; the agent's own events aren't trusted, so they pass.
- `fullControl: true` locks the whole page while the agent works: a transparent shield plus cancelled keys and scrolling. Stop on the bar and Esc still stop the agent, and a stopped action no longer holds the lock.
- A test confirms that `"ignore"` never stops, even on the agent's element.
- 292 tests pass. The README is updated. The lab dropdown has "Isolated" and "Isolated, full control".

**Why**
The user wanted a mode where the agent can't be disturbed on what it's doing, and one where it has the screen to itself.

**State now**
Built, linked locally, and the dev server has been restarted. Nothing is committed.

## 2026-11-09 — Web-nav: "focused" and "hard-focused" reactions to the visitor

**What changed**
- SDK `onUserInput` has two new modes:
  - `focused`: scrolling and clicking elsewhere are ignored while the agent's element is on screen. Scrolled fully off, it waits until the element is back or the visitor is still. Touching the element asks "Carry on?".
  - `hard-focused`: everything is ignored except touching the agent's element, which asks.
- `decide()` gets `onTarget` and `targetVisible`.
- 289 tests pass. The README is updated, and the lab dropdown has both modes.

**Why**
The user asked for the visitor and the agent to share the page without stopping each other.

**State now**
Built, linked locally, and the dev server has been restarted. Open question: whether the agent should scroll the page back to its element before acting when the visitor has scrolled away.

## 2026-11-09 — Web-nav: how the agent reacts to the visitor's input is configurable

**What changed**
- SDK `webActions.onUserInput` is a mode or an object:
  - `mode`: `wait` (default), `ask`, `ignore` or `stop`;
  - `waitMs`: how long to be still before carrying on;
  - `maxWaitMs`: carry on anyway after this;
  - `events`: which inputs count (click, scroll, key, touch);
  - `ignoreInside`: a CSS selector whose inputs never count;
  - `decide(event, {kind, running, queued})`: a rule per input.
- 287 tests pass. The README options table and the SDK CHANGES.md are updated.
- Lab: the Look card has "When you click or scroll while she acts", "Wait until still for (ms)" and "Carry on anyway after (ms)". The lab's own log is always ignored.

**Why**
The user wanted the reaction to clicks and movement to be up to each site, with conditions and timings.

**State now**
The SDK is built and linked locally, and the dev server on 3001 has been restarted. Nothing is committed.

## 2026-11-09 — Web-nav: links pressed with the cursor, the visitor's clicks no longer stop the agent

**What changed**
- SDK `navigate`:
  - It presses the site's own link (the cursor glides to it and ripples), also when the link carries extra query such as the lab's `?flow=`. An exact link wins.
  - It only loads the address directly when no link is on screen.
  - Before, the lab's links never matched, so "take me to pricing" was a silent reload.
- SDK `click` on a link to another page of the site now works like navigate: the server is told the page is leaving and waits for the next page to rejoin. #section links and new-tab links are plain clicks.
- SDK runner: the visitor's own scroll, click or key press no longer pauses with "Carry on?".
  - Queued actions wait ("Go ahead, I'll wait") and carry on by themselves once the visitor has been still for 1.5 s.
  - A running action finishes. Only Stop ends them.
  - `webActions.onUserInput: "ask"` keeps the old behaviour.
  - New label `waiting`, with a Hindi version.
- Agent prompt (uncommitted in vx-backend-monorepo): a date said without a year means the next one to come.
- 280 SDK tests pass, including new `link-follow` and `user-input` tests.

**Why**
The user's test: "take me to pricing" reloaded the page with no visible click, and any click of theirs stopped the agent, which broke the conversation.

**State now**
The SDK is built and linked locally, and the dev server on 3001 has been restarted. The island marker is the CSS version and is waiting for the user's design. The agent date rule needs a deploy.

## 2026-11-08 — Web-nav: a cursor that stays, state markers, look settings

**What changed**
- SDK overlay:
  - The cursor stays on screen for the whole call, parked (slightly faded) where it last acted.
  - Its spot is kept in sessionStorage. After a page load it reappears on the same-named element (e.g. the "Pricing" link it clicked), or the same spot, before the mic or the call is up: the runner and overlay are now set up first thing in `start()`.
  - The cursor is forgotten when the call ends.
- New `webActions` options:
  - `indicator`: "pill" (default), "island" (dark, top centre, grows while acting), "glow" (window edge in the state's colour; Stop shows only while acting) or "none";
  - `position`: "bottom" or "top", for the pill;
  - `cursorColor`;
  - `stateColors`: `{present, guiding, asking}`;
  - `labels.present`: the "Assistant is with you" text.
- 274 tests pass.
- Lab: /dashboard/webnav-lab has a "Look of the agent on the page" card (marker, position, both texts, five colours), kept in localStorage `vx-lab-look`; the sample site passes it to the widget.

**Why**
The user wanted the cursor to stay, so the connection feels live, and to come back in the same spot after a reload, plus control over how the agent shows (text, position, colours, an island or a glow).

**State now**
The island is a CSS take on the idea; it can be swapped for the user's own design when they share it. "Lost on Book" and the two dead conversations still need a log to look at.

## 2026-11-08 — Web-nav: “Book Dr Rao” fixed, no double navigate, two-state bar

**What changed**
- SDK `locate.ts`: `within` picked the first text that mentioned the name. On the doctors page that was the intro line, not Dr Rao's card, so "Book within Dr Rao" was not_found. It now prefers the text that *is* the name (a heading), then the shortest, and only a region that holds the target. The lab test markup now includes the intro line, and that test fails on the old code.
- Voicebot `rtc_actions_.py`: right after a page load rejoins, the next action of the same reply (navigate, then click) found the data channel still opening. It was dropped as `no_channel`, and the agent's recovery navigated again (the double reload). Actions now wait up to 4 s for the channel to open.
- SDK overlay: two states. "Assistant is with you" (calm, green dot, no buttons) shows for the whole live call; it switches to "Assistant is guiding you · Stop" while actions run. Before, the bar came and went between actions. A Hindi string is included. 271 tests pass.
- Prompt and lab flow: never navigate to the page you're on; a "Loading…" part is only that part, the rest of the page is ready. The live flow is patched.

**Why**
A test call: the agent said the page was still loading, the page reloaded twice, Book for Dr Rao failed twice, and the guidance bar flickered.

**State now**
The voicebot and agent changes need a deploy. The SDK is built and linked locally, and the dev server on 3001 has been restarted.

## 2026-11-08 — Web-nav: no dead air after actions, visible typing, better values

**What changed**
- Backend (`tasks/.../task_.py`): when every action in a reply works and the agent stopped talking at the last one, voicebot sends one follow-up turn (`[web_action_result] done (all ok): …`) so the agent says what happened. At most one follow-up and one recovery per caller turn.
- Agent: the web_navigation prompt covers the follow-up, writing values as the field expects (digits for phone numbers, YYYY-MM-DD dates), and picking a close-sounding option ("Rahul" → Dr Rao). The node adds `today : <date> (<weekday>)` to each turn.
- SDK: `fill_field` focuses the box and types the value over about 350 ms, with the caret at the end. Date, number and similar boxes are still set in one go. Selects get focus too. 269 tests pass.
- Lab: submitting the book page shows a "Booking confirmed" card. The flow's site description mentions it, the date format and the on-page rule; the live flow is patched.

**Why**
From a test call, the user reported: silence after the last action until they spoke again, no visible typing, phone numbers typed as words, a date of "tomorrow" that failed, and the agent listing doctors while the form was already open.

**State now**
The backend changes (agent and tasks) need a deploy before the follow-up and the date work on a call. The SDK is built, and the website uses it through the local link.

## 2026-11-08 — Faster reconnect; website on the local SDK

**What changed**
- **SDK, uncommitted in `voice-bot-sdk`:**
  - the offer goes out about 0.3 s after a relay candidate, or 1 s after a public one when TURN is listed, instead of waiting for gathering to finish (5 s cap);
  - the STUN/TURN list is cached per tab for 10 min;
  - links with the same name and the same address are no longer "ambiguous".
  - 268 tests pass.
- **Website:** `voxioagent` now points at the local SDK (`file:../../voice-bot-sdk/packages/voxioagent`).
- **Web-nav lab:**
  - no double page load when the agent navigates;
  - every data-channel message is logged, with timings measured from the page unload;
  - a test-only silent mic (`sessionStorage['vx-lab-fakemic']='1'`) and `window.__voxio` for typed test calls.

**Why**
Rejoining after the agent opened a page took 10.2 s: a 5 s ICE wait, a 1.7–5 s `/rtc/ice-servers` call, and an extra reload in the lab. It now takes 2.7 s. The menu and footer "Pricing" links triggered a needless recovery turn.

**State now**
- **Temporary:** `package.json` uses the local SDK. Before deploying, publish the SDK and go back to an npm version (`npm install voxioagent@^<new version>`).
- After changing the SDK, run `pnpm build` in `voice-bot-sdk`, restart the dev server with `--force`, and hard-reload the browser.
- A fresh call still takes about 10 s: the backend's `/rtc/ice-servers` answers slowly, which is still open.

## 2026-11-06 — Web-nav lab (admin)

**What changed**
- New admin-only **Web-nav lab** in the dashboard rail (`/dashboard/webnav-lab`). You pick a flow, open the sample site, and get a table of cases to try.
- A sample clinic site at `/lab/$page` (home, doctors, pricing, book, account). It is checked for admins on the server and runs the SDK's own web actions.
- Each page holds a trap from the test list: two Book buttons, Facebook, a late element, password and card fields, a rich editor, Pay and Delete, a Hindi label, shadow DOM, and same-origin and cross-origin iframes.
- Links between pages are full page loads, so resume gets tested.
- A log panel (`data-voxio-ignore`) keeps actions and results across page loads.

**Why**
`/webnav` and the Test tab use `webActions: false`, so nothing in the new web-nav work could be tried there.

**State now**
Builds. Not tried on a live call. Overlay, iframes, shadow DOM and rich editors need the SDK commit `4d79530`, which isn't on npm yet (npm 3.1.0 is the earlier commit).

## 2026-11-06 — Website moves to voxioagent 3.1.0

**What changed**
`voxioagent` bumped from `^3.0.0` to `^3.1.0` (package.json and lockfile). `vite build` passes.
`docs/HANDOVER.md` updated to the real state.

**Why**
The backend and SDK 3.1.0 (result loop, matching, snapshot, resume across page loads) are committed
and 3.1.0 is on npm.

**State now**
SDK steps 6–8 (overlay and Stop bar, `isTrusted` takeover, iframes and `cross_origin_frame`,
rich editors) are deferred to a later SDK version by choice. The backend prompt reasons `stopped` and
`cross_origin_frame` wait for that version too. Website not yet deployed; no live-call tests yet.

## 2026-11-05 — Web navigation fixes (backend)

**What changed**
Built `docs/WEB_NAV_BACKEND_PLAN.md` in the backend repo (agent, tasks, dcs, voicebot; no callbot changes):
- **Failed actions:** voicebot keeps the browser's full answer. A failed action stops the rest of the
  reply and starts one recovery turn so the agent retries or says it couldn't.
- **Current page:** the page snapshot goes with each turn (sanitised). The prompt uses its labels, words
  results cautiously, and asks before pay/delete/submit.
- **"One moment":** a fixed line is spoken when the page is slow to find an element.
- **Page loads:** a lost connection waits 30 s for the next page to rejoin the same session, using a
  single-use resume token, also across workers. Recording parts are joined into one file, with stitch
  markers.

**Why**
After a failed action the agent still said "here they are". A page load ended the conversation. The
model invented labels that weren't on the page.

**State now**
Offline tests pass (56 checks, plus the takeover suites); not yet run on a live call. Nothing is committed.
- The SDK must send the new messages (section 6 of the plan): `web_action_ack` with
  reason/candidates, `web_action_pending`, `page_snapshot`, `navigating`, and the resume token.
- The dashboard player needs to draw `recording_stitches`.

## 2026-11-02 — Live takeover spec agreed

**What changed**
- `docs/LIVE_TAKEOVER_SPEC.md` rewritten as the agreed design after review with the backend:
  - Scope is voicebot (browser and avatar calls) plus the agent service; callbot later.
  - The agent stays isolated: it only gets one generic hook, a reserved `__supervisor__` value added
    to LLM steps as guidance. Hold, resume and timers live in voicebot.
  - Whispers are joined in order; a rolled-back turn gives its whisper back; Adopts get ids.
  - Hold freezes the flow wherever it is; any turn in progress is superseded; the playing reply is
    cut once the supervisor's speech audio is ready.
  - Resume continues from the frozen point; the hold transcript goes with the next LLM turn.
  - Call states (`live`, `holding`, `resuming`) with compare-and-set and command ids.
  - Access via a supervisor token (flow API key + session id), one supervisor per call.
  - Safety timeout counts silence on both sides and warns first.

**Why**
The first draft put audio and hold work in the agent service, which only handles text turns, and
left races (double resume, rollback eating a whisper) open.

**State now**
Built in the backend repo, mostly in voicebot (`takeover/`): supervisor token and connection, whisper / hold / resume / status commands on the data channel, relay and direct (full takeover) hold modes, the safety timeout, and archiving. The agent only got the guidance hook, a `supervisor_read` line and a hold setting. Offline tests pass; not yet run on a live call. The SDK and dashboard sides are not built. Open items are in section 6 of the spec.

## 2026-11-02 — History widgets, call timeline, follow-ups, lead export

**What changed**
- **Spec and engine:** each field has `agent.<name>@turn` and `agent.<name>@secs`, the turn and the time into the call when it was first known (from its history). A funnel query counts calls that got each field and every field before it. New field widgets: `turn_known`, `time_known` and `funnelWidget`. The dashboard tools take `funnel` and `add_funnel`.
- **Session replay:** a "What it recorded" section shows each field's final value and its changes, with turn and time into the call (`Session.variables`).
- **Ask Voxio:**
  - `follow_ups` lists calls by a recorded value, or unfinished calls (the caller spoke last), as a list card with numbers and links.
  - `lead_export` makes a CSV of calls with their recorded values, offered as a download.
  - Numbers and files go to the browser only; the model gets counts and examples.
  - `get_session` now returns recorded values.

**State now**
The funnel and the time-to-known widgets were checked on in-memory sample calls. `follow_ups` found 27 unfinished calls on It1. Recorded-value features wait for the first calls that carry `variables`.

## 2026-11-02 — Dashboards on recorded fields

**What changed**
The backend now saves `extra.variables.<name>` on each call (docs/VARIABLE_HISTORY_SPEC.md).
- **Query engine** (`server/vad/query.server.ts`): reads each value as the field `agent.<name>`, so it works in counts, breakdowns, splits, filters and table columns. A widget shows "waiting" only while no call in the period has the field. Durations of older calls fall back to end − start.
- **Field widgets** (`fieldWidget` in `spec.ts`): breakdown, over_time, share (yes/no), known (% of calls with a value), average (numbers), cross (by a second field) and table.
- **Ask Voxio:**
  - `create_dashboard` takes `fields` and `edit_dashboard` takes `add_fields`, both checked against what the flow records.
  - New `recorded_fields` tool: the flow's recorded fields, each with its kind, allowed values, and a count of calls with values.
  - The prompt now describes field dashboards instead of saying decided values aren't available.

**State now**
Built-in widgets still compute. Field widgets were checked on sample calls in memory; nothing was written to the database.
- No production call has `variables` yet: 0 as of today, and It1 records no fields.
- An end-to-end check needs a flow with recorded fields and one new call.
- Next: history widgets (funnel, time to known), the per-call timeline, lead export and follow-ups.

## 2026-11-02 — Ask Voxio: attach files

**What changed**
A paperclip button in the chat box attaches up to 3 files of up to 10 MB each: PDF, PNG, JPEG, WebP, GIF or Word (.docx). They show as File chips.
- `files.server.ts` checks the files again on the server.
- Images and PDFs go to the model as file blocks, in both the OpenRouter and the Anthropic format.
- Word files are turned into text with `mammoth`, a new dependency.
- Groq models get the file names only.
- A file goes with its own message only. Later turns send "[Attached then: name]", and saved chats keep the names as chips (stored as mentions of kind `file`).

`add_facts` now merges new facts with the ones already there. It can also remove facts, replace the whole list, and it refuses duplicates. Before, it replaced the list and would have dropped facts that were already applied.

**State now**
Tested:
- A .docx fee list became an `add_facts` card.
- A PNG notice was read correctly.

The PDF test failed with OpenRouter 402 ("requires at least $0.50 in balance for files"): the account needs credit. Before deploy, check the host's request body size limit.

## 2026-11-02 — Ask Voxio: knowledge gaps

**What changed**
New `src/server/assistant/knowledge-gaps.server.ts`, in the "improve" group:
- `kb_gaps`: a Flash Lite reader goes through 40 sampled calls (opening 40 lines) and lists the questions the agent dodged, didn't know, answered vaguely or got wrong. The code groups them by topic, with call counts and quoted questions; the result is cached for a day.
- `add_facts`: adds a "Facts you can use" section to the AI step's instructions. The section is replaced as a whole each time.
- `attach_kb`: adds a "Look up knowledge" step before the AI step. It also adds `context` to what the AI reads, a line in the prompt saying to answer from it, and the knowledge base to `flow.kbs`.
- `draft_kb_doc`: a new chat card, `DraftDocCard`, with the questions and answer boxes. "Save as PDF" uses the browser's print, so Hindi works with no PDF library. Uploads to a knowledge base are PDF-only.

Card tools defined outside `changes.server.ts` now register through `registerWriteTools`. The prompt now says not to name tools to the user.

**State now**
Paid 3-turn test on It1:
- `kb_gaps` found fee questions: 2 steps, 14K tokens.
- `add_facts` made a card with the user's 3 facts: 1 step.
- `draft_kb_doc` made 4 questions: 3 steps.

`attach_kb` was checked on It1's workflow only (transcription → lookup → AI), because that account has no knowledge base. Next is file uploads in Ask Voxio.

## 2026-11-02 — Ask Voxio: create, copy, record, rehearse, compare

**What changed**
Worked through `docs/ASSISTANT_TASKS.md`, which is kept up to date as the task list.

New tools:
- `create_flow` and `clone_flow` create a new-flow card. Apply calls `createFlowRow`; Undo calls `markFlowDeleted`. Changes now have a `newFlow` field for this.
- `record_fields` adds fields with fixed allowed values to the AI step and to the flow's state.
- `voice_compare` shows recorded samples as players in the chat. It adds a new `voices` event and chat part.
- `simulate` (in `simulate.server.ts`) runs pretend callers against the flow's own instructions, then a judge reviews each conversation.
- `compare_periods` compares calls before and after a date.

The prompt now has an evidence rule, period and sample reporting, and guidance for improving flows.

Fixes:
- Sarvam voices are tagged female or male.
- The inactivity settings follow the backend's own rules: `inactivity-type` is static or dynamic, and `message` is a text or a list.
- `edit_workflow` cards show labels instead of raw keys.
- Older calls with a zero duration now use end − start.

**State now**
All of it type-checks and builds. Paid tests on It1 passed for:
- create_flow, including Apply and Undo against the database
- simulate followed by a fix
- voice_compare
- clone_flow
- record_fields

Recorded fields go to the webhook but aren't stored per call yet, and the tool tells the model so. Dashboards for those fields, and lead export, wait on that decision.

## 2026-11-02 — Ask Voxio can read a flow's calls (tiered, like code search)

**What changed**
New `src/server/assistant/insights.server.ts` with three tools in the core group, cheapest first (modelled on Claude Code's grep-then-read and Clio's facet counting):
- `flow_profile`: server-computed map of a flow's real calls. It covers counts, length, the spread of turns, the lines calls end on, the words callers use, the script mix, what the workflow records and what is saved per call. No AI; about 1.8K characters.
- `find_in_calls`: grep over transcripts with several spellings, matching lines only. Identical lines are shown once with a count, and `part` can be the start or end of each call. No AI.
- `get_session` (already there) reads one call or a range of turns.
- `analyze_calls`: Flash Lite reads a spread-out sample (default 60 calls, in batches of 10, opening and ending only) and pulls out topic, outcome, problem and the kinds of details callers give. The code counts them; only the totals and example call links reach the chat. Cached for 24 h.

The prompt tells the model to go through these in order and to offer `llm_return_type.<name>` for any value worth recording.

Fix: `test:false` on `search_sessions` and `session_stats` returned **no calls at all**. A JSON-path `NOT` is NULL in SQL for calls without the flag. Tests are now filtered out in code (`onlyReal`).

**State now**
Tested on It1 (373 calls):
- The free tiers take 1–2 s each.
- A full question ("is it working, what should we record") took 3 steps and about 18K input tokens. The answer was right: mixed uses in one flow, about half the calls drop, and nothing is recorded beyond `speak`.
- After that run, the reader was changed to return kinds of detail rather than values, and to skip calls where the caller never spoke. Those two changes haven't been re-run yet.

Values worth recording still can't reach dashboards until the backend saves them per call (decision open).

Paid re-runs then found the deeper cause of "empty transcript":
- **Older sessions store each turn as a Python-style string** (`"{'role': 'assistant', 'content': …}"`). Every tool, including the existing `get_session` and `search_sessions` text search, read those turns as empty.
- The new shared `asTurn()` in `tools.server.ts` parses both forms.
- After the fix, the reader found the café feedback and table-booking calls that had been hidden, and "empty transcript" disappeared from the problems.

Also, the insight tools now default to **all calls**, not the last 90 days, and every result states its `period`. The model ignored "over all history" and silently got only recent calls.

## 2026-10-30 — Workflow toolbar as icon combinations

**What changed**
The workflow editor's ⋯ menu is gone. Its tools (template, tidy up, line style, grid, code view, developer mode, import, export) and undo / redo are icons joined in one combination bar; hovering or focusing one opens its label beside it and it tucks away after. Tools that are switched on (curved lines, grid, code view, developer mode) are tinted. Test and Save are joined in a second combination.

**Files**
src/components/workflow/WorkflowEditor.tsx, src/styles/workflow.css

## 2026-10-30 — Dropdowns that open upwards were invisible

**What changed**
A dropdown near the bottom of the screen opens its list upwards, but the stylesheet's `top: calc(100% + 6px)` on `.db-dd-pop` still applied alongside the inline `bottom`, so the list was drawn below the screen and only its hover note showed (seen on `input_variables` in workflow developer mode). The upward case now sets `top: auto`; the (i) tooltip clears the opposite edge the same way.

**Files**
src/components/dashboard/controls.tsx

## 2026-10-30 — Workflow developer mode

**What changed**
The workflow editor's ⋯ menu has **Turn on developer mode** (remembered in this browser; a "Developer mode" badge shows while it's on). In developer mode a step's settings panel shows the engine's own parameter keys instead of the plain-language fields, in collapsible groups. Say (`out`) is grouped as main (`out_dict`, `variables`, `flags`, `input_variables`), interruption (`interruption_type`, `interruption_metadata`) and remove (`remove`, then `remove_stt` / `remove_stt_name` and `remove_tts` / `remove_tts_name`). Each key keeps a normal control, only labelled by its key: `out_dict` is a speak box, a hangup switch and a list of other pairs; `variables` are chips named by key; `interruption_type` is the usual type picker with its `interruption_metadata` settings; `remove_stt_name` / `remove_tts_name` are dropdowns of the engine's removal presets (agent/assets/regex/removals) shown only while their switch is on, and those switches only while `remove` is on. Unset keys show the engine default and are not written until changed; "reset" drops a key again.

**State now**
Laid out with the Voice page's tiles (`db-fgroup` / `db-fcell`, round only on the outer edge) under its "More settings" rows: `out_dict` other keys are key | value | × tiles in one row, `remove_stt` / `remove_tts` sit beside their name, `flags` and the removal names are combo boxes (type or pick a preset), `variables` / `input_variables` are dropdowns whose hover note is the variable's own description. interruption: `interruption_type` is a dropdown of the six types (hover shows what each does); `interruption_metadata` shows only the keys that type reads (`duration` in sec, `length` in words, `ignore-words` as tags), and changing the type drops the others. `interruption_metadata` only appears for the four types that read it (duration / length grow in as the type changes). remove: `remove` is a switch; `remove_stt` / `remove_tts` open below it only when it is on, and each name slides in beside its switch only when that switch is on; turning a switch off clears everything under it. Appearing settings open with a short height + fade animation (Reveal) and close the same way. The settings panel has a drag grip on its left edge (width remembered; double-click resets); at 620px or more the sections go two columns, speak and hangup share a row, and at 900px or more `variables`, `flags` and `input_variables` share one row; the sections glide to their new places (a hand-rolled FLIP inside the panel body, not a view transition, which drew over the step title while narrowing). `interruption` and `remove` are not expanders: each is its lead key's control (the interruption_type dropdown, the remove switch) and only turns into an expander, with a chevron fading in, once it turns settings on. Listen (`input`) has a developer layout too: its one key, `input_variables`, is split by where each value comes from on a turn: `user_input` (the caller's speech, every turn), `intervention` (only with the flow's `dominance` setting on, which the dashboard doesn't expose) and values your page sends as typed input (name | type | description | ×, with a warning that a voice call waits on them forever). An entry with a description is saved as `{type, description}`, otherwise as a bare type. A step with one group (Listen, Branch) shows its sections with no `main` expander. AI answers and AI thinks have developer layouts: main (`system_prompt`, `prompt_template` as a combo of the base prompts, `input_variables`, `llm_return_type` with the schema editor, `stream_timeout` for AI answers), `service` beside `model`, interruption (AI answers) or emotion (AI thinks) as led groups, `history_key`, and `summariser` as a switch that opens `summariser_config` (max-turns, max-len, leave-last, service, model, prompt; defaults from agent/summariser_.py). Branch: `input_variables` is one dropdown (only the first name is read), `mappings` rows are value | leads to (the canvas line) | ×, then `default` and no match → next. Switches store only what differs from their default, and turning one off clears everything under it. Note: the call service never calls `filter_text`, so `ignore-words` has no effect on live calls yet. Builds; not run. Only Say has groups so far; every other step shows all its keys under one "parameters" group. Keys a step holds that no group lists go under "other", so nothing is hidden.

**Files**
src/components/workflow/DevSettings.tsx (new), src/components/workflow/SettingsPanel.tsx, src/components/workflow/WorkflowEditor.tsx, src/components/workflow/workflow.css, src/lib/workflow/registry.ts

## 2026-10-29 — Knowledge bases through SDK 2.2.0

**What changed**
- `voxioagent` upgraded to 2.2.0. The Knowledge page now really creates, renames, deletes and fills knowledge bases through `knowledgeBases.*`. Files (PDF or CSV only, up to 50 MB) are uploaded to the new `POST /api/knowledge` and sent with `addFile`; "Replace everything in it" uses `mode: 'replace'`. Each base has **Try a question** (`search`, top 5) and a refresh button.
- After every write the base is read back with `get` and mirrored into Neon (`knowledge_bases`, `knowledge_sources`); the page still reads Neon. Deleting also drops the id from the user's flows.
- The workflow `rag` node ("Look up knowledge") is shown again and names its base with `kb` (was `collection_name`); old nodes are converted when opened.
- Removed: the mock `kb.*` account ops, the made-up chunk counts, the Website and Text tabs, per-file remove (the SDK has no call for it), and the Prisma diff that wrote knowledge rows from `mutate`.

**Why**
The SDK now does knowledge bases; vectors are built by the backend, so writes can't go through Prisma alone.

**State now**
Type-checks and builds; not run against the live service. The knowledge_base_collections migration must be applied first (db push). Field names in the SDK's source objects (`label`, `chunks`, `status`, dates) and the collection name are read defensively and may need adjusting once real data is seen. No embedding-model picker yet (default `all-minilm-l6-v2`).

**Files**
src/server/dashboard/knowledge.ts (new), src/server/dashboard/knowledge.server.ts (new), src/routes/api.knowledge.ts (new), src/routes/dashboard.knowledge.tsx, src/server/dashboard/api.ts, src/server/dashboard/store.server.ts, src/lib/dashboard/types.ts, src/lib/workflow/registry.ts, src/lib/workflow/convert.ts, src/lib/workflow/templates.ts, src/lib/workflow/validate.ts, package.json

## 2026-10-27 — Admin Numbers screen; numbers and calls through SDK 2.1.0

**What changed**
- New admin-only **Numbers** page (`/dashboard/numbers`, in the sidebar for admins only). The Voxio team can see every rented number, who owns it and which flow answers it; add a number (and give it to someone at once); change or clear the owner from a dropdown on each row; remove a number. Changing the owner of an attached number asks first, because it detaches it. Legacy attachments (numbers answering a flow but not on the list) get their own table, with Add to list / Detach.
- `voxioagent` upgraded to 2.1.0. Place a call and Schedule call use `calls.place` / `calls.schedule`; attaching, moving and detaching use `numbers.attach` / `move` / `delete`.
- Place a call needs a number attached to the flow and owned by the account (admins may fall back to `VOXIO_FROM_NUMBER`). The From picker lists only attached numbers.

**Why**
docs/NUMBER_OWNERSHIP.md: ownership is set by the Voxio team only, and callbot now refuses calls from numbers the flow's owner doesn't own.

**State now**
Type-checks and builds; not run. Ownership is written through Prisma in one transaction, because the SDK has no ownership calls. The layout now looks up the user's role once per load (cached 60s) to show the admin link. The mock "not dialled" call path is removed, so Place a call always talks to the real call service.

**Files**
src/routes/dashboard.numbers.tsx (new), src/server/dashboard/numbers.ts (new), src/server/dashboard/api.ts, src/server/dashboard/store.server.ts, src/server/dashboard/flows.server.ts, src/routes/dashboard.tsx, src/routes/dashboard.flows.$flowId.numbers.tsx, src/styles/dashboard-pages.css, docs/NUMBER_OWNERSHIP.md, package.json

## 2026-10-27 — Model picker: name and description only

**What changed**
OpenRouter models in the picker show just the model name, with its description (cut to about 300 characters at a sentence end) in the note beside the open list. Prices and context sizes are gone. The saved list now carries a format number; a list saved in the old shape is fetched again automatically.

**Files**
src/server/dashboard/openrouter.ts

## 2026-10-27 — Data button in tests and replays; saved OpenRouter list with Refresh

**What changed**
- The live test panel and the session replay have a **Show data / Hide data** button whenever the conversation has extra data. It starts from the flow's **Show extra data** setting and only lasts while that test or replay is open; the flow setting (Behaviour, saved as soon as it's flipped) is unchanged.
- The OpenRouter model list is now saved to `.data/openrouter-models.json` and served from there, with no expiry. The model picker has a footer ("468 OpenRouter models · updated 2 hours ago") and a **Refresh** button, which fetches the list live from OpenRouter, saves it again and updates every open picker. If a refresh fails, the saved list stays and the footer says why. `Dropdown` gained an optional `footer`.

**Why**
People want to show or hide data for one demo without changing the flow, and want the model list stable but refreshable on demand.

**State now**
The model list lives in a file on the server (`.data/` is gitignored), not in Neon: it's a cache of public data, not account data. On a fresh server the first picker that opens fetches it.

**Files**
src/components/dashboard/test/LivePanel.tsx, src/components/dashboard/SessionsTable.tsx, src/server/dashboard/openrouter.ts, src/lib/workflow/useModels.ts, src/components/workflow/Fields.tsx, src/components/dashboard/controls.tsx, src/styles/dashboard-controls.css

## 2026-10-27 — "Show extra data" switch per flow

**What changed**
Behaviour has a new card, "What the conversation shows", with a **Show extra data** switch. Off hides the "Agent · data" bubbles (frame, score, feedback, anything a step sends besides its words) in the live test panel (browser, chat and phone tests) and in session replays on the flow's Overview. It takes effect the moment it's flipped (saved straight away, not through the Save bar) and is stored on the flow (runtime `show-data`, read through `showsData()` in `lib/dashboard/client.ts`), so it holds for every future test and replay and for everyone who opens the flow. On by default.

**Why**
People demoing a flow want only the conversation on screen, without the raw JSON.

**State now**
Only the display changes: the data is still received and saved, so switching it back on shows it again. The developer views (the test's code panel and the replay's Raw log) still show everything, since they are opened on purpose. The public site's VoiceRoom doesn't show raw data and is unchanged.

**Files**
src/routes/dashboard.flows.$flowId.behaviour.tsx, src/lib/dashboard/client.ts, src/components/dashboard/test/LivePanel.tsx, BrowserTest.tsx, ChatTest.tsx, PhoneTest.tsx, src/components/dashboard/SessionsTable.tsx, src/routes/dashboard.flows.$flowId.test.tsx, src/routes/dashboard.flows.$flowId.index.tsx

## 2026-10-27 — Every OpenRouter model in the workflow model picker

**What changed**
The AI model picker in workflow steps now lists OpenRouter's whole live catalogue (468 models today), fetched from `https://openrouter.ai/api/v1/models`. The three curated OpenRouter picks stay at the top with their notes; the rest follow alphabetically, each with its input price as the hint and, beside the open list, a one-line description, in/out price per million tokens and context size. The picker is searchable, so type to find a model.

**Why**
Only three OpenRouter models were offered, out of hundreds.

**State now**
The list is fetched by a server function and cached in memory for an hour; if OpenRouter can't be reached the picker shows the curated models only. The canvas card names a live-only model by its id (e.g. `openai/gpt-6.1-terra`), since its friendly name isn't in the registry. Docs still list the curated models only. Whether every model works with "AI thinks" (structured fields) depends on the model.

**Files**
src/server/dashboard/openrouter.ts (new), src/lib/workflow/useModels.ts (new), src/components/workflow/Fields.tsx

## 2026-10-26 — Docs reorganised: lifecycle order, no-code path, missing pages

**What changed**
The docs sidebar now follows the order people actually work in: Get started → Build your agent → Test and go live → Add to your site → Monitor → Developers → Help (`GROUP_ORDER` in `pages.tsx`; `PAGES` is sorted by it, so Previous/Next walk the sidebar). New pages, in `src/lib/docs/guide-pages.tsx`: Quickstart: phone agent (no code), Concepts and dashboard map (glossary, flow status, every dashboard page and flow tab mapped to its doc), Vision, Testing, Phone numbers and calls, Sessions and history, Troubleshooting, FAQ. The Introduction now opens with "Choose your path" and the Build → Test → Go live → Monitor stages. Moves and renames: keys, environments, errors and the Server SDK pages sit under Developers; webhooks under Monitor; headless sessions ("Your own call interface") and web actions under Add to your site, so "Build your agent" and "Build your own" no longer sit side by side; Quickstart is "Quickstart: website", Steps is "Workflow steps", Phone calls is "Phone calls API". The two avatar pages link to each other. Every top-level page has a sidebar icon, and sidebar search matches the whole page text, not just titles and headings.

**Why**
The docs assumed a developer who already knew the product: no dashboard-only path, no phone quickstart, no testing/numbers/sessions pages, and related pages split across confusingly named groups.

**State now**
Typecheck and build pass. Not covered yet because the dashboard hides them: Knowledge and Integrations (both commented out of the dashboard nav). Still missing: a per-endpoint REST reference, a changelog, and screenshots.

**Files**
src/lib/docs/guide-pages.tsx (new), src/lib/docs/pages.tsx, src/lib/docs/agent-pages.tsx, src/routes/docs.tsx

## 2026-10-25 — Flow overview: Test is always in the header

**What changed**
Test is back in the overview's header group, filled as it was before the redesign, before Duplicate and Export (testers come to this page to test). The next-step card only offers Test (or Try it) when that is the next step, so a Tested flow (next step: Connect) or a Quiet one (next step: Last session) had no way to test from the overview.

**Files**
src/routes/dashboard.flows.$flowId.index.tsx

## 2026-10-25 — Back to port 3000

**What changed**
The default port is 3000 again in the npm scripts, `start.sh`, `start.ps1` and the README, to match nginx (`setup.sh` proxies voxio.in to 127.0.0.1:3000). Production still listens on 127.0.0.1 only.

**Files**
package.json, start.sh, start.ps1, README.md

## 2026-10-25 — The site runs on port 3001 by default

**What changed**
The default port is 3001 everywhere it was 3000: the npm scripts (`dev`, `start`, `serve`), `start.sh`, `start.ps1` and the README. Nothing else in the code names the port.

**State now**
`pm2 restart website` reruns the process's saved command, so it picks this up if that command is one of the npm scripts or start scripts. If the pm2 process was started with its own port, or nginx proxies to :3000, those need changing on the server.

- **Production listens on 127.0.0.1** (`npm start`, `npm run serve`, the start scripts' `--prod`). `vite preview` on "localhost" can bind to IPv6 only, and nginx proxies to `127.0.0.1`.
- **On the server, nginx still proxies voxio.in to :3000** (`setup.sh`), which gives a 502 now that the site is on :3001. Its config must point at 3001.

**Files**
package.json, start.sh, start.ps1, README.md

## 2026-10-25 — Workflow canvas: connect on any side, and a magnet that lines steps up

**What changed**
- **A connection point in the middle of every side.**
  - Say, Listen, AI and Filler steps have one on top, right, bottom and left, and each works both ways.
  - A Branch is entered on top, left or bottom; its paths still leave on the right.
  - Dropping a line anywhere on a card connects at the middle of the side nearest the pointer.
  - The dots stay faint until the card is hovered.
  - Lines between other sides route themselves with rounded right angles. The hand-movable bends stay for the usual right → left line.
- **Saved with the workflow:** which side each line leaves and enters is kept in the canvas layout (`ui.sides`), only when it isn't the usual right → left. The engine never reads it; a step's sides all mean its "next".
- **The magnet:** a step being dragged snaps when its middle comes within 16px of a connected step's middle, across or down, so the line between them runs straight. With the grid on, the grid does the snapping instead.
- **"Add next step"** under a card moved to its bottom right, clear of the bottom connection point.

- **Fixed the same day:** the magnet pushed steps out of line. React Flow keeps its own unsnapped position for a dragged step and sends it once more on release ("drag finished"). The magnet only snapped the in-progress reports, so the step jumped back on release. The release is now snapped too.
  - When a step lands in line with a connected step, any hand-moved bend on the line between them is dropped, since an old bend keeps its jog even between level steps.
- **The editor remembers Script or Flow** in this browser (`vx.wf.view`) and opens on the one last used. An empty workflow still opens on Flow.

**Why**
Lines had a small jog whenever two steps were a few pixels out of line, and everything had to leave on the right and enter on the left, so a loop back or a step below took a long way round.

**State now**
Typechecks and builds. `scripts/workflow-roundtrip.mjs` passes on the 3 real workflows (jl, nsdc, skill-india-vidya), and a line saved bottom → top loads back bottom → top. Not tried in a browser.

**Files**
src/lib/workflow/convert.ts, src/components/workflow/WorkflowEditor.tsx, src/components/workflow/NodeCard.tsx, src/components/workflow/Edge.tsx, src/components/workflow/ScriptView.tsx, src/styles/workflow.css

## 2026-10-25 — Workflow editor: every step's settings, by what decides the step

**What changed**
- **The panel:**
  - Tabs are **Main settings** and **Developer settings** (were Setup and More).
  - Each setting's help line is in view under it, not only behind an (i).
  - Settings that don't apply right now aren't shown.
  - Copy JSON moved into a ⋯ menu in the footer; Delete says "Undo (Ctrl+Z) brings it back" (tooltip and a toast).
  - Every step opens on Main settings.
  - Inputs, dropdowns, chips, tags and tabs inside the panel are 16px; the step name is 20px.
- **Say:**
  - **"These words | What the AI decided"** first. "What the AI decided" speaks the reply of the AI step before it, with **Hang up when the AI says so**. Before, that was chips under More, and the main tab looked empty.
  - A Say added on its own now defaults to **Always finish** (not "Stop and listen"), as every template and move does for fixed lines.
  - **Remove speaker labels** shows only when **Tidy values before sending** is on.
- **Listen:** "Save what they say as" moved to Developer settings. The main tab says it waits for the caller, with nothing to set, and that silence is handled on Behaviour.
- **One moment… (Filler):** the phrases' help says it only helps when it runs beside a slow step, from the same Listen.
- **AI thinks (silent):** **It decides**, with switches "What to say next" and "Whether the call is over", on Main settings. Other fields stay in Developer settings as "Everything it decides", and the main tab says how many there are.
- **AI answers (out loud):** **Can end the call** on Main settings.
- **Both AI steps:**
  - **Shares memory with** is a dropdown of the memories the workflow uses ("The main conversation", others) plus "Its own memory". It was free text, where a typo silently split the memory.
  - **Add emotion** only shows its switch with an ElevenLabs voice; otherwise it says "Works only with an ElevenLabs voice. This flow speaks with Deepgram."
  - **Give up after** shows only when another AI step starts from the same step.
  - An empty **Instructions** box offers examples: Friendly assistant, Takes a message, Short survey.
- **Branch:**
  - **Decide on** lists yes/no answers first and leaves out lists and groups (conversation history), which can't be branched on.
  - Choosing a yes/no sets Yes and No paths at once; they can't be renamed or removed.
  - Text paths say they match the exact word, and to tell the AI the words in its instructions.
  - **Otherwise** is listed with where it goes.
  - Removing a connected path says its line went too, and that Undo brings it back.

**State now**
Typechecks and builds. Not looked at in a browser. What's saved is unchanged except the new Say default (Always finish) and the paths a yes/no Branch gets when chosen.

**Files**
src/lib/workflow/registry.ts, src/components/workflow/Fields.tsx, src/components/workflow/SettingsPanel.tsx, src/components/workflow/WorkflowEditor.tsx, src/routes/dashboard.flows.$flowId.workflow.tsx, src/lib/docs/agent-pages.tsx, src/styles/workflow.css, mindsets/voxio-users.md

## 2026-10-25 — Workflow editor: add steps by conversation move

**What changed**
- **Add to the conversation** (the step list on the left) leads with **conversation moves**. Each adds its steps already named and connected, built the way the templates are:
  - **Greeting:** Say "Hi! Thanks for calling…" → Listen (plus the step that shows the caller's words);
  - **Ask a question:** Say → Listen;
  - **AI conversation:** AI answers → its reply → back to the Listen before it (a Listen is added first if there is none);
  - **AI decides when to end:** AI thinks → speaks its reply → Branch "is it over?" → yes: Goodbye and hang up, no: back to Listen;
  - **Goodbye and hang up:** Say with hang-up on;
  - **One moment…:** Filler.
  Single steps sit under "Single steps", folded. Clicking a move adds it after the open step; dragging drops it where you let go.
- **"Add next step" suggests what usually comes next**, under "Usually next": after Say, Listen (or Goodbye); after Listen, AI conversation or AI decides when to end; after an AI that answers, **Back to Listen** (a line, no new step); on a branch path, Goodbye or Back to Listen. Then all moves, then single steps. Steps that can't run on calls aren't offered.
- **Every branch path has its own "Add next step".** Before, only steps with one way out had it.
- **Say:** "Hang up after saying this" is on its main settings (it was under More → Also send). The card shows a **Hangs up** chip and no "Add next step" after it.
- **AI steps named for what you hear:** "AI answers (out loud)" (was AI reply) and "AI thinks (silent)" (was AI decision). Adding an AI that thinks also adds the Say that speaks its reply, connected. The docs and the Assistant's prompt use the new names.
- **Step ids** start from a short base ("say", "listen", "ai_answers", "branch"), and moves name their steps ("greeting", "question", "answer", "goodbye", "is_it_over?").
- **Empty canvas:** "Start your agent" with **Start with a greeting** (a greeting, then an AI conversation) and Start from a template.
- **Branch paths** named true/false read **Yes** and **No** in the settings panel and can't be renamed into something the AI never says.
- **Filler:** "How often it speaks" is a percentage slider (was a 0–1 number).
- **Cards:** the copy icon on every card is gone (Duplicate stays in the panel and on Ctrl+D).
- **Script view:** a Say that speaks the AI's reply reads "Speaks the AI's reply, and hangs up when the AI says it's over", not "Sends Spoken reply without speaking"; a goodbye reads "Says, then hangs up".

**State now**
Typechecks and builds. Not looked at in a browser, and no move has been run on a real call.
- Moves only add steps; they never change or remove existing ones. Undo takes a whole move back in one step.
- Existing flows open unchanged: the ids and the saved format are the same.

**Files**
src/lib/workflow/recipes.ts (new), src/components/workflow/WorkflowEditor.tsx, src/components/workflow/NodeCard.tsx, src/components/workflow/Fields.tsx, src/components/workflow/ScriptView.tsx, src/lib/workflow/registry.ts, src/lib/docs/agent-pages.tsx, src/server/assistant/loop.server.ts, src/styles/workflow.css, mindsets/voxio-users.md

## 2026-10-25 — Workflow editor: Script view first, plain checks, a quieter bar

**What changed**
- **Script, the new default view.** Every place the agent's words live, in the order a conversation goes (following the arrows from the first step):
  - "Says": each Say step's line, in a big box;
  - "Told": each AI step's instructions, in a big box that also opens full screen;
  - "Fills the silence with": filler phrases;
  - quiet lines for the rest: "Waits for the caller to speak", "Decides on end the call: if yes → Goodbye · otherwise → Listen", "Then back to Listen" where it loops;
  - steps nothing leads to are listed last, under "Not connected yet";
  - each item has **Show in Flow**, which opens that step on the canvas.
  It edits the same steps as the canvas, so Undo, the checks and Save work the same. An empty workflow opens on Flow.
- **Script | Flow** tabs in the bar. The bar keeps Undo, Redo, the checks, Test and Save. Tidy up, line style, grid, templates, import, export and View as code moved into a ⋯ menu, each in words. (Tidy and Fit used the sliders and eye icons; Fit stays in the canvas's corner controls.)
- **Templates ask first:** "Start from a template…" opens a dialog that says it replaces the current steps and that Undo brings them back.
- **No template that can't be saved:** "Answers from your documents" uses Look up knowledge, which is hidden for now, and failed the checks. It's left out of the New flow dialog and the editor (`OFFERED_TEMPLATES`) until knowledge comes back.
- **Checks in plain words, with what to do**, using the editor's own names. For example, "This AI step has no instructions yet. Tell it who it is and what to do." (was "Empty system prompt."), and "Nothing leads here, so it never runs. Connect a step to it, or delete it." (was "Never reached from the start node."). The loop check names Listen (it said "Wait for caller").
- **Add next step** no longer offers steps that can't run on calls.
- **Type:** card names 18px; kind, summary, branch paths and chips 16px (were 12.5–16.5px). Palette names 18px, descriptions 16px. Panel labels 18px, help 16px. Cards are 300px wide and the side panel 440px. Auto-layout and "add next step" spacing grew to match.
- **First view of the canvas** fits the first six steps (by position) at up to 100%, not all of them tiny.

**Why**
Most people open the editor to change words (Margaret's prompt, the opening line, the feedback), not the shape of the graph. Before, that meant finding the right box among 14, opening a 380px side panel, and reading 13px text. See "Workflow editor" in `mindsets/voxio-users.md`.

**State now**
Typechecks and builds. Not looked at in a browser.
- Not built yet (Part 2): Test over the editor, a wider panel with tabs named for what's inside, and links from a session line to the step that spoke.
- Step names are still the ids (`say_2`); cards don't ask for a name when added.
- `components/ui/floating-panel.tsx` is no longer used by anything.

**Files**
src/components/workflow/WorkflowEditor.tsx, src/components/workflow/ScriptView.tsx (new), src/components/workflow/NodeCard.tsx, src/lib/workflow/validate.ts, src/lib/workflow/registry.ts, src/lib/workflow/templates.ts, src/lib/workflow/layout.ts, src/routes/dashboard.flows.index.tsx, src/styles/workflow.css, mindsets/voxio-users.md

## 2026-10-25 — Behaviour: by what the caller notices, and only true settings

**What changed**
- **Three sections named after what you hear:** How fast it answers; When you talk over it; When the caller goes quiet. Each has one line saying what it's for. Before: Conversation, Turn-taking, Silence.
- **One choice for pace:** Waits for you · Answers quickly · Starts before you finish, with one sentence on what you'll hear. Each sets the engine, warm-up, first words and reply early together. The exact settings are under **Fine-tune**, which opens by itself when they were set by hand.
- **The nudge is in seconds** ("After 8 s", 2 to 120). The voice server compares `time-period` with `time.time()`, which is seconds (`tasks/inactivity_monitor/task_.py:65`), but the page asked for milliseconds. So the default "1000 ms" made it wait 1000 seconds (about 17 minutes), and the nudge never fired.
  - New flows now start at 8 seconds.
  - A flow saved with an old millisecond value shows "That's 17 minutes. It was likely meant as 1 second." under the field.
  - The docs say seconds (`"time-period": 8`).
- **Removed "Caller's pause before replying".** The voice server never reads `speaker-turn-timeout-ms`, so changing it did nothing. The docs' tuning tips that relied on it now point at the engine, warm-up, first words and reply early.
- **Settings that need the faster engine say so.** Reply early, its window, and Hold the floor are built only into the speech-native engine. With the other engine they show "Works only when it listens to how you speak" instead of a control.
- **Honest engine choice:** "How it knows you've finished": Waits for your words (the voice server's default) or Listens to how you speak (Faster). Before, the second was marked Recommended while every new flow used the first.
- **Plain names:** "Ignore background noise" (was Voice detection sensitivity), with "Web calls only; phone calls filter noise on their own". The chip reads "Web calls".
- **Header:** Try it in Test, and a ⋯ menu with Copy settings as JSON. It's the Voice tab's menu, now shared (`kit/CopySettingsMenu.tsx`).
- **Type:** labels and the pace sentence 18px; help, chips and notes 16px (were 12–17px).

- **After the owner's look (same day):**
  - The controls inside each setting (numbers, units, slider values, dropdowns) were still 14–16.5px; now values are 18px and units 16px, and fields 48px tall.
  - **Fine-tune** was a small grey disclosure that didn't look clickable. It's now a full-width row like the Avatar tab's add rows: a sliders icon, "Fine-tune the timing", what's inside, and a chevron that turns when it opens.
  - The nudge still read like milliseconds: an old "1000" sat next to a small "s". The unit now reads "seconds" and the label "After this much quiet". An old millisecond value is converted on open (1000 → 1 second, at least 2), so Save shows and stores what was meant. The warning line is gone.

**State now**
Typechecks and builds. Not looked at in a browser.
- **Not changed, your call:** the admissions call (`server/voice/admissionsCall.ts:172`, `time-period: 1000`) and the roleplays (`server/voice/roleplays/shared.ts:41` defaults to 1000, `tanCustoms.ts:217` uses 6000) still use millisecond-looking values. They are read as seconds, so today their nudge waits 17 minutes or more. Changing them to seconds would make demos start nudging, so they were left alone.
- The pace presets are our grouping of the engine's settings, not something the voice server defines.

**Files**
src/routes/dashboard.flows.$flowId.behaviour.tsx, src/lib/dashboard/knobs.ts, src/components/dashboard/KnobInput.tsx, src/components/dashboard/kit/CopySettingsMenu.tsx (new), src/routes/dashboard.flows.$flowId.voice.tsx, src/server/dashboard/store.server.ts, src/lib/docs/agent-pages.tsx, src/styles/dashboard-m3.css, mindsets/voxio-users.md

## 2026-10-25 — Avatars: faces first, grouped by flow, and safe to delete

**What changed**
- **First visit:** with no faces, the upload is the page, with one line on what a face is for and the tips beside it.
- **After that, faces come first.** **Add a face** is the filled button in the header and opens the upload in place.
  - Faces are grouped by the flow that uses them (its looks and smooth changes both count). Each group is titled with the flow's name and links to its Avatar tab. Faces no flow uses come last, under "Not used yet".
  - A search ("by face or flow") appears past eight faces.
- **Each card:** click the face to play it bigger (the Avatar tab's player). Under the name, the other flows that use it, or when it was added. A ⋯ menu holds **Copy face ID** (shows Copied) and **Delete**; it's always visible, so it works on touch.
- **Deleting is safe.**
  - A face no flow uses is deleted with Undo, as before.
  - A face in use opens "Delete “Margaret”?", lists the flows that use it, and says their video calls lose the face. **Keep it** or **Delete anyway**.
  - `/api/faces` DELETE refuses too: only the owner's own face (403 otherwise), and a face in use answers 409 with the flows' names unless `force=1`. Before, any delete went straight to the SDK and left flows pointing at a face that no longer existed.
- **Admins:** a "Mine | Everyone's" switch, Mine by default. Everyone's adds the faces the pinned flows use, as the Flows list does, with the owner's name. Only the owner can delete; the menu says so.
- **One upload, shared with the flow's Avatar tab** (`kit/FaceUpload.tsx`). Several files at once, each named after its file, one at a time with its own status. "When to use it" shows only on a flow. Before, this page had its own single-file upload, with its own copy of the face tracking options.
  - **Face tracking** is under More options, Standard by default.
  - Upload is never greyed out: with no name it says what's missing.
  - Leaving the page during an upload asks first.
  - A dropped connection says so in words instead of "Failed to fetch".
  - After it's added: "“Margaret” is added. Use it on a flow's Avatar tab."
- **Faster:** the page loads faces and the flows that use them (`getFaceLibrary`, two small queries), not the whole account with every session.
- **Type:** names, tip titles, group titles' links and the upload's names 18px; everything else 16px. They were 14.5 to 17.5px.

- **The default look is always called "main"** (workflows ask for looks by name, and main is the default):
  - on a flow's Avatar tab the first look's name reads "main" and can't be edited;
  - **Make default** renames the chosen look to "main", and the old main takes the name the new one had; smooth changes that pointed at either name follow;
  - removing the default makes the next look "main", and its smooth changes follow;
  - uploading a flow's first looks names the default "main" (the file called main, or the first).

**Why**
The page was built for uploading, but most visits come to find a face. A face could be deleted from under a flow with no warning, nothing said where a face was used, and faces from several patients sat in one flat grid, many of them called "main". See "Avatars" in `mindsets/voxio-users.md`.

**State now**
Typechecks and builds. Not looked at in a browser, and the delete guard hasn't been tried against a real face.
- A face used on more than one flow shows in each of those groups.
- A face used only by someone else's flow (not yours, and not pinned) still counts as "Not used yet" for you.

**Files**
src/routes/dashboard.avatars.tsx, src/components/dashboard/kit/FaceUpload.tsx (new), src/lib/dashboard/faces.ts (new), src/routes/dashboard.flows.$flowId.avatar.tsx, src/routes/api.faces.ts, src/server/dashboard/api.ts, src/lib/dashboard/types.ts, src/styles/dashboard-m3.css, mindsets/voxio-users.md

## 2026-10-25 — Test redesign built, then parked

**What changed**
A redesign of the Test screen was built: a start card saying whether the run has a face, one-click start, "For this run" (voice, language, speed), a Messages log button, two layouts per call, and a "How did it go?" end card. Then it was reverted. The Test screen is exactly as it was before this session.

**Why**
Testers are using the current Test screen right now. The owner found the redesign good and logical, but not for now.

**State now**
The design, what changed and the full code (a patch, `RunOptions.tsx` and the CSS) are in `docs/TEST_SCREEN_REDESIGN.md`, with steps to bring it back. The patch was checked against the built code before reverting.

**Files**
docs/TEST_SCREEN_REDESIGN.md (new). Test files restored: src/routes/dashboard.flows.$flowId.test.tsx, src/components/dashboard/test/BrowserTest.tsx, ChatTest.tsx, LivePanel.tsx, src/styles/dashboard-pages.css, the Test parts of src/styles/dashboard-m3.css.

## 2026-10-25 — Flow overview rebuilt around "is it working, and what now?"

**What changed**
- **Status by the name:** the same Live, Quiet, Tested or Not tried chip as the Flows list, with the reason on hover. The meta line also says whose flow it is (for admins) and when it was made. The Created chip is gone.
- **One next step:** a card under the header says where the flow stands and why ("Tested, not live yet. Tested 3 times. Connect a number or website to go live."), with the step as its button: **Try it**, **Connect**, **Last session** or **Test**. It is the only filled button on the page. The Flows list and the overview now read status from one place.
- **Build rows:** Workflow (step count, Edit workflow) and Connected to (numbers, website, webhook, Numbers & calls), as quiet rows like the Flows list's Needs you.
- **Buttons:** Test left the top group (the next step covers it). Duplicate and Export are a quiet pair at the top right, 44px and 16px.
- **Sessions:**
  - real sessions by default once there is one, with a **Show** filter (Real sessions, With tests, Only tests). Before the first real session the tests are the history, so they show with no filter;
  - a just-run test still opens with tests shown;
  - a new **What was said** column (the caller's first words), hidden on phones;
  - no status recorded shows "—", not "Completed", with **Not recorded** as a filter choice;
  - the empty state says "Try it in Test", not "Place a call from Numbers & calls";
  - cells 18px; chips, status and replay buttons 16px.
- **Activity, above Sessions:** the chart and its numbers (sessions, minutes, average length, tests) for the chart's own range, so the page shows one count, not two. Real sessions once there is one; before that the tests are charted, titled "Tests so far". It was folded at first; the owner asked why there was no chart with sessions on the page. The channel bar and its hard-coded colours are gone.
- **Owner name:** `getFlowDoc` adds `owner` when an admin opens someone else's flow; `owner` is a protected key in patches.

**Why**
The page showed totals that counted tests as use, numbers that disagreed with the chart, and "Completed" for sessions with no status, and it never said what to do next. See "Flow overview" in `mindsets/voxio-users.md`.

**State now**
Typechecks and builds. Checked against the owner's screenshot: the next-step text was losing to `.db-wfcard.is-d` (fixed), tests were hidden on a test-only flow (fixed), the toolbar was 13–14px (now 16px), and "Connect a number" repeated the card's Connect (now "Numbers & calls").
- Still slow on big flows: the flow loader reads every session in full, because saving (`mutateFlow` / `flowOps`) diffs `sessions`. Fixing it means taking sessions out of `FlowDoc` and the save path, a change of its own.
- Tests on backend-run flows are known only from `test: true` or this browser's list, so counts can differ between browsers.

**Files**
src/routes/dashboard.flows.$flowId.index.tsx, src/lib/dashboard/flowStatus.ts (new), src/routes/dashboard.flows.index.tsx, src/components/dashboard/SessionsTable.tsx, src/server/dashboard/api.ts, src/lib/dashboard/types.ts, src/styles/dashboard-m3.css, mindsets/voxio-users.md

## 2026-10-24 — Flows page: what needs you, and each row's next step; lighter Home

**What changed**
- **Needs you:** quiet rows above the Flows table say what to do, not how many there are:
  - "2 flows are tested but not connected. Connect a number or website"
  - "1 hasn't been tried yet. Try it in Test"
  - "1 had no real sessions in the last 7 days. See what happened last"
  Clicking a row filters the table to those flows. Nothing shows when there's nothing to do.
- **Next step per row:** the first row action changes with the flow's state and is labelled: **Try it**, **Connect** (to Numbers), **Last session** (to Overview) or **Test**. Duplicate and Delete stay as icons.
- **Admins:** a "My flows | Everyone's" filter, My flows by default. It only appears for people who can see other people's flows. The empty state checks everything they can see, so an admin with no flows of their own still gets the filter.
- **Flow column:** the initial-letter badge in front of each name is gone. It carried no information.
- **Status hint:** a tested flow that is already connected says "Waiting for its first real session" instead of telling you to connect it.
- **Home:** gets only the session fields it shows and searches (type, times, duration, status, numbers, the first 1,500 characters of transcript), not the wire logs, actions and recordings. On the largest account that is 0.25 MB instead of 0.61 MB, and 0.5 s instead of 0.9 s.
- **Left out on purpose:** charts and totals (Home has them) and a "failed calls" alert. 1,291 of 1,394 sessions have no status, and all 511 phone sessions show 0 seconds from the Mongo copy.

**State now**
Builds and typechecks. Not looked at in a browser.

**Files**
src/routes/dashboard.flows.index.tsx, src/server/dashboard/api.ts, src/styles/dashboard-m3.css, mindsets/voxio-users.md

## 2026-10-24 — Faster login

**What changed**
Measured from here to Neon (Singapore), each step after pressing Log in ran one after the other:
- waking the connection: ~1.0 s;
- finding the user: 0.4 s;
- the password check: 0.08 s;
- rehashing an old-backend password: +0.4 s;
- creating the session: 0.4 s;
- the login page reloading itself: 0.4 s;
- the admin lookup: 0.4 s;
- Home's overview: 0.4–1.0 s.

Three of those are gone:
- `startSession` puts the new session straight into the sign-in cache, and login primes the role cache (`primeRole`). The first dashboard page doesn't look up who you are or whether you're an admin.
- Login and signup no longer call `router.invalidate()`. It reloaded the login page only to be redirected away. `clearCache()` stays.
- Upgrading an imported bcrypt password to scrypt runs in the background. A failure is logged and retried at the next login.

**State now**
Builds and typechecks. About 1.2 s less per login (1.6 s for old-backend accounts). Still slow:
- the first query after Neon goes idle;
- the India–Singapore round trip on each remaining query;
- Home loading every session.

**Files**
src/server/auth.ts, src/server/session.server.ts, src/server/dashboard/store.server.ts, src/routes/login.tsx, src/routes/signup.tsx

## 2026-10-23 — Voice tab rebuilt around "how it sounds, how it hears"

**What changed**
- **Speaking comes first** ("How your agent sounds"), then Listening ("How your agent hears"). Both are in plain words.
- **Play sample:** the voice dropdown has a ▶ Play sample button, so you hear a voice before saving.
  - It opens a player in place under the voice settings, labelled "Sample of Thalia".
  - The player has play/pause, a waveform to click or arrow through, the time, and volume (mute plus a slider).
  - It stays open while you change voices, and each new pick loads and plays.
  - The player is the session replay's, moved to `kit/AudioPlayer.tsx`, so audio looks the same everywhere. Session replays gain volume and keyboard seeking too.
  - Samples are made by `scripts/voice-samples.py` with the voice backend's own TTS clients and stored in R2 under `samples/voices/<service>/<voice>.wav`. `/api/voice-sample` serves them, for logged-in users and only for voices in `src/lib/dashboard/voice-samples.json`.
  - The script loads only the Deepgram and Sarvam clients. The backend's `tts` and `services` packages import torch, which Windows Application Control blocks on this machine.
  - The 11 Deepgram Aura voices are done.
  - No samples for ElevenLabs, Google or Resemble: their voice is a pasted ID the person has already heard on that platform.
- **Provider tiles** show the reason to pick each one ("Fastest", "Best for Hinglish", "Indian voices", "Most natural"…) and where it processes the audio ("Audio processed in India / US").
- **A warning** when the agent speaks one language and listens for another.
- **Saved voices:** "Set here | Use a saved one". With nothing saved, it says where to save one instead of being greyed out.
- **Copy config** appeared three times. It is now once, in a ⋯ menu, as "Copy settings as JSON". There is a "Try it in Test" link in the header.
- **Look:**
  - one accent colour (the purple Speaking colour and the coloured left stripes are gone);
  - tokens instead of hard-coded colours;
  - speaker and ear icons (Speaking had the ⚡ bolt);
  - text at 18px (names, values, More settings) and 16px (labels, descriptions, notes).

**State now**
Builds and typechecks. Not looked at in a browser.
- **Sarvam samples:** not made. Both Sarvam keys returned 402 "Credits exhausted", and we're leaving Sarvam for now. Re-run with `--only sarvam` later; it skips what's already there.
- **Sarvam `bulbul:v2`:** Sarvam now refuses it ("deprecated, use bulbul:v3"), but the dashboard still offers it.
- **Not built:** voice cards with samples in a grid, and a live "hold to speak" listening test. The Play button sits in the voice cell, and listening is tried in Test.

**Files**
src/routes/dashboard.flows.$flowId.voice.tsx, src/components/dashboard/ProviderEditor.tsx, src/lib/dashboard/providers.ts, src/lib/dashboard/voice-samples.json, src/routes/api.voice-sample.ts, src/server/r2.server.ts, scripts/voice-samples.py, src/styles/dashboard-m3.css, src/styles/dashboard-controls.css

## 2026-10-23 — Import screens that don't jump

**What changed**
- Import a flow (from New flow and the workflow editor) and Import flows (several, from the Flows list) follow internal-shortlisting's resume upload.
- The drop area: one dashed box with an upload icon, "Add a flow file" and one line of help. It tints when a file is dragged over it.
- Line tabs across the top, full width with icons: **Upload | Paste JSON**, as on internal-shortlisting's "Upload \| Already uploaded". Before, swapping a tall text area for a short drop area made the dialog jump. Now both tabs show a box of the same 240px height, and switching is instant.
- 672px wide like the HR dialog, with a 56px-tall footer.
- Under the box, a row that is always there. It shows the file and its step count with a check, why it didn't read, or "No file chosen yet". With several files, the list scrolls inside a fixed slot, so the dialog never changes size.
- Footer: Cancel (40%) and Import / Create flows (60%), joined across the full width, never greyed out. Pressing with nothing chosen says what is missing.
- Type: titles and file names 18px; help, steps and status 16px.

**State now**
Builds and typechecks. Not looked at in a browser.

**Files**
src/components/workflow/Transfer.tsx, src/components/workflow/workflow.css, src/styles/dashboard-m3.css

## 2026-10-23 — New flow dialog, and dialogs that stopped short of the top

**What changed**
- **Start from** is a connected two-column grid: cells 2px apart, only the grid's four outer corners round, the chosen one tonal with a check. It becomes one column on a phone. The first template is the default, and "Import a file" comes last.
- Every dialog title is now 36px, the page-title size (the replay dialog keeps its own 26px).
- Template names say what the agent does: Simple conversation, Fast reply, Ends the call itself, Answers from your documents, Blank. Before they were technical ("Quick ack + main LLM").
- Type scale: the Name and Start from labels, template names and the name field 18px; descriptions 16px.
- Picking a template fills in the name with the template's name, unless the person has typed one of their own.
- The dialog is wide (up to 1040px).
- Footer: Import a flow (25%), Cancel (25%) and Create flow (50%), joined across the full width. Import moved out of the grid. Once a file is in, the button reads "Replace file" and a note under the grid says the flow starts from it.
- Sixth template, **Takes a message**: asks for a name, a number and a reason, then reads them back. This is the receptionist job most voice agents start as, and it needs no integration.
- Blank works again: an empty workflow is accepted as a draft. The `start_node` check applies once there are steps.
- Create flow is never greyed out. With no name it says "Give the flow a name." on the field. Import with no file opens the import dialog.
- Every dashboard `Dialog` now renders into the `.db` root through a portal. Rendered inside the page, a transformed ancestor gave `position: fixed` its own box, so the blurred backdrop started about 24px down and left a hard line across the top bar.

**State now**
Builds and typechecks. Not looked at in a browser.

**Files**
src/routes/dashboard.flows.index.tsx, src/lib/workflow/templates.ts, src/components/dashboard/ui.tsx, src/styles/dashboard-m3.css

## 2026-10-23 — Flows list rebuilt around "which agent, and is it working?"

**What changed**
- The table follows internal-shortlisting's openings table:
  - Name with a meta line under it.
  - Status as a chip, with the reason in its tooltip.
  - Numbers in tabular figures, and "—" when empty.
  - Optional columns behind a **Columns** menu, remembered per browser.
  - A pinned **Actions** column.
  - Cells at 18px; headers, meta and chips at 16px.
- Columns, in order:
  - **Flow** (name; under it Avatar, Phone or Voice, and the owner's name on someone else's flow);
  - **Status** (Live, Quiet, Tested or Not tried);
  - **Sessions** (real sessions only; tests are counted apart);
  - **Last session** ("3 days ago");
  - **Minutes**;
  - **Connections**.
  API key and Created moved to the Columns menu.
- Row actions cut from five to three: Test, Duplicate, Delete. Clicking the row opens the flow. Export is in the selection bar.
- The status filter replaces "activity". The default sort is **Recently used**.
- `listFlows` returns `tests`, `lastAt`, `kind` and `owner`, counted in one grouped query over the sessions table.
- Who wants what on this page is written in `mindsets/voxio-users.md` ("Flows list").

**State now**
Builds and typechecks. Not looked at in a browser.

**Files**
src/routes/dashboard.flows.index.tsx, src/server/dashboard/api.ts, src/lib/dashboard/types.ts, src/styles/dashboard-m3.css, mindsets/voxio-users.md

## 2026-10-23 — Dashboard data straight from Neon, page by page

**What changed**
- The dashboard no longer reads or writes flows through the Voxio backend. Everything goes to Neon through Prisma, the same tables the voice servers read. The backend is used only for voice: test calls, browser tests, outbound calls, plus face uploads (they need the face_detection service).
- Access follows the backend's database service (`routers/services.py`): a flow is reachable by its owner, or by an admin (`users.role = admin`). Nobody else gets a row back. Updates are keyed on the owner too.
- Writes follow the database service's rules:
  - a workflow needs a `start_node` that is one of its steps;
  - server-owned keys can't be patched;
  - faces get the `version` hash voicebot uses to refresh its cache;
  - new keys use its format (`vk_` + 64 characters);
  - deleting or rotating replaces the key, and numbers follow.
- Pages load only what they show:
  - the Flows list: names, numbers and minutes;
  - Home: sessions;
  - a flow: just that flow.
  Saves read and write only that flow (`loadFlow`, `mutateFlow`). The whole-account load is left for account pages, and parallel requests now share one query.
- Admin flows that used to be "live" have no overlay any more. Their settings save to the table like any other, which fixes the "Saved, then lost" bug.
- Admins also see the flows named in `VOXIO_FLOW_API_KEY_*` / `VX_FLOW_API_KEY`. `DASHBOARD_LIVE_EMAILS` is no longer used.
- Hover preloads are reused for 30 s (`defaultPreloadStaleTime` was 0).
- Plan: added section 11 to `docs/AI_ASSISTANT_AND_VAD_PLAN.md`.

**Why**
The dashboard took up to a minute. Measured on the largest account (482 flows): every page loaded the whole account (3.7 s, 2.2 MB), every save loaded it twice, and the backend took 5–10 s for each live flow. Each page is now one query: 0.4–0.85 s from here, almost all of it the India–Singapore round trip.

**State now**
Builds and typechecks. Not tried in a browser. Attaching a number is limited to the user's own flows. Still to do: host the server in Singapore next to Neon (each query would drop to a few ms); account pages (Voices, Knowledge, Settings) still load the whole account.

**Files**
src/server/dashboard/api.ts, store.server.ts, flows.server.ts, src/lib/dashboard/knobs.ts, src/router.tsx, docs/AI_ASSISTANT_AND_VAD_PLAN.md

## 2026-10-23 — Login and signup fixes

**What changed**
- Log in and Create account stay clickable. An empty or invalid field now says what is missing, on that field.
- A wrong password shows its message just above the button, with a link to the contact form.
- A "Forgot password?" link goes to the contact form for now.
- Messages clear as soon as you type.
- The login label reads "Email". Old-backend usernames still work.
- The show-password eye no longer disappears. Edge's own reveal button is hidden, and autofill no longer paints over it.
- Email and password (and name on signup) are now connected fields (`AuthGroup`): one unit, cells 2px apart, labels inside, errors under the group.
- Auth pages moved onto the type scale: 36px title, 18px body, inputs and buttons, 16px hints and errors.
- Copied `learn.md` and `rules/` from internal-shortlisting.
- Added `mindsets/voxio-users.md`: researched mindsets for the six Voxio roles.

**Why**
The pages broke the rules in `rules/ui.md` and `learn.md`: greyed-out buttons with no reason, a failure with no way out, and the error away from where the eye is.

**State now**
Builds. There is no real password reset yet; the link goes to the contact form.

**Files**
src/routes/login.tsx, src/routes/signup.tsx, src/styles/auth.css, learn.md, rules/

## 2026-10-22 — Soniox max speakers and speaker-label removal

**What changed**
Soniox STT settings gain "Max speakers" (shown when "Tell speakers apart" is on). The Say step gains two advanced switches, off by default: "Clean values before sending" (`remove`) and "Remove speaker labels" (`remove_stt`). Dropped the unused `speaker-lock` from the admissions call config.

**Files**
src/lib/dashboard/providers.ts, src/lib/workflow/registry.ts, src/server/voice/admissionsCall.ts

## 2026-10-15 — Tester guide for the OSCE scenarios

**What changed**
Added `docs/OSCE_SCENARIOS_FOR_TESTERS.md`. It covers:
- **How a session runs:** the interview, how to end it, the score and its bands, and the clinical-reasoning reflection.
- **The 18 points** every interview is marked on.
- **One section per scenario:** who the patient is, how they talk, what is hidden and what brings it out, what a good student does, and one thing to try.

**Why**
Testers had no context on what each scenario expects of the student.

**State now**
The 18 dashboard flows are 9 scenarios saved twice. Each pair was checked as identical (same account, same workflow fingerprint). Yamamoto and the Nakamura copy are noted as outside the 18.

## 2026-10-15 — Subtler group colours, matched to Echobotics

**What changed**
- New tokens on `.db`: `--cell` (4.5% ink dark, 3.5% light), `--cell-hi` (hover) and `--cell-sel`, a tonal accent at about 16%. Echobotics cells sit about 4% off the card (#141414 on #0a0a0a dark), and ours were 6% white over teal, which read as washed grey-teal. Every connected cell, field cell, toolbar cell and the provider group now uses these tokens (17 rules in `dashboard-m3.css`).
- Selected options are tonal (`.is-sel`: tint plus accent text) instead of filled. This covers chart Minutes/Sessions and the date range, Custom, This flow only / Shared voice, the chosen provider and the Default look. The solid accent is kept for the one main action (`.is-lead`: Save, New flow, Test, Apply, Send) and for Mute while muted.

**State now**
`vite build` passes. Not checked in a browser.

## 2026-10-15 — Voice, Behaviour, date picker and workflow card in the grouped style

**What changed**
- Custom date range popover: each end's date and time are one connected pair, and Cancel and Apply are one connected pair (Apply filled).
- Flow Overview: the workflow card is a "D", as on Echobotics' Next step. The card has a light accent tint, and Edit workflow fills its right edge with a 44px round end. It stacks on phones.
- Voice tab:
  - The Listening and Speaking headings are 24px.
  - This flow only · Shared voice · Copy config is one connected group.
  - The page header has a Copy config for everything: STT, TTS, shared-voice refs and audio settings.
  - Providers (Deepgram · Soniox · Sarvam, and Deepgram Aura · Sarvam · ElevenLabs · Google · Resemble) are one connected group with the chosen one filled.
- `ProviderEditor` lays fields out as connected cells (`FieldGroup`): short fields share a row (up to three), sliders go two to a row, and tag lists (Languages, Boost words) take a full row below. Corners are round only on the group's outer edge. The whole More settings row opens and closes it, and its fields use the same cells.
- Behaviour tab: one Copy config in the header replaces the per-section ones, the section headings are 24px and the labels larger.
- Dropdowns: 44px fields with 16px text. Menus have 48px rows edge to edge, the chosen row is neutral with its check, and the option notes still show beside the menu.
- Saving on these tabs shows the thinking orb in the Save button (from the earlier `SaveBar` change).

**State now**
`vite build` passes. Not checked in a browser.

## 2026-10-15 — Selection group springs into the toolbar; icon animations play once

**What changed**
- Flows: ticking rows no longer shows a separate bulk bar. A connected group (count · Export · Delete · Clear) springs in at the toolbar's right end, left of Import / New flow. It grows from zero width with a slight overshoot (motion spring: stiffness 520, damping 24) and pushes the add group along. It springs back out on Clear.
- `dashboard-motion.css`: the icon scenes no longer fire on hovering a table row (`[data-row-link]` removed from 32 selectors), only on the button or link itself. They play once on hover instead of looping (`infinite` became `1`, and the eye-off tick plays `2 alternate` so it ends where it began).

**State now**
`vite build` passes. Not checked in a browser.

## 2026-10-15 — Flows table: clipped names, labelled add buttons, M3 checkboxes

**What changed**
- Flow names in the Flows table use `clipName` (48 characters, cut at a word, full name on hover) and stay on one line, ellipsized past 36ch.
- Import and New flow show their labels all the time, still as one connected group with New flow filled.
- Row checkboxes in `.db-flows` tables are M3: an 18px box with a 2px outline. Checked, it fills with the accent and the check scales in. A 40px round state layer appears on hover and focus.

**State now**
`vite build` passes. Not checked in a browser.

## 2026-10-15 — Actions as expanding icon groups

**What changed**
- Flows toolbar: Import and New flow (filled) are one connected icon group that widens on hover to show each label. The home page's All flows link uses the same style.
- Flows table rows: Test · Edit · Duplicate · Export · Delete are one expanding icon group (36px). They're quiet until the row is hovered, and Delete turns red on hover.
- `docs/DESIGN.md` B2a records the rule.

**State now**
`vite build` passes. Not checked in a browser. The flow header (Test · Duplicate · Export) keeps its text labels, as asked earlier.

## 2026-10-15 — Lists, charts and date ranges in the Echobotics style

**What changed**
- `TableCard` is rebuilt after Echobotics' ListToolbar. It takes `title`, `description`, `search` (with `count`), `filters` and `actions` instead of `tools` and `count`.
  - The layout is a 20px section heading, one connected toolbar, the page's buttons at its right end, the table in a bordered box, and the pager under it.
  - The search cell shows "x of y" (the filtered count of the total).
  - Filter chips become toolbar cells: 40px, neutral surface, 2px apart, round outer ends.
  - It's used by the home page's Recent sessions, the Flows list and each flow's Sessions.
- `UsageChart` header: the title (18px) and one line ("1,240 minutes · last 30 days" or the custom dates) on the left. Metric and range are on the right as connected groups with the chosen cell filled, and a divider sits under the header.
- The range presets read 7 days · 30 days · 90 days (were 7 days, 1 Month, 3 Months). Custom is the group's last cell and opens the existing calendar (`DateRangeButton cell`).
- `docs/DESIGN.md` has a new section B2a with these rules.

**State now**
`vite build` passes. Not checked in a browser. The 12 months and All presets from Echobotics aren't added: `Range` only knows 7, 30 and 90.

## 2026-10-15 — Session dialog layout, M3 video sliders, natural video shape

**What changed**
- Session dialog: no KPI cards (minutes, channel, status). The title is 26px and the date 16px. The transcript is on the left under a 22px heading, with a copy icon at the heading's right. The recording is on the right and stays in view while the transcript scrolls. Website steps, actions and the Raw log sit under the transcript. Raw is a single button by the close button. Below 900px it becomes one column with the video first.
- `VideoPlayer`: the seek bar and a new volume slider (beside mute) use the dashboard's M3 slider, a thick track with a gap round a bar handle, recoloured for the black frame. The video has no fixed aspect ratio, so square or wide clips keep their shape, up to 72% of the screen height.
- The avatar look preview wrapper is renamed `.db-lookplayer`. It had reused `.db-player`, the session audio player's class, and was restyling it.

**State now**
`vite build` passes. Not checked in a browser.

## 2026-10-15 — Keep the agent's data lines in saved sessions; replay with sound

**What changed**
- `saveTestSession` and `getSessionRecording` no longer replace a saved transcript that has the agent's data lines (movements, expressions, end diagnosis, scores) with the voice server's transcript, which has only words (`hasData` in `server/dashboard/api.ts`). Before, the server's copy won whenever it had at least as many turns, so replays showed only speech.
- `VideoPlayer` autoplays with sound. If the browser blocks that, it falls back to muted and the mute button shows it. Session replay no longer forces mute.

**State now**
`vite build` passes. Sessions saved before this fix already lost their data lines and can't be recovered. New tests keep them, along with the raw log and website actions.

## 2026-10-15 — Session replay tools, custom video player

**What changed**
- A test now saves its website actions (`actions`) and its message log (`wire`) with the session, in `CallSession.extra`. The log is redacted in the browser as before, and only the last 300 entries are kept. `BrowserResult` carries `actions`.
- The session dialog (`ReplayDialog`) has a Copy transcript / Raw group beside the close button. It lists "What it did on your website" when there are actions. Raw opens the saved log in the same `WirePanel` as the live test, read-only with no Clear button.
- New `kit/VideoPlayer.tsx`: a custom player with a big play button, seek line, play/pause, back and forward 10 s, time, mute, download (fetches the file so signed cross-origin links save too) and full screen. It has keyboard shortcuts (space/k, ←/→, m, f), and the controls fade while playing. It's used for the look preview on the Avatar tab and the agent video in session replay, where the caller's camera still follows it.

**State now**
`vite build` passes. Not checked in a browser. Only sessions tested from now on have actions and a raw log; older ones show Copy transcript only.

## 2026-10-15 — Neutral surfaces for connected groups and fields

**What changed**
- Connected buttons (`.db-gbtn`), grouped fields (`.db-gfield`) and the Avatar add pair use a neutral surface, `rgb(var(--ink) / 0.06)` rising to 0.08 or 0.09 on hover, instead of the mint tonal fill. This matches the Echobotics form style and works in both themes.
- Field labels are 13px, sentence case and muted, and values are 17px. Focus shows a faint outline.
- The Default look shows a subtle selected state rather than a solid mint fill. Delete is red text on the neutral surface.
- Each look row has no boxed card: the thumbnail and its group sit straight on the section.
- Only the main action (`.is-lead`, e.g. Save, Test) keeps the accent fill. Mute (when on) and End in the live call bar keep their colours.

**State now**
`vite build` passes. Not checked in a browser.

## 2026-10-15 — Avatar tab redesign, grouped Save bar

**What changed**
- Avatar tab: the Looks and Smooth changes headings are 22px, and the two add options are 18px.
- Each look is a 64px thumbnail plus one connected group: Name · When to use it · Face ID (copy, shows "Copied") · Default / Make default · Play bigger · Delete.
- Clicking the thumbnail or the play button opens the look in a dialog player: black 16:9 frame, video with native controls, autoplay and loop, or the still photo.
- "Choose from your avatars" and "Upload new looks" are one connected pair that stacks below 840px.
- `SaveBar` (every tab): Discard and Save are one connected group. While saving, the thinking orb shows inside the Save button ("Saving"), not in the message area.

**State now**
`vite build` passes. Not checked in a browser. Restart the preview server to see it.

## 2026-10-15 — Quiet the Prisma "kind: Closed" errors

**What changed**
`src/server/db.ts` sends Prisma logs through events and drops "Error in PostgreSQL connection: Error { kind: Closed }" and similar closed-connection lines. Every other error, and warnings in dev, still print. `withDb` uses the same pattern.

**Why**
Neon closes idle connections when the compute suspends or the pooler drops idle clients, and each pooled connection logged one error line. No query failed: the next query reconnects, and `withDb` retries one that raced the close.

**State now**
`vite build` passes. If a real query ever fails with a closed connection outside `withDb`, it still surfaces as a thrown error in that request.

## 2026-10-15 — Test dialog: floating face by default, larger live bar

**What changed**
- A call with the agent's face now opens in Floating face. The saved layout key moved to `vx-test-layout-v2`, so earlier picks reset once.
- The layout picker (Side by side · Floating face · Face only · Chat only) and the Mute mic / End group are 44px tall with 15px text and 18 to 20px icons.

**State now**
`vite build` passes. Not checked in a browser.

## 2026-10-15 — Test dialog: larger controls, grouped buttons, steadier state

**What changed**
- Start talking (56px) and Settings for this test (48px) are the same width, up to 440px and centred. Cancel while connecting is a full 48px button.
- Mute mic and End form one connected group, with End tinted red. The message box and Send form another, with Send filled.
- After a test, View in sessions and Copy transcript are a connected group.
- Text in the test dialog is larger: 16px base, 17px state label, 22px connecting label.
- `LivePanel` shows a move between speaking, listening and thinking only after the new state has held 200 ms (`useSteady`). Connecting, ended and error show at once.

**State now**
`vite build` passes. Not checked in a browser.

## 2026-10-15 — Test page: clipped name, connected test tiles

**What changed**
- `clipName` / `NAME_MAX` moved to `lib/dashboard/client.ts`. The Test page heading and the test dialog title use the same 48-character whole-word cut as Overview, and the heading shows the full name on hover.
- Talk in the browser, Chat with it and Call my phone are now one connected group. The tiles sit 2px apart with 28px outer corners and 8px inner ones, and each keeps its own icon, text and button. Below 840px they stack, rounding the top of the first tile and the bottom of the last.

**State now**
`vite build` passes. The first run failed with Windows os error 1450 (out of system resources) while loading icon files, and the rerun was clean. Not checked in a browser.

## 2026-10-14 — Flow header: one-row name, connected button groups

**What changed**
- The flow name on a flow's Overview stays on one row. Past 48 characters it is cut at the last whole word with "…", and hovering shows the full name. CSS ellipsis covers narrow screens.
- The API key row (`KeyChip`, also used on Developers) has Reveal, Copy and Rotate as an M3 connected icon group. The hovered or focused button widens to show its label and closes again on leaving. Rotate still asks first.
- On the right are Test (filled), Duplicate and Export as one connected group with text, then the Created date.
- The new `.db-btngroup` / `.db-gbtn` styles are in `dashboard-m3.css`.

**State now**
`vite build` passes. Not checked in a browser.

## 2026-10-14 — First pass of design-brief fixes

**What changed**
- One filled button per screen. Edit workflow, Attach and the Voices Add buttons are outlined. The Test page fills only the first test that can run. Knowledge hides its header button while the empty state shows.
- Lip-sync options read Standard and Detailed instead of Wav2Lip and MuseTalk.
- Deleting a face, or an unused flow, happens at once with Undo. `undoToast()` in `components/ui/halo-toast.tsx` hides the item and sends the delete when the toast closes. Halo toasts gained an `action` button. A flow with connections or sessions still asks first.
- Sentence dashes in on-screen text replaced with full stops, commas or a middle dot.

**Why**
These were the violations listed in `docs/DESIGN.md` section B3.

**State now**
`vite build` passes. Not checked in a browser. Open items: `<Mock>` still renders nothing, and a pending Undo delete is dropped if the tab closes first.

## 2026-10-14 — Design brief for the whole UI

**What changed**
Added `docs/DESIGN.md`. It sets out who uses Voxio, the seven presentation rules (taken from the Echobotics hiring design brief), Material 3 tokens decoded from the Figma kit (colour roles, shape, type, state layers, breakpoints), text rules from the Echobotics house style, and a list of the places the dashboard breaks the rules today.

**Why**
Screens were being designed one at a time with no shared rules. The brief is the reference every UI change follows.

**State now**
Docs only, no code changed. The violations in section B3 are open and get fixed when each screen is touched.

## 2026-10-09 — 山本健二: emotion on (eleven_v3 tags)

**What changed**
The patient `llm` node has `emotion: true, emotion_tts: 'eleven_v3'`, so the engine appends `agent/assets/prompts/tagging/eleven_v3.md`. The patient prompt now allows English v3 tags in `speak`. A closing section caps them at about one per three replies, only on pain or hesitation, and bans stage-Osaka speech. Without it, the appended tagging prompt led to `[sighs]` on almost every line and to わて/まっせ. Checked over 3 replays: after the closing section, tags appear on 1–2 of 5 replies (pain lines only), with no わて/まっせ.

## 2026-10-09 — Test panel: user lines from `out.user_input`, extra keys as raw JSON; patient on eleven_v3

**What changed**
- The browser and avatar Test panels (`BrowserTest.tsx`) only showed the caller's words when the server sent `user_input` at the top level. A transcription step sends it as `{ out: { user_input } }`, so it never showed. Both places are read now, and a line already shown from the voice server's transcript isn't added twice.
- Any keys an `out` sends besides the spoken text and delivery settings (`frame`, `end_diagnosis`, `score`, `feedback`…) appear as a separate "Agent · data" bubble of raw JSON (`LivePanel.tsx`, `.db-bubble.is-data`). These bubbles are left out of the saved test transcript.
- The 山本健二 flow's TTS is now ElevenLabs `eleven_v3` with Riku (`KJje3wzepLiSIQjVGCB6`). Measured: a 2-sentence line took 4.5–6.5 s to synthesize (Otani: 28 s, not used).

**State now**
Built. Open finding (not fixed): the flow's `reset_frame` never runs. The `conditional` writes `__next_route__` into the shared state, and sibling `response1` takes that route as its own. Even if it ran, `set_expression` switches faces at once, so it would cut the pain face short.

## 2026-10-09 — Japanese patient → 山本健二 with avatar faces; face labels saved

**What changed**
- I rewrote the `vk_fwdjid…` flow. The patient is now 山本健二: 52, heavyset Osaka taxi driver, Osaka dialect. He has "left shoulder pain" that is really exertional angina he plays down; the cardiac red flag is the trap. The rubric's 5 case items and the STT key terms follow the new case. The voice is the ElevenLabs library's Riku (`KJje3wzepLiSIQjVGCB6`, deep middle-aged ja-JP male).
- Avatar: faces `main` / `chest_pain` / `shoulder_pain` (labelled from their clips) are on the flow with no transitions, and video is on (the same participants graph as Sampl_7). The patient LLM returns `frame` with `speak`, the way the roleplays do (Muthu, Tanaka, VPS); `response1` sends it. A new `reset_frame` out node then sends `frame: "main"`, so a pain face lasts one line.
- `/api/faces` ignored the label typed on the Avatars page. The SDK upload takes no label, so the face row had none. It now writes the label onto the row after upload. I labelled the three existing faces by hand.

**State now**
Built. Not tried live: whether the backend plays `reset_frame` after the line's audio rather than over it.

## 2026-10-09 — Japanese virtual-patient flow (account sk1@gmail.com)

**What changed**
A new flow on the account with user key `user_EFge…`: 「模擬患者(日本語)中村恵子・右肩の痛み(大阪弁)」, key `vk_fwdjid…`. It has the same graph as the Virtual Patient Simulator's flows: patient interview → `end_diagnosis` branch → scored feedback → clinical-reasoning debrief. All three prompts are in Japanese: an Osaka-dialect patient (58, frozen shoulder) who withholds information, a feedback prompt that follows the OSCE interview station with a voice-of-the-patient section, and a Socratic reasoning tutor. It has 23 Japanese rubric items in `feedback_questions`. STT is Soniox `stt-rt-v4` (`ja`, strict, medical key terms), and TTS is ElevenLabs Flash v2.5 with the library voice Hiyori (`AP6mVmGgRkbG5mCR7fCS`, native ja-JP). Japanese backchannels (はい。/ええ。…) are in `ignore-words` so they don't interrupt the patient. Inactivity nudges are off. It was created with the SDK (`flows.create`, gpu); the backend wrote the Neon row, and `on-backend` was set by hand.

**Why**
The user wants a Japanese version of the VPS based on the localisation research (D:\vx\research\reports).

**State now**
The flow is created but no call has been run yet. The VPS's own flows still had placeholder feedback and reasoning prompts at the time.

## 2026-10-09 — Jules-style ASCII logo; Word-style caret; branched docs menu

**What changed**
- **`AsciiAssembly`** (`src/components/AsciiAssembly.tsx`), modelled on jules.google's HeroLogo: "VoxioAgents" as ASCII art on a canvas (rasterised from real text: dense cells M W N K X, edges x l c, slivers : ; , . '). An endless random loop: a character pops out every 700 ms and drifts off in colour (leaving "."), and an "@" agent walks the grid to the nearest loose one, carries it back to its exact slot and puts it down. Same timings as Jules. Pauses off screen / in hidden tabs; still for reduced motion. On login/signup it fills the brand panel ("Voice agents that sound human."); on Contact it's a dark hero panel above the heading.
- **`SmoothCaret`** (mounted in `__root`): every text input and textarea on the site gets a drawn caret that glides to each new position (90 ms) like Word's smooth typing; solid while typing, blinking when idle. Number fields, selections and reduced-motion users keep the native caret.
- **`BranchedMenu`** (`src/components/ui/BranchedMenu.tsx`): the docs sidebar is now a tree; branches draw in when a group opens and fold away when it closes; the current page and its branch are lit. API as the user specified (items/defaultOpen/defaultActive/onSelect/colours/sizes/durations). Icons from `@hugeicons/core-free-icons`. No public source matched those props, so it's built here.

**State now**
Checked in Chrome on the dev server: Contact art, caret position after typing and Home, docs menu open/select. Login/signup art not seen (the test browser is signed in, so /login redirects).

## 2026-10-09 — Watermelon/shadcn components; date+time range; soft-delete flows; pagination; agent volume

**What changed**
- **Component base.** shadcn (`components.json`) installs Radix primitives into `src/components/base-ui`; dashboard pieces built from them live in `src/components/dashboard/kit`. Tailwind scans only `bklit`, `base-ui` and `dashboard/kit`. Their colours are `--sh-*` tokens on `:root` (light theme via `:root:has(.db[data-theme=light])`), because the site already owns `--accent`, `--border`… and popovers/dialogs are portalled outside `.db`.
- **Tailwind utilities are now unlayered.** `site.css` has an unlayered `* { margin: 0; padding: 0 }`, and an unlayered rule beats every layered one, so every Tailwind padding/margin was being zeroed. This was the bklit crosshair date chip "stuck to its text" (and the earlier `.bk-tip` workaround). The chip also uses the chart tooltip colours now.
- **Breadcrumbs:** Breadcrumb 1 pill (`kit/Crumbs.tsx`); last two crumbs on a phone.
- **Chart tabs:** Minutes/Sessions and 7 days/1 Month/3 Months use Tabs 25 (`kit/SegmentTabs.tsx`).
- **Custom range with time:** `kit/DateRange.tsx` (Starts / Ends rows, calendar + clock face `kit/ClockPicker.tsx`). A custom `Range` end can be `YYYY-MM-DDTHH:mm`; `rangeSpan`/`inRange`/`byRange` respect the time.
- **Delete a flow, keep its history.** The old delete removed the Prisma flow row, and sessions + webhook logs cascade with it (the SDK's `flows.delete` does the same). Now: key rotated through the SDK (re-keyed in the DB if that fails), `runtime.deleted_at` stamped, numbers detached (`markFlowDeleted`). Deleted flows load into `store.deleted`, leave the flows list, and their sessions show on Home tagged "Flow deleted". Confirm dialog = Dialog 3 with an "I understand" checkbox (`kit/DeleteFlowDialog.tsx`).
- **Pagination:** Pagination 15 (`kit/Pager.tsx`), rows per page 10/25/50; `usePaged` owns `perPage`.
- **Agent volume in browser tests:** Popover 4 (`kit/AgentVolume.tsx`). BrowserTest gives the SDK its own `<audio>` (`env.createAudioElement`) and sets its volume; the avatar video follows. The mic button now reads "Mute mic".

**Why**
User asked for these watermelon components; the date chip had no padding; deleting a flow must keep sessions.

**State now**
Typechecks; checked in Chrome on the dev server: breadcrumbs, chart tabs, date+time card (calendar, clock), delete dialog (opened/cancelled only), pager. Not done live: an actual flow delete (needs the user's OK — it changes their data) and the volume control in a real call. In `vite dev`, Tailwind sometimes misses classes in a newly created file until `bklit.css` is touched; production builds are unaffected.

## 2026-10-09 — Workflow templates rebuilt on the engine; flows list fixes

**What changed**
Templates (`src/lib/workflow/templates.ts`) rebuilt on jl-customs / nsdc-customs and the engine's node code: every template sets `start_node` and `variables`, replies loop back to `ask_for_input`, and "Branch on hang-up" uses a plain `llm` + `response` out step (a plain `llm` says nothing on its own) + a `done?` conditional. Workflows are normalised (`withStart`) at the one place the dashboard writes them to the database; the start step is `start_node` or the step nothing leads to, never key order (jsonb sorts keys). Flows list is newest first; "Create flow" is blocked while a create runs.

**Why**
Old templates: simple/ack/rag never listened again after one reply; hang-up never spoke the LLM's reply. A double-pressed Create made duplicate flows (one account: 21 flows for 7 names). start_node was lost when the store rewrote a workflow.

**State now**
All four templates pass the backend's AgentConfig check and build in WorkflowEngine. Not tried in a live call. Flows made from the old templates keep their old (broken) shape; duplicates are still in the database.

## 2026-10-08 — Fix: test kept only one agent turn

**What was wrong**
The "join one reply's sentences" change decided whether to join inside a React state updater, using a flag it also changed there. React runs updaters twice in development, and no caller lines arrive to split turns. So every agent reply was merged into the first one: 5 exchanges were saved as 1.

**What changed**
- Each agent line now carries a turn number, read outside the updater. A sentence joins the last line only when the turn matches. The turn goes up each time the agent waits for input, and each time you type.
- Saving or opening a session only uses the voice server's transcript when it has at least as many turns as ours.

## 2026-10-08 — Test transcript, session recording, chat sides

**What changed**
- **Removed:** "Uses your microphone. Leaving this window ends the call." and "Talking to it now — end the call below."
- **Agent speech in the test:** one reply can arrive as several `out` packets, one per sentence. These are now joined into one agent turn, until the agent waits for input or you type.
- **Recording and full transcript:**
  - New `sessionRecordOf` in `flows.server.ts` reads the voice server's own record with the user's account key, through `voxioagent/server` `sessions.get`.
  - `saveTestSession` stores its `recordingUrl` and its two-sided transcript when they are ready.
  - The session dialog fetches them on open if missing (`getSessionRecording`), keeps them, and shows "Looking for the recording…" or "No recording yet".
- **Transcript layout:** the agent is on the left and the person on the right. The person is called Caller on phone, Visitor on web and video, and User in chat. The "Caller" fact is shown only for phone sessions.

**State now**
`vite build` and the typecheck pass. Whether a recording shows depends on the voice server storing a `recordingUrl` for web sessions. Not checked in a browser.

## 2026-10-08 — Test console logs removed

The agent's lines show in the voice test now, so the `[voxio-test]` console logs and the SDK's `debug` output are gone.

## 2026-10-08 — Voice test reads the agent's `out` packets

**What changed**
- **Agent text:** the console logs showed the agent's words arrive as `{agent:{session_id, waiting_for_input:false, out:{speak:"…"}}}`, not as streamed `chunk`s. The test now reads `out.speak` (or `text`, `message`, `response`) and adds it to the transcript, with `<|…|>` markers removed.
- **Logs:** `[voxio-test]` logs now print JSON text, so a copied log shows the packet contents.

**Not fixed here**
The voicebot only mirrors agent output; it never sends what the caller said. Caller lines will show once it sends `{"type":"transcript","role":"user","text":…}`, which the test already reads.

## 2026-10-08 — Test dialog: fewer words, console logs

**What changed**
- **Removed:**
  - the "Say hello — what you and the agent say shows up here." line;
  - the "Show code" button (the code view no longer opens);
  - "— used while this is open, never saved".
- **Logging:** the voice test now logs everything to the browser console under `[voxio-test]`:
  - each raw `{agent:…}` packet;
  - each `reply`;
  - state changes, other messages and errors.

  It also turns on the SDK's own `debug` output, so you can see what the voice server actually sends.

**Why**
The transcript stayed empty, and this shows what is (or isn't) arriving.

## 2026-10-08 — Date picker, /filter search, live test transcript (voxioagent 2.0.2)

**What changed**
- **Date picker:** the "Choose dates" panel is replaced by a calendar button (`components/dashboard/DateRange.tsx`). It opens a one-month grid in the dashboard colours: click a start day, then an end day, then Apply. When a custom range is in use, the button shows it.
- **Search:**
  - Home's "All flows" filter is gone. Search takes `/filter <keyword>` (or just the keyword) and matches the flow name, call type, numbers, status and transcript. `getOverview` now sends each transcript as one short string so search can read it.
  - A flow's Sessions table works the same way.
- **Removed:** the "N sessions in this period" and "N of M sessions" counts.
- **Phone example:** the curl on Developers uses `$FROM_NUMBER` and `$TO_NUMBER` instead of numbers that looked real. The docs examples now say `+91XXXXXXXXXX`.
- **Cut-off pages:** the main column is a scrolling flex column, and pages could shrink inside it. That cut Avatars and the loading skeleton off half-way. Pages no longer shrink: `.db-main > * { flex-shrink: 0 }`.
- **Chart hover card:** it relied on Tailwind spacing that wasn't generated. It now has its own classes (`.bk-tip*`), with padding, a minimum width and bigger text.
- **Voice test, voxioagent 2.0.2:**
  - the agent's words now stream into the transcript from the data channel (the `reply` event);
  - a packet that carries what the caller said (`user_input` / `transcript`) adds a user line;
  - every `{agent:…}` packet the server sends now appears in the code view, along with `waiting for input` and `usage`. Streamed chunks are logged once, as the finished reply.

**State now**
`vite build` passes and there are no new type errors. Not checked in a browser: the extension wasn't connected, and the dev server needs a login.

## 2026-10-08 — Tables, date ranges, Avatars tips fix, page clean-up

**What changed**
- **Tables:** every dashboard table now sits in one table card (`components/dashboard/TableCard.tsx`), after internal-shortlisting's tables. It has:
  - a header bar with the title and count, plus search, filters and actions;
  - a tinted column row;
  - a "Showing X–Y of N · Page X of Y" footer with Previous / Next.

  Pages:
  - **Home → Recent sessions:** sessions in the chosen period, with search, an "All flows" filter and channel and status filters, 8 per page, and an "All flows" button.
  - **Flows:** the list is paged, 10 per page.
  - **A flow's Overview → Sessions:** search, channel and status filters, and paging. It still jumps to a session a test just made.
- **Usage chart:**
  - the title and total are bigger;
  - the range is **7 days · 1 Month · 3 Months**, plus **Custom**, which opens a start/end date panel (the floating panel);
  - charts and the Home figures follow the chosen range, through `Range`, `rangeDays`, `inRange` and `byRange` in `ui.tsx`;
  - Home and the flow Overview both use it.
- **Avatars:** the "For the best result" tips used the class `.db-tip`, which is also the chart tooltip's (`position: absolute`), so they floated to the top-right corner and the card looked empty. They're now `.db-advice`.
- **Removed:**
  - Home's "Here's how your voice agents did in the last N days.";
  - the Flows subtitle;
  - the Avatars subtitle;
  - the out-of-date "mock store" note in the New flow dialog;
  - on Developers, the "Or, with no build step…" sentence and the one-line descriptions.
- **Developers:** step 2's choices (Voice button, Headless session, Server, Webhooks, Phone calls) are now the code block's own tabs, a size bigger.

**Why**
Requested.

**State now**
`vite build` and the typecheck pass. Not looked at in a browser.

## 2026-10-08 — Cult UI pieces: code tabs, toasts, dock, floating panel, morphing test dialog, copy rows

**What changed**
Six components after Cult UI, ported to this app (no shadcn tokens) and styled in the dark blue and cyan theme, with light-mode values and reduced-motion handled. `sonner` and `lucide-react` are new dependencies; `motion` was already there.
- **Code block** (`components/CodeBlock.tsx`, `styles/codeblock.css`): tabs with a spring underline; code that slides and unblurs in the direction you switch; a copy button whose icon turns into a check; syntax colours kept. It takes `tabs` or `code`, and can be controlled. The /docs tabs (still synced per group and remembered) and Developers use it.
- **Copy rows** (`components/ui/copy-row.tsx`): the value plus a copy button in its own cell. Developers → SDK step 1 is now npm, pnpm and yarn rows and a script-tag row.
- **Toasts** (`components/ui/halo-toast.tsx`, on Sonner):
  - a frosted card with a slow gradient rim (default teal/blue/violet, success, error), a border trail on hover, letter-by-letter text and a close button;
  - mounted once in the dashboard shell and following its theme;
  - the workflow editor's old `wf-toast` is gone (save, save failed, "fix N errors first" are toasts now), and every save bar announces "Changes saved" / "Couldn't save" as a toast; the bar itself only says Saving… / Unsaved changes.
- **Dock** (`components/dashboard/Dock.tsx`): when the sidebar is collapsed to icons on desktop, the rail behaves like a vertical macOS dock. Items grow toward the mouse and neighbours ease aside. The flow's own menu does the same when it's folded to icons.
- **Floating panel** (`components/ui/floating-panel.tsx`): the workflow canvas's Templates button morphs into an anchored panel; Esc or a click outside closes it.
- **Morphing test dialog:** `Dialog` takes an optional `layoutId`. On the flow Test tab, each tile's button grows into its test dialog and shrinks back on close, with a hidden copy holding the tile's size.

**Why**
Requested: use these components across the dashboard and docs.

**State now**
`vite build` and the typecheck pass. Nothing has been looked at in a browser, so the motion details (dock sizes, morph timing, toast placement) still need a visual check. The workflow issues list keeps its old popover, because it opens itself on save errors.

## 2026-10-08 — Type during a test call

**What changed**
- The dashboard Test tab's live panel has a "Type instead of speaking…" box during a browser or avatar test. It calls `sendText()` from `voxioagent` 2.0.1, which is now installed: `{ agent: { user_input } }` goes on the call's data channel, the voice server sends it to the agent under the same session, and the reply is spoken like any other turn.
- The voice server doesn't echo typed lines back, so the panel adds them itself; they also go into the saved test transcript.
- The wire log ("Show code") shows each typed message, and errors now include the server's `detail`.
- If the server refuses a message (code `rejected` with no HTTP status), the panel says "That message wasn't sent: <reason>. The call is still on." instead of the connection-error text.

**Why**
The backend and SDK now support typed input on a voice session.

**State now**
`vite build` and the typecheck pass. Not tried in a live call. The agent's replies still only arrive as audio, so the panel shows typed lines but not the agent's answers as text. The website demos (`VoiceRoom`) and `/docs` don't have typed input yet.

## 2026-10-08 — Removed "Upgrading from 1.x" from the docs

**What changed**
The "Upgrading from 1.x" page and its "Reference" sidebar group are gone from /docs, and so is the Introduction's table row for the 1.x API (`initVoxioAgent` / `initVoxioChatbot`). /docs now has 18 pages, and `/docs/upgrading` returns the docs' "Page not found".

**Why**
Requested.

**State now**
`vite build` and the typecheck pass. The 1.x API still works in the package; it just isn't documented.

## 2026-10-08 — Themed code blocks; Developers page as steps

**What changed**
New shared `src/components/CodeBlock.tsx` (styles in `src/styles/codeblock.css`) renders code in Voxio's own look: the site's translucent dark panel, a tab bar with a teal underline, line numbers, and an icon copy button. Syntax colours come from the brand palette: violet keywords, teal strings, blue functions. They're CSS variables, and the dashboard's light theme gets a deeper set. Highlighting uses `prism-react-renderer` (newly installed) with a small added shell grammar. The /docs code blocks and tabs now use it.

The Developers page is trimmed and reordered:
- The page subtitle, the account key help text and the Documentation card are gone, and so is the SDK card's tagline.
- The SDK card is now **1 Install** (npm or script tag, as editor tabs), then **2 Choose what to build**: Voice button, Headless session, Server, Webhooks or Phone calls.
- Each option shows one line of what it does, highlighted code, and a **Read the full guide** button.

**Why**
Requested: less copy, a clear order, and code that reads like an editor.

**State now**
`vite build` and the typecheck pass. Not looked at in a browser.

## 2026-10-08 — Docs rewritten to the house style, plus llms.txt and .md pages

**What changed**
Every /docs page was rewritten to a house style drawn from the Google developer style guide and from how ElevenLabs, Deepgram, Sarvam, Vapi and Stripe write their docs:
- Task headings start with a verb ("Start a session", not "Starting a session"); concept headings are nouns.
- Every code block has a sentence before it, ending in a colon, saying what it does.
- Placeholders are explained after the code with "Replace `X` with …".
- Examples show what you should see: `// → …` comments or a sentence.
- Pages where you build something open with "Before you begin", and every page ends with "Next steps".
- UI names are bold.
- The quickstart is now numbered steps (create a flow → copy its key → add the button → talk to it), checked against the real dashboard labels.

The style rules are at the top of `src/components/docs/parts.tsx`.

New building blocks:
- `Tabs`: tabbed code for HTML / JavaScript / React, npm / pnpm / yarn, and macOS / Windows. The tab you pick is remembered across pages.
- `Replace`, `BeforeYouBegin` and `NextSteps`.
- The "On this page" outline is now built from each page's H2s, so it can't go stale.

For AI tools:
- Each page has **Copy page**, **View as Markdown** and **llms.txt** under its lede.
- New routes: `/docs/llms.txt` (an index in the llmstxt.org format), `/docs/llms-full.txt` (every page in one file) and `/docs/<page>.md`.
- Pages declare their Markdown with `rel="alternate"`.
- All of these are generated from the same page bodies by `src/lib/docs/markdown.ts`.

**Why**
To match how established developer docs are written and to give AI tools a clean way in.

**State now**
`vite build` and the typecheck pass. The llms files were generated in-process and read through: 19 pages, 3 KB index, 53 KB full. The pages haven't been looked at in a browser.

## 2026-10-08 — Public developer docs at /docs

**What changed**
New public documentation at `/docs` for `voxioagent` 2.0.0, with 18 pages in five groups:
- **Get started:** Introduction, Quickstart, Keys and authentication, Servers and environments.
- **Add to your site:** Script tag, Voice button, Talking avatar, Chat, React, Customising widgets.
- **Build your own:** Headless sessions, Web actions, Errors.
- **Server:** Server SDK, Flows, Sessions and usage, Webhooks, Phone calls.
- **Reference:** Upgrading from 1.x.

The docs have their own shell (`src/routes/docs.tsx`): a header, a searchable sidebar that becomes a menu on phones, an "On this page" outline that follows the scroll, and previous/next links. All content is in `src/lib/docs/pages.tsx` and the building blocks are in `src/components/docs/parts.tsx`; styles are in `src/styles/docs.css`. `/docs` shows the site navbar (without the aurora backdrop); the docs bar sticks just under it, and the sidebar and outline sit below both. The navbar offset is computed from the site's `--header-y` and `--nav-h` and hasn't been checked in a browser at every breakpoint. The site navbar has a Docs item (book icon) after About Us, on the main site and on the product sites. The Developers page's SDK card used to describe a `@voxio/sdk` that doesn't exist. It now shows real `voxioagent` snippets with a "Read the full guide" link per tab, plus an "Open the docs" card. The mock-key note is gone. The site footer links to Docs.

**Why**
Users need documentation for the SDK, reachable from the dashboard.

**State now**
`vite build` passes. Not checked in a browser. Signup and login stay on our database. The backend's data service reads the same Neon `users` table, so an account made at /signup has a key the backend accepts without a separate registration step. Phone calls are documented as raw REST because the SDK has no calls API.

## 2026-10-08 — New and duplicated flows are created on the backend through the SDK

**What changed**
`createFlow` and `duplicateFlow` now create the flow on the backend first, with `voxioagent/server` `flows.create` signed with the creator's own account key (`User.apiKey`), on the SDK's `gpu` environment (`gpu.data.voxio.in`). The flow is then saved in our tables under the key the backend returns, with `on-backend: true` in its runtime JSON, and `onVoiceServers` treats that flag as testable. New code is in `src/server/dashboard/flows.server.ts`. If the backend refuses, nothing is saved and the user sees why. The workflow editor no longer offers the "Look up knowledge" step (`hidden: true` in the registry; existing steps still open), and the workflow page no longer loads the account's knowledge bases.

**Why**
Flows made in the dashboard existed only in our tables, so the voice servers didn't know their keys and they could never be tested.

**State now**
The 5 flows previously made in the dashboard were deleted from Neon, with their sessions, deliveries and own agents; the one attached number was detached. They were Clinic front desk and Sandbox (sample@voxio.in), Testr, and Roche ×2. 663 imported flows remain.

`vite build` passes. Not tried against the backend yet. It only works for accounts whose `User.apiKey` is also a key the backend knows (the imported accounts). A brand-new signup's key is minted by us, so the backend will refuse it. Edits made afterwards are still saved only in our tables; tests send them with the call, as for imported flows.

## 2026-10-08 — Test tab copy trimmed, Knowledge hidden

**What changed**
On the flow Test tab, the subtitle "Try your agent the way your callers will…" and the "This flow came from the old system…" notice are gone. Knowledge is hidden from the left rail and from the flow's Build menu (commented out like Apps). The pages still exist at their URLs, and the workflow editor's knowledge picker is unchanged.

**Why**
Requested.

**State now**
`vite build` passes. Flows created or duplicated in the dashboard still can't be tested: they exist only in our tables, so `getTestSetup` marks them not testable, and the voice server wouldn't recognise their key anyway.

## 2026-10-08 — Dashboard browser test sends the tester's own keys

**What changed**
The flow Test tab's browser and avatar test is back on. It uses `voxioagent/react` instead of the stub. Every setup request it makes carries the flow's key as `flow_api_key` (sent by the SDK) and the logged-in user's own account key (`User.apiKey`) as `user_api_key`. `getTestSetup` returns that key as `userKey`, and returns `avatarUrl`, so tests with a face run on `gpu.voice.voxio.in`. `AVATAR_VOICEBOT` now lives in `server/voice/servers.ts`. voxioagent 2.0.0 has no transcript event, so the live panel only shows transcript lines if the voice server sends `{ type: 'transcript' }` messages.

**Why**
A test should run as the person testing, with their flow and their account.

**State now**
`vite build` passes. Not tried in a live test yet. The phone test is still stubbed (`@voxio/server`; 2.0.0 has no `calls`). The tester's account key is visible in their own browser, which is the same key the Developers page already shows them.

## 2026-10-08 — 3D avatar runs on the account key, through a server proxy

**What changed**
The /avatar face demos now authenticate with the account (admin) key `VOXIO_USER_API_KEY` instead of `VX_FLOW_API_KEY`. The key stays on the server: `startRoomSession` gives the browser the placeholder `proxied` and `proxy: true`, and `VoiceRoom` passes the SDK an `env.fetch` that sends its two setup requests (`/rtc/ice-servers`, `/rtc/offer/audio`) to the new `/api/rtc-proxy`. The proxy removes the placeholder and forwards to `gpu.voice.voxio.in` with `flow_api_key` = `VX_FLOW_API_KEY` plus `user_api_key` = `VOXIO_USER_API_KEY`, which is what the site sent before the SDK switch. Sending the account key as `flow_api_key` gets a 401 ("No flow found for this flow_api_key"); the account key is not a flow key. It only serves a room session this server started for a face demo, less than 10 minutes old and not ended, and it overwrites `session_id` with that session's id. Audio and video still go directly between the browser and the voice server. Demos without a face and /webnav still use `VX_FLOW_API_KEY` directly.

**Why**
Avatar sessions got 401 with the RTC flow key. All flows and faces are registered under the account key, which must not reach visitors (a `VITE_` variable would put it in the page bundle).

**State now**
`vite build` passes, and the admin key is not in the client bundle. Not tried in a live call yet. `customs` and `participants` still come from the browser, so someone holding a live session id could change them for that one session.

## 2026-10-08 — Browser demos now connect through the Voxio SDK

**What changed**
`VoiceRoom.tsx` (/avatar and the browser demos) and `WebActionRoom.tsx` (/webnav) no longer open WebRTC by hand. Both use `createSession` from the published SDK (`voxioagent@2.0.0`, imported as `voxioagent/client`), which handles ICE servers, the offer, retries, mute, audio levels, the avatar video track and the data channel (`hangup`, `web_action`, `web_action_ack`). /webnav keeps its own page driver and timing: the SDK's built-in action runner is off, and actions are acked through the SDK. Our `customs`, `participants` and `session_id` pass through unchanged. Demos with a face always use `gpu.voice.voxio.in` (`room.ts`). `startRoomSession` no longer sends the account `user_api_key` to the browser. The dashboard chat test now imports `voxioagent/widget`. The browser and phone tests stay on the `voxio-sdk-off.ts` stub (tsconfig paths for `@voxio/react` and `@voxio/server`): they were written against an older SDK API (`useVoxioSession().transcript`, `Voxio.calls`) that 2.0.0 doesn't have.

**Why**
Use the SDK instead of the raw endpoints.

**State now**
`vite build` passes; /avatar, /webnav and / load. Not tried in a live call yet. Phone calls, flow editing and webhooks still use the raw endpoints.

## 2026-10-08 — RTC key headers, R2 session recordings

**What changed**
RTC calls send `flow_api_key` (was `api_key`); `/rtc/offer/audio` also sends `user_api_key` (`room.ts` hands `VOXIO_USER_API_KEY` to the browser). New `src/server/r2.server.ts` signs hour-long links to recordings in the private R2 bucket (or uses `R2_PUBLIC_BASE_URL` if set); `getSessionRecording` returns signed links, plus `extra.cameraRecordingUrl`, and the replay dialog shows avatar sessions as face + camera video.

**Why**
Voicebot renamed the RTC header (old one gets 422) and now uploads `session.mp4`/`camera.mp4` to R2.

**State now**
Signed links verified against the two test recordings (206 from R2). Replay dialog not tried in a browser. The user key is visible to /avatar visitors. The /avatar demo flow (`VX_FLOW_API_KEY`) is now listed on the dashboard for live accounts; its rows' recordings are signed and avatar ones (`extra.avatar`) play as face + camera video.

## 2026-10-07 — ICE api_key header, new avatar face

**What changed**
`/rtc/ice-servers` fetches in `VoiceRoom.tsx` and `WebActionRoom.tsx` now send the `api_key` header (the flow key already sent on `/rtc/offer/audio`). The /avatar face (`JEREMY_FACES`, shared by Jeremy and Marcia) is now `e3ec3023-7b7c-4559-8c21-ff4db0264bab`.

**Why**
The voice backend now requires `api_key` on the RTC connection; new face render requested.

**State now**
Typechecks for the touched files. Not tried in a live call.

## 2026-10-01 — Marcia Campbell avatar demo

**What changed**
New /avatar demo `mc` (Marcia Campbell, oncology first visit). The workflow is the one supplied as-is (Groq openai/gpt-oss-120b, patient persona + feedback grader); prompts live in `src/server/voice/prompts/roleplays/marcia/`, graph in `roleplays/marciaCustoms.ts`. Voice, ears, inactivity, pre-fire, wav2lip lip-sync and face are copied from Jeremy.

**Why**
Requested a second 3D-avatar scenario on Jeremy's setup.

**State now**
Builds. Not tried in a live call. The end-of-call `feedback`/`score` are not shown on the page (same gap as Jeremy's debrief), and there is no scene panel for this demo.

## 2026-10-01 — New face for Jeremy

**What changed**
Jeremy Lim's avatar on /avatar now uses face `41f2c30a-9e92-4026-a3aa-7954ba10517f` in place of `7f1c5a24-…`, and lip-syncs with `wav2lip` instead of `musetalk` (`src/server/voice/roleplays/jeremyCustoms.ts`).

**Why**
Requested swap to a new face render.

**State now**
Code updated; not yet tested in a live call.

---

## 2026-09-29 — Lab Equipment Support agent, on /calling and in the browser demos

**What changed**
- New agent "Rachel, analyser service desk" (first named Asha). It works in Hindi and English, like the NSDC desk.
- It covers lab testing machines that are not working and questions about increasing capacity.
- It walks the caller through safe first checks: power, the restart order, and QC after a lot
  change.
- Error codes, prices, upgrades, engineer visits and AMC go to a ticket. It never gives a price,
  a number or a date.
- Smoke, a burning smell or a leak makes it tell the caller to switch the machine off, then hand
  over to a person.
- On /calling it is the "Lab Equipment Support" desk. On /avatar it is a demo of the same name.
- The general helpline rules NSDC was built on are now their own file,
  `prompts/calling/support-engine.md`. NSDC and Lab both load their own product layer on top.

**Why**
Requested: an agent for a lab's testing machine that is broken or needs more capacity, speaking
Hindi and English like NSDC.

**State now**
- NSDC's generated call setup is byte-identical before and after the split, checked with
  `dump-customs.mjs nsdc` and `cmp`.
- The company is Roche Diagnostics by default.
- The greeting is in English. From the caller's first reply the support engine's language rules
  choose Hindi, English or Hinglish.
- The voice is Sarvam `simran`, the same as NSDC. ElevenLabs was tried and reverted.
- `dump-customs.mjs lab` gives the English greeting with Roche, Soniox `hi`/`en`, and Sarvam
  `simran`.
- `buildRoomCustoms('lab')` gives the same graph with the room webhook.
- `tsc --noEmit` was exit 0 when the desk was added. After the SDK removal it fails in
  `dashboard/test/*` and `server/dashboard/*`, which this change does not touch.
- No live call or browser session has been run.
- The /calling desk only appears when `VOXIO_FLOW_API_KEY_LAB` is set, or when the shared
  `VOXIO_FLOW_API_KEY` fallback is set. It is added to `.env.example`.

---

## 2026-09-29 — Voxio SDK unplugged so the site deploys

**What changed**
- `@voxio/client`, `/react`, `/server` and `/widget` are removed from `package.json`. They were
  `file:../../voice-bot-sdk/...` links, which don't exist on the server, so the voxio.in build failed.
- `tsconfig.json` "paths" now points all four names at `src/lib/voxio-sdk-off.ts`, a stand-in
  that throws "Testing is turned off" when used. No other imports changed.

**State now**
The whole site builds without the SDK. On the dashboard Test tab, browser, chat and phone tests
fail with that message; every other page works. To restore the SDK, drop the four "paths"
entries and add the packages back once they're published.

## 2026-09-29 — Demo login removed

**What changed**
- The "Explore the demo" button on /login and the `enterDemo` server function are gone.
- The demo account's database row became an ordinary user, so its 2 flows, 3 numbers and the
  rest stayed where they were. It is now name "Sample", username `sample`, email
  `sample@voxio.in`, with a new password. Its old logged-in sessions were ended.
- The account is no longer seeded on first load. `DEMO_EMAIL` and the reserved-email check on
  sign-up were removed.
- The sample-data helpers (`demoStore`, `mockSessions`, …) are still in `store.server.ts` but
  nothing calls them. `demoStore` is exported only so the typecheck passes.

**State now**
Log in as `sample` to see the old demo data.

## 2026-09-28 — Credits removed from the sidebar

**What changed**
- The hard-coded "Credits 1,250" row is gone from the dashboard's left rail (`dashboard.tsx`),
  along with its `.db-credits` styles.

**Why**
There is no billing yet, so the number meant nothing.

**State now**
No credits anywhere in the dashboard. Add the row back once there's a real balance to show.

## 2026-09-27 — Voice tests: typing box removed

**What changed**
- The "Type instead of speaking" box is gone from the browser voice test.
  - The SDK sent `{ type: "user_text", text }` over the data channel, but the voice server's
    `handle_datachannel_message` only handles `web_action_ack` and silently drops everything else.
  - The box cleared as if it worked and nothing happened.
- The chat test keeps its own input, which works.
- Put `onSend` back on the voice `LivePanel` once the backend handles `user_text`.

**State now**
- `tsc` and `vite build` pass.

---

## 2026-09-27 — Fix: tests of imported flows failed on a missing `webhook-url`

**What changed**
- With the saved setup now arriving (`received 4 key(s)`), the voice server got through STT and
  TTS, then failed in `AgentConfig`: "missing the required root 'webhook-url' key".
  - `agent_id` in customs replaces the whole agent, and we sent only `workflow`.
- Tests now send `agent_id: { workflow, 'webhook-url': <the flow's URL, or ''> }`. The engine only
  checks the key is present; empty means no webhook is sent. No setup check was added for it.

**State now**
- `tsc` and `vite build` pass. The next test should get past `AgentConfig`.

---

## 2026-09-27 — Imported flows test what's saved; faster saves; orb while saving

**What changed**
- **Tests of imported flows send the saved setup as customs.**
  - The voice server reads its own Mongo copy, which dashboard saves don't reach. Its log showed
    `Applying customs overrides — received 0 key(s)`, then the missing-STT crash.
  - For imported flows, every voice and phone test now sends the saved `stt_id`, `tts_id`, the
    workflow as `agent_id.workflow` (without the editor's `ui` positions) and every behaviour knob
    the flow has.
  - "Try different settings" is layered on top while open.
  - Chat can't carry customs (the SDK's chat sends only the session and key), so it still runs
    the voice servers' copy; the page says so.
- **Saves:** `mutate()` now keeps the account it just wrote in the cache instead of discarding it,
  so the reload after a save no longer reads the whole account from Neon again (about 0.7–0.9 s
  each for a 45-flow account). A save is now one full read plus the write, down from about three
  reads plus the write.
- **Orb:** "Saving…" shows the thinking orb in the save bar, the workflow editor and Settings.

**State now**
- `tsc` and `vite build` pass.
- Not tested against the voice server; the next test should log the keys arriving.

---

## 2026-09-27 — Fix: couldn't save a first listening or speaking setup

**What changed**
- `ProviderEditor` showed the first provider (Deepgram, or Sarvam for speaking) as already chosen
  when the flow had none.
  - Clicking that tile did nothing, because it looked selected, so the draft never changed and
    Save stayed disabled.
  - This hit every flow with no STT or TTS, which is where the Test tab's "Set up listening" and
    "Choose a voice" buttons lead.
- An empty setup now shows no tile selected, a "Not set up yet — pick a provider" note, and no
  fields. Any tile click chooses that provider and enables Save.

**State now**
- `tsc` and `vite build` pass.
- Checked in the browser on an imported flow with no STT or TTS: both sections show the note and
  Save is disabled; picking a provider selects it and enables Save; Discard restores.
- The save itself wasn't run, to leave that account's flow unchanged.

---

## 2026-09-27 — Code view: responses timed from their own request; test uses the full dialog

**What changed**
- **Timing:** each logged response carries a `ref` to the request that produced it (`WireLog`
  now returns the entry id).
  - A received row is timed from that request, not from whatever was sent last, which was off
    whenever entries interleaved.
  - Events that answer no request (state, transcript, messages) still use the last sent entry.
  - The response JSON shows `firstByteMs`; the row time covers the whole body, so a streamed chat
    reply counts to its last token.
  - The tooltip names the request it's measured from.
- **Width:** in the big dialog the test column no longer stops at 760px. It fills the dialog, or
  an even half beside the code panel, and the conversation stretches to the bottom.

**State now**
- `tsc` and `vite build` pass. Not re-checked in the browser.

---

## 2026-09-27 — Code view: no mass unfold, time only on received rows

**What changed**
- Opening the code view mid-test no longer unfolds every earlier entry. What was logged before
  the panel opened counts as seen; only entries arriving while it's open peek for 5 seconds.
- Sent rows show no time. A received row shows how long after the last request it arrived
  (`+240ms`), measured against the full log, so it still works under the Received filter. The
  tooltip keeps the time since the test started.

**State now**
- `tsc` and `vite build` pass. Not re-checked in the browser.

---

## 2026-09-27 — Test dialog grows on start; clearer code view

**What changed**
- **Dialog size:** the test dialog opens small (620px) with its button centred, then grows
  (animated) to the large size once the test starts or the code view is opened, and stays large
  after.
  - Height animates through `interpolate-size`; browsers without it snap.
- **Code view discoverability:**
  - A hint line says "Click any row to see its JSON."
  - Each new entry opens for 5 seconds (animated), then folds; clicking a row keeps it open.
  - Rows have a caret. Each batch has its own timer, so later entries don't cancel earlier folds.
- **Code view times:** each row shows the gap since the entry before (`+120ms`, `+1.4s`), not a
  running total. The total since the test started is in the tooltip.
- Animations are off under `prefers-reduced-motion`.

**State now**
- `tsc` and `vite build` pass. The dialog opening, the code toggle and the hint were confirmed in
  the browser.
- The size animation wasn't seen: the browser window was minimised during the check.

---

## 2026-09-27 — Test tab: three tiles, test dialog, code view

**What changed**
- **Tiles:** the Test tab is three centred tiles (Talk in the browser, Chat with it, Call my
  phone), each with one button.
  - A tile that can't be used says why under its button: not on the voice servers, build the
    workflow first, coming soon, or attach a number first.
- **Dialog:** the button opens a large dialog (`Dialog` gained `big` and `actions`) where the test
  runs.
  - Browser: the avatar and camera options.
  - Browser and phone: "Try different settings", plus the missing-setup list with its fix buttons
    when listening or speaking isn't set.
  - All three: the live panel and the result.
  - Closing the dialog ends the test; a live phone call is hung up.
- **Show code:** a toggle in the dialog header adds a "Sent and received" panel (`WirePanel.tsx`,
  `wire.ts`).
  - It logs every HTTP request and response the SDK makes, through a logging `fetch` passed to
    `@voxio/client` and `ChatbotLogic`.
  - It also logs every session event (state, final transcripts, web actions and acks, raw
    messages, errors, ended) and the phone test's place, status and hang-up calls.
  - API keys and tokens are masked; SDP and long strings are shortened. Entries expand to JSON
    and can be filtered (All / Sent / Received), copied or cleared.
- **No beam:** the agent's live bubble no longer has the border beam.

**State now**
- `tsc` and `vite build` pass.
- Checked in the browser on an imported flow: the tiles render centred, the browser dialog opens
  at 1,320px, and Show code opens the log panel.
- No call or chat was started, so the log hasn't been seen with real traffic.

---

## 2026-09-27 — Test tab: setup check, chat test, API key only

**What changed**
- **Setup check:** a flow with no listening (STT), no speaking (TTS) or an empty workflow shows
  "Finish setting it up first", with a button for each gap (Voice tab or Workflow). Voice tests
  (browser and phone) are blocked until it's done.
  - Before this, the voice server crashed building the call (`NotImplementedError: ... 'None'`,
    HTTP 500), and the page said "The connection dropped".
  - A voice picked under "Try different settings" fills the gap for that test.
  - Any remaining 500 now reads "The voice server couldn't start this flow. Check that its voice
    and workflow are set up".
- **Chat test:** a new "Chat with it" card (`test/ChatTest.tsx`) uses the SDK's chat
  (`ChatbotLogic` from `@voxio/widget`, now linked from the local SDK), authenticated with the
  flow's API key.
  - It needs only a workflow.
  - Replies stream into the same live panel. Ending the chat deletes the server session and
    records a `chat` session.
  - The chat server comes from `VX_CHAT` (default `chat.voxio.in`).
  - Chat is its own channel in the Sessions table, the Overview bar and Home.
- **API key only:** browser and chat tests always authenticate with the flow's own API key. The
  token path (`startTest`, `mintToken`) is gone; phone tests still go through `@voxio/server`.
- **Custom settings:** "Try different settings" customs are sent only while that section is open.

**State now**
- `tsc` and `vite build` pass. The SDK code loads only in the lazy test chunks.
- Looked at in the browser on imported flows: a complete flow shows all three cards; `temp1` (no
  STT or TTS) lists both gaps, disables Start talking and keeps chat.
- No voice or chat conversation was actually started.

---

## 2026-09-27 — Log in with email or username

**What changed**
- The login field is now "Email or username". Input with an `@` is looked up by email; anything
  else by username.
- Username matching is exact first. It ignores case only when exactly one account matches,
  because the old backend has `admin` (a reseller) and `Admin` (an admin) as two users.

**Why**
Accounts imported from Mongo logged in by username, and some only have placeholder emails, so
they couldn't log in.

**State now**
- `tsc` and `vite build` pass. Username lookups were checked against the data.

---

## 2026-09-27 — Imported sessions and flows work in the dashboard

**What changed**
- **Session types:** `channelOf()` in `lib/dashboard/client.ts` maps any stored session type to
  phone, browser or avatar. The backend's `voice` (and `web`) count as browser.
  - Used in the Sessions table, the Overview channel bar and Home's recent sessions.
  - A web call with a recording but no web-action steps (every imported one) now plays its
    recording in the replay dialog.
- **Test tab:** an account's own flow imported from Mongo (its Neon id is the Mongo `_id`) counts
  as on the voice servers, so it can be tested.
  - `onVoiceServers()` in `api.ts` replaces the live-only check in every test server function.
  - The page notes that tests run the voice servers' copy, since dashboard edits don't reach it
    yet.
- **Duplicates:** a live env key that is also one of the account's own flows is now listed once on
  Flows and Home.

**State now**
- `tsc` and `vite build` pass.
- Checked in the data: the owner's account has 6 flows, 5 of them imported. Sessions: voice 780,
  phone 634, browser 45, avatar 27.
- Not clicked through in the browser as the owner (their password isn't known here).

---

## 2026-09-27 — Old MongoDB copied into Neon

**What changed**
- `scripts/migrate-mongo.mjs` copies the backend's MongoDB (`voxioagents_db`) into the matching
  Neon tables.
  - Dry run by default; writes only with `--apply`. Mongo is only read.
  - Each Neon row takes its Mongo `_id` as its id, and inserts skip rows already present, so
    re-running adds only new records.
- Applied: 23 users, 662 agents, 570 stt, 571 tts, 660 flows, 1,282 sessions, 27 faces, 2 numbers.
- Decisions:
  - The owner's Mongo account was merged into their Neon account; the Neon login and key stay.
  - 12 users had no API key and got new ones.
  - 4 users got `@import.voxio.local` placeholder emails.
  - Unowned flows, voice configs and faces went to the admin with the most flows.
  - One session with no flow was skipped.
- Passwords: 7 were plain text in Mongo and were scrypt-hashed. 17 were bcrypt and kept as they
  are. Login now checks bcrypt (`bcryptjs`) and upgrades the hash to scrypt on the next
  successful login.

**Why**
So every account and flow from the old system exists in the dashboard's database.

**State now**
- This is a one-time copy. The voice backend still reads and writes Mongo, so new data there
  won't appear in Neon until the script is re-run.
- Edits made in the dashboard to imported flows don't reach the voice servers.
- Imported flows show as dashboard flows, so the Test tab still says they aren't on the voice
  servers.
- Mongo stores browser sessions as type `voice`; the dashboard only knows `browser`, `phone` and
  `avatar`.
- Two faces already existed in Neon under the demo account with the same uuids, so they stay
  there.
- Migration `20260926120000_voxio_mongo_tables` is in the database but not recorded; run
  `npx prisma migrate resolve --applied 20260926120000_voxio_mongo_tables`.

---

## 2026-09-27 — Test tab for flows, built on the Voxio SDK

**What changed**
- New **Test** tab on every flow, right after Overview (`dashboard.flows.$flowId.test.tsx`).
  There are also Test buttons on the Overview, on each row of the Flows list, and in the workflow
  editor. The editor button says "Save and test" when there are unsaved changes and saves first.
- **Browser test:** runs through `@voxio/react`'s `useVoxioSession`, in a lazily loaded chunk
  (`components/dashboard/test/BrowserTest.tsx`, the only importer of the browser SDK).
  - Options: "Show the avatar" (when the flow has faces) and "Let it see my camera" (when vision
    is on).
  - The live panel shows the orb, the mic glow, the transcript both ways, typing instead of
    speaking, Mute and End.
  - Web actions are listed under "What it would do on your website" and acked, never run on the
    dashboard.
  - The call ends on unmount and on `pagehide`.
- **Phone test** (`PhoneTest.tsx`): "Call me" from one of the flow's numbers.
  - One idempotency key per attempt, so a double click never rings twice.
  - Polls every 2 s (Ringing → In call → Ended), with Hang up. The transcript shows afterwards.
- **Advanced:** another saved voice (`tts_id` / `stt_id`), background noise sensitivity
  (`vad-threshold`) and the avatar model (`lipsync-model`, matched to the face's detector) for one
  test only. These are sent as customs and never saved to the flow.
- **After a test:** duration, number of turns, "View in sessions" (`?session=` highlights it on the
  Overview), and Copy transcript. The Sessions table shows a small "Test" chip.
- **Server:** `server/dashboard/test.server.ts` is the only place `@voxio/server` is used. `api.ts`
  gains `getTestSetup`, `startTest`, `startTestCall`, `testCallStatus`, `cancelTestCall` and
  `saveTestSession`, each with ownership and live-flow checks.
- **SDK link:** `@voxio/client`, `@voxio/react` and `@voxio/server` are linked from the local
  checkout with `file:../../voice-bot-sdk/packages/*`. `vite.config.ts` dedupes React, because the
  SDK checkout has its own copy.

**Why**
Owners had no way to try a flow before putting it in front of callers. Building this on the SDK is
also how the SDK gets tested. Plan: `docs/FLOW_TEST_PLAN.md`.

**State now**
- `tsc` and `vite build` pass.
- Checked in the browser with the demo account, in light and dark mode:
  - the tab, the list and editor buttons, and the Advanced section all render;
  - a dashboard-only flow shows "isn't on the voice servers yet" with everything disabled.
- **Not yet tried against a real voice server.** No live flow is visible locally:
  `DASHBOARD_LIVE_EMAILS` and `VX_DATABASE` aren't set in `.env`.
- **Mode today:** the browser test uses the owner's flow key, and phone testing says "coming
  soon". Setting `VOXIO_API_URL` and `VOXIO_SECRET_KEY` switches on tokens and phone tests once the
  backend has `/v1/tokens`, `/v1/calls` and `/v1/sessions`.
- **Live-flow test sessions aren't written to our database**, because overlays aren't persisted
  (see `docs/DASHBOARD.md`, known problem 1). The voice server records them itself, and the Test
  chip for those comes from a per-browser list.
- **SDK gaps:**
  - `calls.cancel` is documented for calls that haven't started yet, so Hang up mid-call may not
    work.
  - A token fetch that fails surfaces as a generic `network` error.
- After an SDK change, rebuild the SDK (`pnpm build`) before testing here.

---

## 2026-09-26 — Fix: production build failed on the auth module

**What changed**
- `npm run build` / `start.ps1` failed:
  `[import-protection] Import denied in client environment … @tanstack/react-start/server`.
  - `src/server/auth.ts` exported the plain function `currentUser()` next to its server
    functions.
  - The Settings page imports `auth.ts`, so `currentUser()` and its cookie import were kept in
    the client bundle. Server functions are split into RPCs; plain exports aren't.
- Everything server-only (scrypt, sessions, cookies, `currentUser`) moved to
  `src/server/session.server.ts`. `auth.ts` now contains only server functions and uses
  it inside their handlers. `server/dashboard/api.ts` imports `currentUser` from the new
  module.

**Why**
The user's build broke. Dev mode doesn't enforce import protection, so typecheck and dev testing
didn't catch it.

**State now**
- `vite build` succeeds, client and server.
- The auth smoke test over HTTP passes again: sign-up, weak and duplicate refused, who-am-I,
  dashboard 200, log out, wrong password refused, right password accepted.
- The test user was deleted; 0 users.
- Rule going forward: run the production build after adding server-side code.

---

## 2026-09-26 — Log in / sign up on Neon, dashboard behind a session, duplicate flow

**What changed**
- **Database:** the site already used **Neon** Postgres via Prisma (pooled `DATABASE_URL`, direct
  `DIRECT_URL`). Added two models in `prisma/schema.prisma`:
  - `User`: email unique, name, scrypt `passwordHash`.
  - `AuthSession`: SHA-256 of the cookie token, user, expiry, IP and user agent. Cascades on
    user delete.
  - Migration `20260926031058_dashboard_auth` was generated with `prisma migrate diff` against
    the live database. It's additive only (two CREATE TABLEs, indexes, one foreign key). It was
    applied with `prisma migrate deploy`, which never resets, and not `migrate dev`.
- **`src/server/auth.ts`:** `signUp`, `logIn`, `logOut`, `getMe`, `updateProfile`, and the
  server-side `currentUser()`.
  - scrypt (N=16384) with a per-user salt and a constant-time compare. A decoy hash keeps an
    unknown email as slow as a wrong password.
  - 30-day sessions in an httpOnly, SameSite=Lax cookie (Secure in production). Only the token
    hash is stored.
  - Error messages never say which emails exist.
  - Rules: at least 8 characters, with a letter and a number.
- **Protection:**
  - `/dashboard` redirects to `/login?next=…` without a session (`beforeLoad`).
  - **Every** dashboard server function in `server/dashboard/api.ts` now refuses without a
    session (14 guards, checked).
  - `next` only accepts same-site paths.
- **Pages:** `/login` and `/signup` (`components/auth/AuthPage.tsx`, `styles/auth.css`).
  - Split layout: brand panel with the VA mark and three points, plus the form. Show/hide on
    passwords, live password rules on sign-up.
  - Already signed in → straight to the dashboard. The site chrome is hidden on these pages.
- **Sidebar:** the signed-in person (initial, name, email) with a log-out button. **Settings**
  shows the real account: name editable (saved to Neon), email read-only, Log out.
- **Duplicate flow:** a copy icon in the Flows table and a Duplicate button on the flow page.
  - Copies the workflow, voice, behaviour, knowledge and avatar settings into "*Name* (copy)"
    with a new key.
  - Sessions, numbers and deliveries aren't copied.
  - Server fn: `duplicateFlow`.

**Why**
The user asked for login and sign-up connected to the database (and asked which database —
Neon), plus a way to duplicate a workflow.

**State now**
- Typecheck passes.
- Verified end to end over HTTP against Neon, the way the browser calls it. A seroval-encoded
  script ran sign-up (a weak password is refused), cookie set, who-am-I, `/dashboard` 200 with
  the cookie and 307 without, duplicate email refused, log out, wrong password refused, right
  password accepted.
- The test user was deleted afterwards; there are **0 users** in the database now.
- **Not yet per-account:** everyone who signs in sees the same flows and demo data (the
  dashboard store and the `VOXIO_*` keys in `.env` are single-account). Scoping data per user is
  the next step.
- No rate limiting on login yet.

---

## 2026-09-26 — Connecting and deleting lines made forgiving

**What changed**
- **Drop anywhere on a card.** React Flow's default (strict mode) only connected if the line
  was released exactly on the target's input dot, so most drops did nothing. Now:
  - `ConnectionMode.Loose`, so a drag can start from either dot.
  - `onConnect` turns the line round so it always leaves from an output (`next` or a branch path).
  - `onConnectEnd` finds the card under the pointer and connects to it when the drop missed
    a dot.
  - Duplicate lines are ignored.
- **The "+" moved to a pill under the card** ("Add next step"). Before, it sat right beside the
  output dot, so approaching the dot hit the + instead. The per-path +s on branches are gone;
  drag from a path's dot.
- **Deleting a line:** a custom edge (`components/workflow/Edge.tsx`) shows an **×** at the
  middle of a line on hover or when selected. The line has a 26px invisible hover area.
  Delete / Backspace still works on a selected line, and undo covers it.

**Why**
The user tried about ten times and couldn't connect: lines only took when dropped exactly on a
dot, and nearing the dots showed the +. There was also no visible way to delete a line.

**State now**
- Typecheck and the 5-workflow round-trip pass.
- Not verified by hand: I can't drive a browser in this session, and the Chrome extension isn't
  connected. Checking connect / delete properly needs a real browser.

---

## 2026-09-26 — Connector dots grabbable every time

**What changed**
- **Root cause:** `.wf-h:hover { transform: scale(1.35) }`. React Flow positions handles with its
  own `transform: translate(…)`, so hovering replaced it and the dot jumped off the edge, away
  from the cursor. Whether you caught it depended on where you landed. The forced `left` /
  `right` offsets also fought React Flow's placement.
- Handles now keep React Flow's positioning. Hover, and connecting from or to a dot, shows a
  coloured ring (box-shadow) instead of scaling. Branch-path dots sit on the card edge
  (`right: -16px` on the row).
- The "+" hover bridge is removed; it also overlapped the branch dots' grab areas. The +
  now starts just past each dot's grab area (card edge + 14px), so the two touch without
  overlapping.

**Why**
The user reported that some connector dots could be grabbed and others couldn't.

**State now**
CSS only. Browser-only behaviour, still unseen (the Chrome extension isn't connected).

---

## 2026-09-26 — Connections can be dragged again, and moved

**What changed**
- **Bug:** the invisible hover bridge added for the "+" button (`.wf-quick::before`, 48px wide)
  covered the card's output connector, so pressing on it hit the bridge and no line started.
  It's now 12px and only spans the gap between the connector and the "+".
- Every connector has a larger invisible grab area (9px around it) and sits above the "+"
  layer. Dropping a line near a step snaps to it (`connectionRadius` 36).
- **Existing lines can be moved:** drag either end of a line onto another step. Dropping it on
  empty space removes it. Undo covers both. Uses `onReconnect` / `reconnectEdge`; the line id
  stays in the `source|handle|target` form the converter expects.
- The line being drawn shows as a dashed teal line.

**Why**
The user couldn't drag a connector to make a line.

**State now**
Typecheck passes. Dragging is browser-only and still unseen (the Chrome extension isn't
connected).

---

## 2026-09-26 — Listen setup, full-width fields, tidier connections, grid, faster zoom

**What changed**
- **Listen has a setup:** "Save what they say as", showing *What the caller said*
  (`user_input`) as a named item, with chips to add another name. Its card says what it saves.
- **Full-width fields** in the step panel. Instructions, the large Instructions view, dropdowns,
  steppers and tags all span the panel; the Instructions box was falling back to its default
  width.
- **Connections overlap less.**
  - Curved (bezier) lines instead of right-angle tracks that stacked on top of each other.
  - Auto-layout uses the real card sizes: 264px wide, taller for branches (one row per path).
  - More spacing between columns and rows, with a multigraph so parallel paths are spaced.
  - Existing flows keep their saved positions — press **Tidy up** once.
- **Grid toggle** in the toolbar: shows a line grid and snaps cards to it (24px).
- **Faster zoom.**
  - The wheel zooms around the pointer with a larger step than React Flow's default; pinch
    (Ctrl+wheel) is faster still.
  - Only visible cards are rendered.
  - The backdrop blur and gradient behind the sidebars, top bar and page are switched off on the
    workflow page, since they were repainted on every zoom frame.

**Why**
User feedback: Listen is a real step (what we ask the caller for); Instructions only used half
the width; lines overlapped; wanted a grid; zoom felt slow.

**State now**
Typecheck and the 5-workflow round-trip pass, and the page renders. Zoom feel, line routing
and the grid are browser-only and still unseen (the Chrome extension isn't connected).

---

## 2026-09-26 — Workflow steps audited against the engine; every option in plain words

**What changed**
- **Audit.** Each step's settings were checked against the parameters its engine node actually
  reads (`agent/.../nodes/**`):
  - *AI reply* (streaming) doesn't read emotion, so emotion is gone from it.
  - *AI decision* doesn't read interruption settings, so they're gone from it.
  - *Look up knowledge* ignores the result count, so that setting is gone.
  - Internal-only settings (prompt template, tag stripping, regex flags, raw settings objects)
    are no longer shown. They still round-trip.
  - Gaps logged in DASHBOARD_BACKEND_PLAN §15.
- **"If the caller interrupts" has all six engine behaviours**
  (`services/general/interruption_manager/im_.py`): Stop and listen, Always finish, Only at the
  start, Only after a few seconds, Only on short replies, Only on long replies.
  - Picking a time or word option reveals its one setting (seconds, or words of the agent's
    reply).
  - Every option has "Words that don't count as interrupting" (`ignore-words`).
  - The old "Finish the first moment" label described `duration` backwards; it's fixed.
- **No code-like text in settings.**
  - *What it decides* shows Spoken reply / End the call / Website actions as named items with a
    note, and adds them with one tap.
  - *Also send* on Say has an "End the call" switch.
  - *Branch → Decide on* is a dropdown of what earlier steps produce, in words.
  - *Pass along* is tap-to-pick chips.
  - *Emotion style* is a dropdown (ElevenLabs v3).
  - *AI provider* is on the main Setup tab.
  - No JSON editors remain in the panel.
- **Branch cards read naturally** ("If end the call is yes") and show **→ where each path goes**
  on hover. Card summaries use knowledge-base names and plain value names.
- **The + menu stays open** until you click elsewhere or press Esc. An invisible bridge keeps
  the hover while moving from the card to the +.

**Why**
User feedback: the + menu vanished on the way to it; settings still showed JSON and code
words; only one interruption choice; emotion style should be selectable; paths should say
where they go; the provider should be visible; check every step shows correct, complete
options.

**State now**
- Typecheck and the 5-workflow round-trip pass.
- Canvas behaviour is client-side and still unseen in a browser (the Chrome extension isn't
  connected).

---

## 2026-09-26 — Workflow editor: plain-language steps, minimal cards, add-next-step

**What changed**
- **Steps have plain names and icons.** In `lib/workflow/registry.ts`: Say, Listen, Filler, AI reply
  (streaming), AI decision (waits), Guide on website (marked *Coming soon*), Branch and
  Look up knowledge.
  - The Shopify steps are hidden from the picker, like Apps, but still render.
  - Each type has an accent colour and a `summary()` that writes one sentence for its card:
    `“Hi! How can I help…”`, `Llama 3.3 70B · You are a friendly…`, `Checks “hangup”`,
    `Searches Clinic FAQ`.
  - Step ids show as words ("ask_for_input" → "Ask for input"). Renaming in the panel turns
    words back into a safe id.
- **Cards are minimal** (`NodeCard.tsx` + `workflow.css`): a small tinted icon tile, name, kind,
  one line of summary, and chips only when something is notable (Can't be interrupted,
  Needs attention, Coming soon). The first step carries a "Starts here" flag.
  - A Branch lists "If *hangup* is *true*" / "Otherwise", each with its own connector.
  - Hovering a card shows a **+** that adds the next step, placed and connected.
- **Toolbar:** name + "All changes saved / Unsaved changes", icon buttons (undo, redo, tidy up,
  fit), Templates, a health pill (All good / N tips / N to fix), a code-view icon, and Save.
  The minimap is gone.
- **Step picker:** "Add a step", grouped Talk & listen / AI / Decide / Knowledge, with a tile, name
  and one line each.
- **Settings panel:**
  - Icon header with the name editable in place, and Setup / More tabs.
  - Plain labels, each with an (i): Instructions, Model (option notes on what each model is good
    for), What it decides, If the caller interrupts, Paths, and so on. The Say step is a single
    "What to say" box.
  - All controls are the dashboard ones (styled dropdowns, toggles, steppers, tags).
  - No JSON tab; Copy JSON plus duplicate / delete icons in the footer.
  - Look up knowledge picks from the account's real knowledge bases: the route now loads the
    account and passes them in.

**Why**
The user found the editor technical and unintuitive, and the nodes "weird and techy". They
asked for minimal, clear, clean steps with nice chips and cards.

**State now**
- Typecheck passes.
- The workflow round-trip test still passes on all 5 workflows, so saving writes exactly what
  the engine expects.
- The page renders from the dev server, but the canvas itself draws only in the browser and
  hasn't been seen — the Chrome extension still reports no connected browser.

---

## 2026-09-25 — New shell (sidebar, breadcrumbs, credits), fewer tabs, Avatars/Knowledge/Webhook/Numbers redone

**What changed**
- **Shell, modelled on internal-shortlisting:**
  - **Main sidebar:** the Voxio **VA** mark (as on the favicon) with the name, then icon +
    label items, then Settings and a sample **Credits 1,250** row at the bottom.
  - Collapses to icons, with the label shown on hover. The choice is remembered.
  - **Top bar:** a collapse button left of a back arrow and a **breadcrumb**
    (Dashboard › Flows › *Flow name* › *Section*).
  - **Inside a flow** the main sidebar collapses to icons automatically, and the flow's
    section menu sits beside it. The collapse button then toggles the flow menu.
  - Styles in `src/styles/dashboard-shell.css`.
- **Menu trimmed:**
  - Apps is commented out (the account rail and the flow menu; the page files still exist).
  - Deleted: Web actions (web actions belong to the LLM node in the workflow), Customs,
    Sessions, Analytics, and the Monitor group.
  - "Where people talk to it" is now a 4th KPI card on the flow overview: a split bar plus a
    Phone / Web / Video legend.
- **Numbers & calls:**
  - You can't add new numbers any more — you ask the Voxio team. The account has a list of
    provisioned numbers (sample), shown on the flow with a detach icon.
  - An "Attach a number" dropdown moves one of your numbers onto this flow, taking it off any
    other flow. Server functions: `getNumbers`, `setFlowNumber`.
  - Place a call keeps From, Now/Schedule and Time; Customs and the carrier name are gone.
- **Webhook:** only the endpoint URL (with validation), the signing secret as a chip
  (reveal / copy / new secret icons), and event toggles, each with an (i). The deliveries log
  is gone, since nothing stores deliveries.
- **Developers:** the account key uses the same icon chip as the flow key. It's now a shared
  `components/dashboard/KeyChip.tsx`.
- **Avatars page:**
  - A large glowing drop zone. After you pick a file: a portrait preview, a name, and a
    "Face tracking" dropdown whose options have (i) notes.
  - Beside it, four "For the best result" tips, starting with **stay silent — keep your mouth
    closed, we make the lips move**.
  - Faces show as a gallery of looping previews, with copy/delete on hover.
- **Flow Avatar tab:** a three-step strip (choose a face → add looks → that's it). Sections
  renamed to Looks / Smooth changes / Lip-sync, each with a plain (i) instead of a paragraph.
- **Knowledge page:** each knowledge base is a card listing its sources (type icon, name,
  Ready pill, remove), with an empty state. "Add content" opens a dialog with **Files**
  (multi-file drop zone), **Website** (URL + "whole site" toggle) or **Text** (title + text).
  New `kb.removeSource` op.
- **Flow Knowledge tab:** a toggle row per knowledge base, and a plain note about whether the
  workflow has a lookup step. No "chunks" or "collection" wording.
- `DropZone` added to `controls.tsx`. New `src/styles/dashboard-pages.css`.

**Why**
User feedback: follow internal-shortlisting's navigation (breadcrumbs, a collapse button,
credits, labelled sidebar, auto-collapse with two menus); use the VA mark; hide Apps; drop
tabs that belong elsewhere or aren't backed by data; numbers are provisioned, not added;
Avatars and Knowledge looked standard and adding content was confusing.

**State now**
- Typecheck passes and the changed pages render from the dev server; the removed tabs 404.
- Still not seen in a browser.
- The typecheck hit Windows' commit limit (166 MB free of 28 GB) and only passed after the dev
  server was stopped. The machine is short on virtual memory.
- Uploads (faces, knowledge files) are recorded in the mock store; no file leaves the browser
  yet.

---

## 2026-09-25 — Clearer nudge option, stepper unit next to its number

**What changed**
- The silence nudge's "While nudging" is now **"If the caller talks over it"**. Options:
  *Stop and listen* (`full`), *Finish the sentence* (`no`), *Finish the first moment, then
  listen* (`duration`). Stored values are unchanged.
- **Stepper:** the number box is sized to its digits, so the value and unit read together and
  centred ("250 ms"). Before, the box stretched and pushed the unit to the far edge.

**Why**
The user found "While nudging" unclear, and "ms" sat far from the 250.

**State now**
Typecheck passes; not yet seen in a browser.

---

## 2026-09-25 — Wider replay dialog, timed transcript, steppers, (i) on everything, Behaviour as rows

**What changed**
- **Replay dialog:** always wide (up to 1120px), so the 4 fact cards sit in one row. The
  transcript is always shown (no dropdown), with each message's time underneath, on video
  sessions too.
  - Transcript entries accept an `at` (or `offset`) in seconds.
  - Sample sessions got times spread across the call. All 204 were migrated on load.
- **Numbers are steppers:** `NumberUnit` is now − value + with the unit inside, clamped to its
  range. The value can still be typed.
- **(i) on every setting:** all 68 provider settings and all Behaviour/Voice/Avatar settings.
  - **Model options explain what each is good for** (e.g. Flash v2.5 "starts speaking fastest,
    best for live calls"; Nova 3 Medical "knows drug names…").
  - While a dropdown is open, hovering an option shows its note in a card beside the list (to
    the right, or the left if there's no room). Options that have a note show a small ⓘ.
- **Tooltips and dropdowns no longer get cut off.** Both render into the dashboard root with
  fixed positioning and follow scrolling, so no dialog or scrolling card can clip them.
- **Behaviour** is full-width rows instead of three columns. Setting labels are a touch larger.

**Why**
User feedback: the replay dialog was too narrow for its facts; the transcript shouldn't hide
behind a toggle and needs times; number inputs should be +/−; every setting and model option
needs an (i); the (i) popover was being clipped; Behaviour should be rows.

**State now**
- Typecheck passes.
- From the dev server, every flow tab renders with steppers, dropdowns and (i) buttons, and the
  transcript times are present in the data.
- The floating popovers, the side note card and the dialog layout only run in the browser, and
  still haven't been seen.
- Live sessions show message times only if the backend sends them. Worth adding an `at` per
  transcript entry to the session doc (DASHBOARD_BACKEND_PLAN §14).

---

## 2026-09-25 — Voice, Behaviour, Avatar and Vision rebuilt; every provider setting exposed

**What changed**
- **Research:** compared each voice provider's docs with what our clients actually read. Written
  up for the backend in `vx-backend-monorepo/docs/VOICE_PROVIDER_CONFIG.md`: per provider, every
  key, its range and default, and whether we **read** it or need to **add** it.
  - Deepgram (Nova + Flux), Soniox, Sarvam STT; Sarvam, ElevenLabs, Deepgram Aura, Google and
    Resemble TTS.
  - Bugs it found:
    - Soniox's `enable-speaker-diarization` / `speaker-lock` / `max-speakers` are set on
      skill-india but read by nothing.
    - Google TTS crashes without `language` / `gender`.
    - Resemble uses `use_hd` (underscore).
    - The dashboard's own Deepgram STT config wrote `model-name`, which the streaming client
      ignores. Fixed, and stored configs are migrated.
- **`lib/dashboard/providers.ts` rewritten** from that research. Every setting has a label,
  control type, range, default and one-line help. Model-dependent settings only show for that
  model (Flux turn settings, bulbul v2 pitch/loudness, Soniox v5 endpoint settings).
- **New controls** (`components/dashboard/controls.tsx`):
  - A styled `Dropdown` with keyboard navigation, option hints and search for long lists
    (37 Sarvam voices).
  - An `InfoTip` (i), a `Slider` showing its value, `NumberUnit`, a `Tags` input and `CopyJson`.
  - The native `<select>`s on Numbers & calls and Avatars were replaced too.
- **Voice tab:**
  - Two clearly marked sections: **Listening** (speech to text) and **Speaking** (text to speech).
  - Each has provider tiles, the main settings, a collapsible "More settings" and a
    **Copy config** button. There's no raw-config editing any more.
  - The audio settings moved here from Behaviour: noise suppression under Listening, voice
    texture under Speaking.
- **Voices page:** Speaking and Listening sections of voice cards (copy / edit / delete). New and
  edit open a dialog with the same provider editor.
- **Behaviour:** Conversation, Turn-taking and Silence cards made of setting rows. Label and (i) on
  the left, control on the right.
  - The early-reply window and the silence nudge are named fields (ms, times, message) —
    **no JSON anywhere**, just a Copy JSON button per card.
  - The conversation-engine dropdown has an (i) per option.
  - Dependent settings only appear when their switch is on.
- **Avatar and Vision are separate tabs.** Avatar holds expressions, transitions and lip-sync
  (no GPU/cost wording). Vision holds camera understanding.

**Why**
User feedback: voice sections weren't clearly defined, the dropdowns looked raw, editing raw
config didn't belong there, JSON was showing on Behaviour, the audio settings belonged with
Voice, Avatar and Vision are different things, and users shouldn't see how things work
internally (GPU cost).

**State now**
- Typecheck passes.
- From the dev server, all of Voice, Behaviour, Avatar, Vision and Voices render with the new
  controls, with no JSON text and no GPU wording.
- The dropdown, sliders and tooltips are client-side and still unseen in a browser.
- Settings marked **add** in the backend doc are saved but ignored until the backend reads
  them.
- `src/server/voice/roleplays/shared.ts` (the older demo-call code) also sends `model-name`
  to Deepgram, so that model choice is ignored too. It wasn't touched.

---

## 2026-09-25 — Replays in a dialog, workflow as an edit card, bigger key and rename

**What changed**
- **Workflow on the flow overview is no longer a diagram.** It's a single card (icon, step
  count, "Edit workflow") that opens the editor. `WorkflowPreview.tsx` was deleted.
- **API key** is a bigger, lit panel: teal tint and glow, larger key text, and 40px reveal /
  copy / rotate buttons. The **rename** pencil is 44px.
- **Replays open in a dialog** instead of expanding under the row (`SessionsTable.tsx`).
  - The top has small fact cards: minutes, channel, caller (or steps done for web sessions)
    and status.
  - **Phone:** a custom player with a big round play button and a waveform. The waveform is
    decoded from the recording with Web Audio, and you click it to seek. Shows elapsed /
    total time.
  - **Video:** agent and caller-camera videos side by side, in a wider dialog. The caller's
    follows the agent's play, pause and seek.
  - **Web:** a step list with a numbered or ticked marker per step (teal done, red failed,
    amber interrupted), the action and target, what the agent said, and the page's response
    time.
  - Transcript in a collapsible box.
  - `Dialog` gained `sub` and `wide`.

**Why**
The user didn't want the workflow drawn on the overview — only a way in to edit it. They
wanted the key and rename controls easier to see, and replays shown in a proper dialog rather
than inline.

**State now**
Typecheck passes and the overview renders. The dialog, the player and the waveform run only in
the browser, and haven't been seen yet — the Chrome extension still reports no connected browser.

---

## 2026-09-25 — Flow overview redone, session replays, minutes rounded up, no "Demo" labels

**What changed**
- **Minutes use one rule everywhere:** each session counts as whole minutes, rounded up
  (1 s → 1, 59 s → 1, 61 s → 2). It's `billedMinutes()` in `lib/dashboard/client.ts`, used
  by the KPIs, the charts, the flows list and the sessions table. The Flows table has its own
  Minutes column.
- **No "Demo" wording in the UI.**
  - `<Mock>` now renders nothing; the calls are left in place so it's one line to bring back.
  - Removed: the demo-flow banner, the Live/Demo pill, "Includes demo data", the
    Behaviour notice and the Settings "Mock data" card, plus the "held in the mock store"
    save notes.
  - An undialled call now says why, for example "Not dialled — VX_CALLBOT is not set".
- **Flow overview:** no "Overview" heading.
  - The flow name is the title, with a pencil to rename it in place. A "Created …" chip sits
    in the top right.
  - The API key is a compact chip under the name with icon buttons: reveal, copy, and rotate
    (rotate asks for confirmation in a small popover).
  - Then the KPIs (Sessions, Minutes, Avg. length) and a **workflow preview**: a read-only
    React Flow render, `components/workflow/WorkflowPreview.tsx`. The preview and an
    "Edit workflow" button both open the editor.
  - Then the Minutes/Sessions usage chart and a **paginated sessions table**.
  - "At a glance" is gone.
- **Sessions table with replay:** `components/dashboard/SessionsTable.tsx`, also used by the
  Sessions tab, which keeps its search and channel filter.
  - 10 per page; columns When, Channel, Caller, Minutes, Status and a replay button. Clicking
    the row opens the replay too.
  - **Phone:** plays the recording.
  - **Video (avatar):** the agent's video beside the caller's camera when there is one. The
    caller's video follows the agent's play, pause and seek.
  - **Web:** a step timeline — the time, the action and its target, what the agent was saying,
    and whether the page did it (done / failed / didn't respond / caller interrupted), plus
    the transcript.
- **Sample media for the sample sessions:**
  - Phone sessions use `/api/sample-recording?seed=…`, a generated speech-like WAV
    (`src/routes/api.sample-recording.ts`).
  - Avatar sessions use `/bg.mp4`, with `/assets/aurora.mp4` as the caller's camera.
  - Web sessions get an action list.
  - Existing stores are filled in on load (`enrichSession` in `store.ts`).
  - `Session` gained `avatarVideoUrl`, `clientVideoUrl` and `webActions`.

**Why**
User feedback: minutes looked wrong; "Demo" everywhere was noise; the key took too much room;
the overview should show the workflow and the sessions (with replays) rather than a summary
list.

**State now**
- Typecheck passes.
- From the dev server: the overview renders its name, key chip, created chip and workflow
  preview. The sessions table renders with pagination and replay buttons, and the sample WAV
  route serves audio. 132 phone, 27 video and 45 web sessions got replay media.
- Still not seen in a browser.
- The backend doesn't record avatar/camera video or web-action outcomes per session yet, so
  those replays have nothing to show for live flows until it does. It needs adding to
  DASHBOARD_BACKEND_PLAN.

---

## 2026-09-25 — Flows table fixes: session count colour, a key for every flow, New flow dialog

**What changed**
- **Sessions count rendered black.** `calling.css` and `webnav.css` both define a global
  `.num { background: #000; display: flex … }`. Once either page has been visited its
  stylesheet stays loaded, so it hit the table's `num` cells. The dashboard's class is now
  `db-num`, and table cells pin their own text colour.
- **Every flow has an API key.** The Sandbox used the literal key `sandbox` and showed "—".
  It now gets a real `flow_…` key. Existing `.data/dashboard.json` files are migrated on the
  first load, and all the sandbox special cases are removed. It's an ordinary demo flow now,
  so it can also be deleted.
- **New flow opens a dialog:** name field, then the 4 templates as a 2×2 grid, then
  Cancel / Create flow. Esc or a click outside closes it. It's a reusable `Dialog` in
  `components/dashboard/ui.tsx`, and `/dashboard/flows?new=1` opens it directly.

**Why**
Reported by the user: the session count showed in black, a flow shouldn't exist without an API
key, and New flow should be a dialog rather than a panel pushed into the table.

**State now**
- Typecheck passes.
- From the dev server: the table renders a key for every row, the Sandbox was re-keyed, and
  the dialog renders with its 4 templates.
- Still not seen in a browser.
- **Worth a sweep later:** other route stylesheets (`calling.css`, `webnav.css`, …) use
  unprefixed global class names, and they leak across client-side navigation.

---

## 2026-09-25 — Flows table restyled; whole rows are clickable across the dashboard

**What changed**
- **Flows table:**
  - Each name has a coloured initial tile: teal for live, amber for demo.
  - Under the name is a small Live/Demo pill and the minutes used.
  - The API key sits in an inset chip with its copy icon.
  - Header labels are small caps, and rows highlight with an accent edge on hover.
  - Edit and delete icons stay faint until the row is hovered or focused.
- **Whole-row clicks:** `rowLink()` in `components/dashboard/ui.tsx` makes a row behave like
  its main link. Clicks on buttons, links and inputs inside the row still do their own job,
  and Enter works from the keyboard.
  - Used on: flow rows (open the flow), Home's recent sessions (open that flow's sessions),
    voice rows (open the editor) and customs presets (load the preset).
  - Session and webhook-delivery rows were already full-width buttons.
  - Lists with nothing to open (numbers, stores, knowledge sources) stay plain.

**Why**
The user wanted the table in the new modern style and rows that respond to a click anywhere,
not only on the text.

**State now**
Typecheck passes and the pages render with the clickable rows in place. Still not seen in a
browser — the Chrome extension reports no connected browser.

---

## 2026-09-25 — Dashboard: second panel only inside a flow, one switchable chart, calmer look

**What changed**
- **Second panel:** it no longer lists flows. It now appears only inside a flow, where it
  holds that flow's sections. Home and Flows use the full width with just the icon rail.
  The panel reads the flow's name from the flow route's own loader, so the shell no longer
  fetches the flow list on every navigation.
- **Charts:** one usage chart (bklit area chart) with a **Minutes / Sessions** switch and a
  7d / 30d / 90d switch. It shows the period total as a headline number.
  - Used on Home and on a flow's Analytics tab. The separate minutes and sessions charts are
    gone.
  - The entry animation is shortened to 450 ms.
- **Speed:**
  - Dashboard loaders are cached for 30 s (`staleTime`). Before, every click re-fetched,
    including the live flows over the network.
  - The loading screen waits 800 ms before showing, so fast navigations never flash it.
- **Look:** a new `src/styles/dashboard-theme.css` layer.
  - Layered translucent surfaces with a soft glow, a faint gradient backdrop, 20px radius
    and more whitespace.
  - Pill-style switches, bigger KPI numbers, a gradient primary button, and a gradient
    brand mark in the rail.
  - Home greets you and reads as a summary, not a console.
  - The loud yellow "MOCK" badge is now a quiet "Demo" pill; hover still explains why.

**Why**
The user found the flow list in the second panel pointless, wanted one chart with a
minutes/sessions option, and said the dashboard felt sluggish and technical rather than
modern.

**State now**
- Typecheck passes and every page renders.
- **Still not seen in a browser.** The Chrome extension reports no connected browser from this
  machine, so the look, the chart switch and the speed need checking by eye.

---

## 2026-09-25 — Dashboard redesign: double sidebar, full width, bklit charts

**What changed**
- **Layout:** a slim icon rail plus a context panel (`src/routes/dashboard.tsx`).
  - On Home and Flows the panel lists your flows.
  - Inside a flow it lists that flow's sections, grouped Build / Connect / Monitor. This
    replaces the cramped horizontal tab strip.
  - Pages with nothing to list have no panel. On Workflow the panel folds away so the canvas
    has room; it can be toggled from the rail.
  - Pages now use the full width, and the base type is larger (15.5px body, 30px headings).
- **Home overview:** three short, wide KPI cards: Total flows, Total minutes used, Total
  sessions completed. Below them, a minutes-per-day area chart, a sessions-per-day bar chart
  and recent sessions.
- **Flows:** now a table with columns Name, API key (masked, with a copy icon), Sessions,
  Connections and actions.
  - Connections shows the first item as a chip; the rest appear on hovering "+n".
  - Edit workflow and Delete are icons. The Nodes column is gone.
  - Search and "New flow" are inside the table.
- **Flow overview and Analytics:** KPIs are Sessions, Minutes and Avg. length. "Completed"
  was removed.
- **Charts:** now from **bklit UI** only.
  - Its AreaChart and BarChart are vendored from its shadcn registry into
    `src/components/bklit/`, along with their registry dependencies.
  - The hand-made SVG bar chart was deleted.
  - bklit needs Tailwind, so Tailwind v4 was added (`@tailwindcss/vite`). It emits **utilities
    only, no preflight**, scanned from `components/bklit` only, and loaded only by
    `/dashboard` (`src/styles/bklit.css`), so the marketing site is untouched.
  - Chart colours are set as `--chart-*` variables in that file.
  - `vite.config.ts` now bundles `@visx/*` for SSR (`ssr.noExternal`). The 4.0 alpha
    packages use extensionless ESM imports that Node can't load; without this the Home page
    failed to render.

**Why**
The first version packed too much into a narrow column, with small type and a long tab strip.
It read like a technical console. The dashboard is used by developers but should feel like a
product for users: simple, spacious, big type. The user asked for bklit UI for all charts.

**State now**
- Typecheck passes.
- Every dashboard page renders from the dev server. The generated chart CSS was checked:
  only utilities, no reset.
- **Not yet seen in a browser** (the Chrome extension still isn't connected). The charts draw
  client-side after measuring their container, so their look — and the hover "+n" popover —
  still needs an eye.
- `createServerFn().inputValidator()` now logs a deprecation warning. It's used across the
  project (including `calling.ts`), so it was left for a separate sweep.

---

## 2026-09-25 — Customer dashboard at `/dashboard`, with a visual workflow builder

**What changed**
A new dashboard at `/dashboard`. There's no sign-in yet; the server acts as the one account in
`VOXIO_USER_API_KEY`. The marketing site's backdrop and navbar are switched off under
`/dashboard` (`SiteChrome` in `src/routes/__root.tsx`).

- **Sidebar:** Overview, Flows, Voices, Avatars, Knowledge, Integrations, Developers,
  Settings. There are deliberately no "Build / Deploy / Observe" groups. Anything a flow owns
  (its API key, webhook, customs, numbers, sessions, charts) lives *inside* the flow.
- **Flow page:** 13 tabs.
  - Overview: key with reveal, copy and rotate; name; an at-a-glance summary.
  - Workflow; Voice; Behaviour; Avatar & vision; Knowledge; Web actions; Integrations.
  - Customs: builds per-call overrides and saves presets.
  - Webhook: URL, signing secret, events, delivery log with redeliver.
  - Numbers & calls: bring-your-own numbers; call now or schedule.
  - Sessions: search, filter, transcript view.
  - Analytics: stat tiles plus per-day charts with a table view.
- **Workflow builder:** `src/components/workflow/`, built on `@xyflow/react`, laid out with
  `@dagrejs/dagre`.
  - A palette of every node type the agent engine accepts, taken from one registry:
    `src/lib/workflow/registry.ts`.
  - A canvas where you drag to connect. Fan-out is supported, and each Branch node gets one
    exit per route.
  - A settings panel per node with Settings / Advanced / JSON tabs and a proper input for
    each field.
  - Live validation, undo/redo, Ctrl+S, auto-layout, templates, and a raw JSON mode.
  - `src/lib/workflow/convert.ts` converts between the engine's JSON
    (`{nodes:{name:{type,parameters,next}}}`) and the canvas. Node positions are stored in
    `workflow.ui`, which the engine ignores. Unknown node types and parameters are kept
    verbatim.
- **Data layer:** `src/server/dashboard/api.ts`.
  - A flow is either **live** (a key in `.env` as `VOXIO_FLOW_API_KEY*`, read from the
    database service at `VX_DATABASE`) or **mock** (kept in `.data/dashboard.json`, which is
    git-ignored).
  - When saving a live flow, fields `PUT /flow` accepts go to the backend. Everything else
    goes to that flow's mock overlay and is shown with a **Mock** badge.
  - Account-level data (shared voices, knowledge bases, avatars, Shopify stores, the account
    key) is all mock for now.
- **Things that really call out:**
  - Webhook "Send test" and "Redeliver" make real HTTP requests from this server.
  - "Call now" and "Schedule" go through callbot when the flow is live and `VX_CALLBOT`,
    `VOXIO_USER_API_KEY` and a from-number are set. Otherwise they record a mock session.
- **New files:**
  - `scripts/workflow-roundtrip.mjs` checks every real workflow JSON survives the converter
    unchanged. Run it with `node --experimental-strip-types scripts/workflow-roundtrip.mjs`.
  - `SERVERS.database` (env `VX_DATABASE`) added to `src/server/voice/servers.ts`.

**Why**
Customers need to manage flows, API keys, numbers, webhooks and usage themselves. The
workflow graph was the hardest part: until now workflows were hand-written JSON.

The backend can't support much of this yet. It has no list endpoints, no key rotation, no
usage aggregation, no webhook log, and `PUT /flow` ignores runtime settings. So the user
asked for mocks wherever it's incompatible, so the UI can be built and judged now.

What the backend needs is written up for the backend work in
`vx-backend-monorepo/docs/DASHBOARD_BACKEND_PLAN.md`, sections 1–13.

**State now**
- `npm run typecheck` passes.
- The round-trip test passes on all 5 real workflows, including one with a Branch node.
- Every dashboard page and every flow tab renders from the dev server (checked by requesting
  each route).
- **Not yet checked in a browser:** dragging and connecting on the canvas, the save buttons,
  and the charts' hover. The Chrome extension wasn't connected this session.
- **Live flows need `VX_DATABASE` in `.env`.** Without it they're listed with an error, and
  only the mock flows ("Sandbox" and "Clinic front desk (demo)") work.
- Known backend blockers, all of which show as *Mock* in the UI:
  - Behaviour settings can't be saved (`PUT /flow` drops them, §13).
  - Live keys can't be rotated (§3).
  - Voice presets can't be shared by reference (§2).
  - The web-navigation node isn't registered in the agent engine (§12).
- Delete `.data/dashboard.json` to reset the demo data.
- The SDK snippets on Developers describe a planned `@voxio/sdk` that doesn't exist yet. The
  REST and webhook examples are the real ones.

## 2026-09-26 — Dashboard on Mongo-shaped Postgres tables
- `prisma/schema.prisma`: dashboard tables replaced by copies of the backend's Mongo collections (users, agents, flows, stt, tts, sessions, numbers, faces) + knowledge_bases, knowledge_sources, webhook_deliveries. Same names via @@map/@map so vx-backend can move off Mongo with little change. Applied with `prisma db push`.
- `src/server/dashboard/store.server.ts`: reads/writes these tables (Prisma only, one transaction per save). Demo account seeds itself on first open. Flow runtime knobs (integrations, web-actions, etc.) live in `flows.runtime`.
- `src/server/auth.ts`: signup/login on `users`; each account gets its own API key.
- Verified: tsc, vite build, and a live Neon test (demo seed, create/edit/delete flow, account rename, key rotation carries numbers + calls).

## 2026-09-26 — Dashboard speed, theme, beam/orb
- Speed: account load is one joined query (Prisma `relationJoins`) + 20s in-memory cache cleared on every save; sign-in check cached 60s. Load 3.0s → 1.0s cold, ~5ms warm.
- Light/dark toggle in the rail above Settings (remembered per browser). Dashboard colours moved to CSS variables so both themes share one stylesheet.
- Log out is its own rail item (icon when collapsed).
- Flow menu folds to an icon strip with hover labels instead of disappearing.
- `border-beam` around AI inputs (workflow prompts, vision instructions, knowledge text, selected AI step); `thinking-orbs` for page loading. `liquid-gooey` and `voice-glow` installed, not used yet.

## Apple font + date/time picker polish
- Sans font everywhere is now the Apple system stack (-apple-system / SF Pro), falling back to Inter: site.css, styles.css, dashboard.css, auth.css, docs.css, surfaces.css, docs pages.tsx. Serif accents and monospace unchanged.
- Calendar month/year: native <select> replaced by a pill + scrolling list popover (base-ui/calendar.tsx CalendarDropdown).
- ClockPicker: hand is a rotated group with eased transition, turns the short way, follows the pointer freely while dragging.
- SegmentTabs (Minutes/Sessions, 7 days/1 Month/3 Months) restyled as a Material 3 segmented button from the M3 Design Kit .fig (40px pill, 1px outline, tonal selected + animated check, 8%/10% state layers); date-range button matched. Calendar dropdown list no longer scrolls the page (clicks missed).
- Dashboard-wide Material 3 buttons: new src/styles/dashboard-m3.css (imported last in dashboard.tsx). db-btn = outlined 40px pill, db-primary = filled, is-on = tonal, db-danger = error outline, db-iconbtn = 40px round icon button, db-pills/db-seg = M3 segmented button with check, shadcn [data-slot=button] pill-shaped; 8%/10% state layers throughout.
- M3 toolbars: TableFilter is now an M3 filter chip with a menu (outlined when "All", tonal + check + × when filtered, sort variant); TableSearch is a filled 40px search pill with clear. All flows gets Connection / Activity / Sort chips. Flow header Created chip, row icon buttons, replay, Test chips, states, switch (44×24 M3 shape), slider (M3 bar handle + gap), dropdown fields and menus restyled in dashboard-m3.css. PopoverContent takes `container` so chip menus portal inside .db.
- Overview greets by first name ("Good evening, Ayush"); Settings drops "Your account.".
- Calendar restyled like Google's M3 date picker: 40px round days, today = outlined ring, month/year left + arrows right.
- Workflow editor: line style toggle (right-angle default / curves) saved in workflow.ui.edgeStyle; right-angle lines have a grip to drag the middle segment (saved in ui.bends, double-click resets, Tidy up resets); step menu 300px with foldable groups and a fold-to-icon-rail; settings panel 460px; clearer step descriptions.
- Field grid alignment: every field = 20px label + 40px control (switch fields no longer boxed cards), slider value fixed-width, More settings left-aligned, search caret fixed.
- Faces: uploads are copied to Cloudflare R2 (previews/faces/<uuid>.<ext>, media.preview + preview_type), served signed/public via playableUrl; Avatars page and flow Looks show the face (FaceMedia: video or photo). 10 older faces were also copied before the backfill was stopped.
- Canvas: right-angle lines now have a grip on every inner segment (Z = one vertical; backward/opened lines = 3 grips; Shift-drag splits a Z), stored as ui.bends {x1,y,x2}; duplicate button on each card + Ctrl+D; zoom controls follow light/dark; palette hint removed and search spaced.
- Date picker only goes back to the first session (or a year), not 1900.
- Step settings: footer has labelled Copy JSON (code icon) / Duplicate / Delete (red), icon-only when "Make first step" shows; CopyJson uses a code icon everywhere. Prompt and "What to say" grow with text up to 50vh then scroll, with "Open large" morphing to a full-screen editor (motion layoutId, GrowArea.tsx). Say can be left empty (no speak key). Panel opens on More when Setup is empty but More has values. AI steps: one Model picker (provider+model), "What it decides" moved to More, Emotion style only when emotion is on. Branch paths show "→ step" chips that open the target.
- Settings footer: tight row shows icons; hovering one slides its label open (others stay shut). AI step More tab grouped into cards: What it produces / What it remembers / Timing. Line × sits above the line, clear of grips; grips stack on top.
- Test: LivePanel rebuilt — centred connecting stage with a microphone hint, then orb/face/chat glide into place (motion LayoutGroup). Layout picker beside the controls: voice (Voice / Voice + chat / Chat), face (left/right/only/chat + small face/chat), two-way camera (split/them big/only them/only me/them + chat); choice remembered per kind. Inline agent volume slider. "Try different settings" replaced by a "Settings for this test" side panel with tabs (Speaking, Listening, Turn-taking, More) covering voices (saved or full provider editor) and every flow knob, change counts and reset.
- Avatar tab: loads faces only (getAvatars) instead of the whole account; face previews load one frame and play on hover.
- Workflow editor: freshly opened workflows no longer read as unsaved (baseline now includes top-level keys), so the button says Test, not Save and test.
- Test layouts reworked into kinds the tester shapes by hand: Side by side (drag divider to resize, ⇄ swaps sides), Floating (drag the window anywhere, corner to resize), Face only, Chat only; voice-only Voice / Voice + chat / Chat. Orb shown in a soft halo instead of scaled. Settings tabs share width (no scrollbar), settings button spans the row. SmoothCaret follows fields that move without scroll/resize and hides when they leave the page.
- Floating face can go to the bottom (stage fills the panel; limit counts the window's height); the face in the floating window no longer springs behind the frame while dragging.
- Chat tests: dashboard flows live on the GPU environment, so chat now goes to gpu.agent.voxio.in (VX_CHAT overrides) with the flow key as a flow_api_key header; chat.voxio.in returned 500 for these flows.
- Agent data lines (frame etc.) are saved with test transcripts (TestTurn.data) and shown in session replays as "Agent · data"; the saved transcript wins over the server's words-only one when it has them.
- Test chat: sending flies the message from the input into its bubble (Telegram-style, WAAPI, respects reduced motion); 'Say hello to start' removed.
- Plan written: docs/AI_ASSISTANT_AND_VAD_PLAN.md (AI Assistant with read/write tools + VAD custom dashboards, data model, phases, open decisions). No code yet.
- Plan: decisions recorded (own keys, multi-model, no connectors, state machine later); section 6 Read model added.
- Assistant v1 (read-only) built: src/server/assistant/{redact,tools.server,models.server,loop.server}.ts, src/routes/api.assistant.ts (SSE reply, ?models, ?mention), src/components/assistant/{Assistant,Markdown}.tsx, src/styles/assistant.css; top-bar button + Ctrl/⌘K in dashboard.tsx. 15 read tools verified against the real account (redaction narrowed so `key` fields stay; web caller turns unwrapped). Needs OPENROUTER_API_KEY / GROQ_API_KEY / ANTHROPIC_API_KEY in .env. Route tree regenerated with `npx tsr generate` (no build, to keep the running server intact).
- Assistant: OPENROUTER_API_KEY added to .env; partial flow names resolve when unique; answers follow the language of the user's sentence. End-to-end verified on Claude Sonnet and Gemini Flash via OpenRouter.
- Assistant: Gemini 3.1 Flash Lite (OpenRouter) added as the default model; reply language pinned to the language of the user's own message (detected server-side).
- Assistant answers: analyst-style instructions (answer first, what matters, what to do; no step-by-step narration), vx: refs in tool results rendered as clickable chips (GET /api/assistant?open= resolves them), ```chart blocks drawn with bklit (AnswerChart: bar/stacked/area) and only used when a picture helps; Telegram-style send animation in the panel.
- Workflow validator: counts workflow variables and history_key as available, and only flags a silent AI step when nothing uses its answers. Removes the false warnings on 山本健二 (editor and Assistant both).
- Assistant named "Ask Voxio": sidebar item (new `spark` icon) opening a full view at /dashboard/assistant; the side panel gains an expand button to it; both share one conversation (sync via storage + event). Empty full view shows the AsciiAssembly title ("ASK VOXIO") like sign-in/contact, with suggestion cards. On the full view the top-bar button and panel are hidden.
- Ask Voxio full view: no boxed card (open on the page, soft input), Wide view toggle in the header (remembered) to use the whole width.
- Ask Voxio can now change flows (v2, docs §8): propose_flow_settings / propose_voice / propose_step_settings / propose_add_step / propose_remove_step / propose_connections / propose_looks (src/server/assistant/changes.server.ts). Proposals are validated (knob catalog, workflow validator) and shown as change cards (before → after) with Apply / Discard, then Undo; apply refuses if the flow changed since. Saves go through the new shared applyFlowPatch (patchFlow now uses it too). Sessions stay read-only. Pending/applied changes kept in server memory for now. Verified: propose on 山本健二 greeting (not applied), apply + undo of a knob on Sample_6 (restored). Subtitle "Reads everything on your account" removed.
- Build fix: applyFlowPatch/readFlowDoc in api.ts wrapped in createServerOnlyFn (api.ts is imported by pages; plain exports pulled flows.server into the client build). vite build passes.
- Ask Voxio: @ mentions trigger after any non-letter (works after Japanese text/punctuation) and show "Looking…"/"Nothing called …"; full view scrolls with the page (one scrollbar) with the input sticky at the bottom; change cards say "Proposed change", the title, and where (flow › page › part) with an Open link, using the settings pages' own field names (Model, What to say, Speed…); Apply shows the thinking orb; replies refer to "the card above".
- Ask Voxio @ list: arrow keys keep the highlight in view; short list (steps of the open flow first, recent flows; faces/voices/knowledge only when typed); sessions only for a precise query (6+ chars of a session ID, or 4+ digits of a caller number), max 3, with a hint line.
- Font: Figtree everywhere (Google Fonts link in __root.tsx; site.css, dashboard, auth, docs, surfaces, styles.css, docs pages), system fonts as fallback.
- VAD plan revised: no transcript extraction; values come from the workflow (agent-decided fields), new calls only, captured by a webhook collector that forwards to the user's own URL.
- VAD plan simplified: user asks → Ask Voxio checks the workflow → suggests changes if needed → generates the VAD JSON; data read from the agent's state, no collector.
- VAD full plan written (docs §9): ask → check workflow → suggest changes → generate VAD JSON; spec, widgets, metrics, runWidget, tools, pages, sharing, storage, build order.
- VAD spec v1 (docs §10): JSON, fields, widgets, queries, full bklit chart list from upstream (14 charts incl. pie, ring, funnel, gauge, live line, scatter, radar, sankey), grid sizes, drag, adaptive resize, validation, VAD-key data endpoint, example.
- VAD v1 built (widgets only): prisma `Dashboard` model (needs db push); src/lib/vad/spec.ts (spec types, per-type sizes, normalize/validate, starter); src/server/vad/query.server.ts (runWidget on built-in fields; agent.* → "waiting"; day buckets fixed to include today); src/routes/api.vad.ts (list/get/create/save/remove/rotateKey, widget data by owner login or hashed vad_ key with rate limit and masked caller); src/components/vad/{Widget,Dashboard}.tsx (kpi with change/goal/spark, line/area/bar incl. stacked/horizontal via bklit, sessions table opening the call, text; react-grid-layout 2.2.4 pinned: 12 cols, drag by grip, resize se/e/s within min/max, add/remove, save/cancel, stacked column < 768px); pages /dashboard/dashboards and /dashboard/dashboards/$dashId; sidebar "Dashboards"; src/styles/vad.css. Verified runWidget on real sessions (22 sessions, avg 59s, 100% completed, table rows, agent field waiting, bad spec rejected).
- Ask Voxio: knows VAD = Voxio Agents Dashboard (not voice activity detection) and builds one instead of drawing charts in chat: new tools list_dashboards, get_dashboard, check_workflow_data, propose_dashboard (full spec, validated; card with widget list; Apply creates/updates, Undo deletes/restores) in src/server/assistant/dashboards.server.ts; vx:dash links. Verified: "Create a VAD for 山本健二" → card with 3 KPIs + chart + table. Spec validation hardened (query must be an object; own-key field check). Chat: follows new messages only when at the bottom (scrolls .db-main directly; keeps position on Apply); @ chips disappear when their text is deleted.

- Workflow editor: Import / Export buttons beside Templates. Export dialog copies the JSON or downloads `<flow>.json`; Import dialog takes pasted JSON or an uploaded/dropped file, checks it, and replaces the canvas (unsaved; Undo restores). New `components/workflow/Transfer.tsx`.
- Ask Voxio: change-card errors now show the real reason (missing `dashboards` table → run `npx prisma db push`) instead of "That didn't work."
- Flows page: Import button (table toolbar and empty state) and an "Import JSON" tile in New flow, which creates the flow from pasted/uploaded JSON (createFlow takes an optional workflow). Each table row has an Export button (copy or download).
- Docs: new "Build your agent" group (src/lib/docs/agent-pages.tsx): Workflows (JSON format, example, import/export, from code), Steps (every step + all settings + models + decided fields), Voice (every STT/TTS provider setting, emotion), Turn-taking (engine, reply timing, interruptions, inactivity), Avatar setup (faces, transitions, lip-sync). Setting tables are generated from registry/providers/knobs so they stay in sync.
- Flow overview header: Export button next to Duplicate.
- Docs nav is now multi-level: DocPage.parent, BranchedMenu draws sub-branches for the chosen page's children (all levels shown while searching). Server SDK pages nest under Server SDK.
- "Build your agent" docs rewritten from the engine source as a tree: Workflows (How a call runs, Values and state, Patterns, Import/export/code), Steps (one page per step + AI settings), Voice (Listening/Speaking with one page per provider + Emotion), Turn-taking (Interruptions, When the caller goes quiet), Avatar setup (Faces and expressions, Lip-sync).
- Fixed Filler's `variance` label/help: it's the chance of speaking (0–1), not "variety".
- Ask Voxio chats saved in the DB: new `assistant_chats` + `assistant_messages` (Prisma `AssistantChat`, `AssistantMessage`). Each answer is stored whole: text, every tool call (input + result), change cards (status kept in step on Apply/Discard/Undo). The server saves the question before the model runs and the answer when the turn ends (also when stopped or the tab closes). `src/server/assistant/chats.server.ts`; API: GET `?chats=1`, `?chat=id`; POST `{chatAction}`; reply takes `chat` and emits a `chat` event with the id. Browser-only thread storage removed.
- Sidebar: saved chats listed below Developers after a divider (newest first, open in full view via `?chat=`, delete with a second click, + for a new chat). `components/assistant/ChatList.tsx`.
- Ask Voxio token use: tool results more than 2 steps old are shrunk to a short note before each call (they were resent in full every step); Anthropic prompt caching on system, tools and conversation; the answer footer shows how many tokens were cached.
- Ask Voxio token diet (after research on Claude Code / Anthropic context engineering):
  - A: proposals no longer require reads first (propose tools read, validate and diff server-side); mentions are read only when needed.
  - B: the open flow's step outline (one line per step) goes in the system prompt, so no list_flows / get_workflow for "this flow".
  - C: tools sent by group (core reads always; edit / dashboards / library by keyword or follow-up), plus `load_tools` for the model to add a group. Tool definitions per step ~3.0K → ~1.2K (reads) / ~2.2K (edits). Fixed order keeps the prompt cache warm.
  - D: concise results: workflow outline trimmed, get_step shortens long prompts unless detail "full", get_flow lists only changed knobs, result cap 6000 → 3000 tokens.
  - E: get_workflow carries the flow key/ref; with the brief, a typical edit is brief → propose → answer.
  - F: footer shows "N new + M cached in · K out" (summary sent with `done`).
- Ask Voxio: one reply's proposals to a flow stack into one card (each builds on the last; Apply saves all; card updates in place). A proposal the flow has moved past is marked "Out of date" with a note instead of an error. Prompt: finish the whole edit in one reply.

## OSCE patient scenarios for SFBC (scripts/osce)
- 9 hand-written Japanese simulated-patient cases on the Yamamoto workflow structure: Tohoku (Sendai), Vietnamese intern (N4), Saitama elderly + daughter, angry Hiroshima carpenter, Hakata care worker (female angina), Nagoya elderly + wife (subdural haematoma), Tokyo beginner (postpartum mood), Okinawa (diabetic foot), Nepali mother + husband interpreting.
- `node scripts/osce/build.mjs` → `out/scenarios.json` (all, with variations + ElevenLabs eleven_v3 voice) and `out/<id>.json` (importable one by one).
- Companion cases add a `speaker` field (patient/companion); voice IDs come from a third-party list of the ElevenLabs library and need checking.
- Flows → Import now imports several flows at once: paste a list (or `{scenarios|flows|workflows: [...]}`) or upload several .json files; rename/untick each, then "Create N flows" (one by one, failures don't stop the rest, Retry). A `tts` block in an item (`service`, `model`, `voice`/`voice_id`) sets the flow's voice; `createFlow` accepts `tts` for known providers only. The New flow dialog's Import JSON tile stays single.
- Fix: the import/export dialog styles (components/workflow/workflow.css) were never loaded; Transfer.tsx now imports them.
- Flow → Avatar: "Add looks" takes several photos/clips at once. Each file's name (without extension) becomes the look's name (back_pain.mp4 → back_pain), editable before upload; a "main" file goes first when the flow has no looks. Uploads run one by one with per-file status; failed ones stay for a retry.
- Avatar looks: preview clips pause while uploading; per-row status is a small orb (no "Finding the face" text); adding looks turns on "Show your agent's face on calls"; each non-default look has "Make default" (moves it to the top — the first look is the default).

- OSCE scenarios: titles now "Japanese / English" (cases/*.mjs, build.mjs); out/ rebuilt.
- Flows list: checkboxes + select-all; bulk Export (one JSON list multi-import reads back, with voice) and bulk Delete with confirm. ExportDialog takes optional `data`.
- Flow Avatar: "Choose from your avatars" picker (multi-select grid from Avatars, search, in-use disabled); uploads here refresh the Avatars list (they were already saved there via /api/faces).
- Avatars: delete is one click: card dims with a spinner at once, disappears on success (was silent until reload, so people clicked repeatedly).

## 2026-10-27: Call XML editor, SDK 2.1.1

- voxioagent upgraded to 2.1.1.
- Numbers & calls tab: new "Call XML" card. Edits the flow's `xml` (per flow) through `useFlow().save`. Starts from Voxio's default when the flow has none, checks it parses as XML before saving, and has "Use Voxio's default" (clears it) and "Discard changes".
- placeCall: SDK timeout raised to 60s (the default 15s gave "Couldn’t reach the call service" while the carrier was still placing the call); the timeout message now says the call may still go through.
- Call service host is gpu.call.voxio.in everywhere: default call XML (record/status callbacks, stream wss), docs and Developers curl examples, and VX_CALLBOT in .env.
- placeCall: bare Indian numbers get +91 (10 digits, leading 0, or 91 + 10 digits); without it the carrier dialled them as international and refused (GeoPermissionError).
- Call XML was never saved for dashboard-made flows: blankFlow had no `xml`, and the call service crashes on "" (ParseError: no element found). Default XML now in `lib/dashboard/callXml.ts`; new flows get it, attaching a number fills it in for a flow that has none, and the editor warns when a flow has none and lets you save the default as-is (Save used to stay disabled until edited). Subodh Public School flow (on +918031321074) given the default XML.
- Live test: the message box sat on the card's rounded bottom corner (card has no padding, overflow hidden) and was clipped; the stage now has 18px bottom padding.
- Subodh pilot: second research pass. Read every linked document except exam material: 71 timetables, calendar, committees, PTA circulars, certificates, admission poster. Found timings, scholarships and concessions, minority status and transport managers. Updated docs/research/subodh-public-school-rambagh.md. New docs/research/subodh-questions-for-school.md lists what the school must still tell us.
- Subodh agent hardening (docs/workflows): 18-scenario adversarial test harness over the chat API; prompt rebuilt around root causes found from transcripts:
  - money and dates now in digits (the LLM mis-converted to Hindi words; TTS reads digits);
  - knowledge is notes, not script (copying English text caused language drift);
  - name and area asks are count-free (state counting failed);
  - approved bilingual dodge and not-known lines;
  - bus routes and SC/ST/category dodged per product decision.
  Ack model gpt-oss-20b to llama-3.1-8b-instant (it refused injection lines and spent ~400 reasoning tokens to say "Ji"). Flow now on gemini-3.6-flash; push.mts writes the workflow to the flow's agent row.
- Subodh outage 20:50–21:55 (29 Oct): every turn failed with "upstream". The cause was the quick-acknowledgment step on Groq (llama-3.1-8b-instant), most likely its daily token limit after heavy test runs; OpenRouter was fine. The ack moved to OpenRouter meta-llama/llama-3.1-8b-instruct (ACK_MODEL / ACK_SERVICE in build.mjs) and was pushed live; verified answering again.
- Workflow editor: "Add emotion" stays visible (with a warning) when it is on but the flow's voice isn't ElevenLabs, so imported workflows can turn it off; before, it was replaced by a note and could not be removed, and other voices read cues like [thoughtful] aloud. Turning a switch off now also removes the settings that depend on it (emotion → emotion style).

## Look up knowledge (rag) step wired to knowledge bases

**What changed**
- The workflow page loads the account's knowledge bases into the step's picker (name, passage count, file list in the info).
- Saving connects every knowledge base a rag step uses to the flow (`flow.kbs`), so calls no longer fail at start; the save note names them.
- Plain settings: Knowledge base, How many passages, Try a question (search with the step's own top_k, filter and fields), plus Search using and Save results as on the More tab.
- Developer mode for rag: main (kb, input_variables, output_variables) and retrieval (top_k, entities chips, filter_ with presets, timeout).
- Validation: missing or deleted KB is an error, an empty KB is a warning, timeout has to be in (0, 30], and there is a warning when no later step reads the output.
- `collection_name` and `url` are internal: `spec.internal` keeps them out of every view, developer mode included.

**Files** registry.ts, validate.ts, Fields.tsx, DevSettings.tsx, WorkflowEditor.tsx, dashboard.flows.$flowId.workflow.tsx, knowledge.ts, agent-pages.tsx, workflow.css

- Knowledge is back in the side rail (it had been commented out in dashboard.tsx).
- Knowledge dialogs: Cancel and the action are one joined combination; the source date no longer causes a hydration mismatch (React #418).
- voxioagent 2.2.1: `knowledgeBases.search` was removed from the SDK, so both Try a question features (the Knowledge page dialog and the rag step box) are gone. Uploads still mirror into Neon with `mirrorKb`.

## Knowledge bases move to documents (voxioagent 3.0.0)

**What changed**
- voxioagent is linked from the local build (`file:../../voice-bot-sdk/packages/voxioagent`, 3.0.0) because 3.0.0 isn't on npm yet.
- No more mirroring. The backend writes `knowledge_bases` and `knowledge_documents` to Neon itself. After a write, `mirrorKb` only drops the cached account, and the pages read through Prisma (`include: { documents }`). `knowledge_sources` is no longer read.
- Server: `knowledgeOp` handles create (name, model, settings), rename, settings, delete, retryDocument and deleteDocument. `documentLink` fetches a fresh signed URL each time and never stores it. `/api/knowledge` POST calls addDocument and PUT calls replaceDocument; both are PDF only, up to 50 MB, and pass a 409 message through unchanged.
- Knowledge page:
  - The summary reads documents · pages · passages, and the embedding model shows with a lock.
  - Each document row has a status chip (processing with a spinner, ready, or failed with the error on hover) and open, replace, retry and delete actions. The row notes skipped images.
  - While anything is processing, the page reloads its data every 3 s.
  - The Add dialog uploads and closes, with an Advanced section for chunk size, overlap and metadata.
  - The Create dialog has a model picker ("can't be changed later") and optional chunk settings.
  - A new Settings dialog edits chunk settings and shows image captioning as "Coming soon".
  - CSV and replace-everything are gone.
- The flow Knowledge tab counts documents and warns when a connected base has no ready documents. The rag picker counts ready passages. The assistant's list_knowledge returns documents.

**Files** knowledge.server.ts, knowledge.ts, api.knowledge.ts, dashboard.knowledge.tsx, dashboard.flows.$flowId.knowledge.tsx, dashboard.flows.$flowId.workflow.tsx, store.server.ts, tools.server.ts, types.ts, Icon.tsx (lock), ui.tsx (Toggle disabled), dashboard-pages.css, registry.ts, validate.ts, package.json

## Ask Voxio dashboards: the model picks, the server builds

**Why:** Saved chats used 48K–160K tokens per question, and about a third of the tool calls failed. The root cause is that the model was asked to write our formats (a full VAD spec) without knowing them, so it guessed, failed and retried.

**What changed**
- `spec.ts`: a fixed `MENU` of 13 ready-made widgets on built-in call data, plus `MENU_DEFAULT`, `arrange()` (numbers four to a row, charts two to a row, tables full width) and `fromMenu()`.
- New tools: `create_dashboard(flow, title, widgets[])` and `edit_dashboard(id, add[], remove[], title?)`. Widget ids are an enum, so an invalid request can't be made. `list_dashboards` now returns widget ids.
- Removed: `check_workflow_data`, `get_dashboard`, and the free-form `propose_dashboard`.
- Prompt: the VAD paragraph is now short, with one example and "call data only for now".
- A dashboard request no longer pulls in every flow-editing tool through words like "make" or "add".
- No paid model tests run. Checked locally that menu-built specs validate, don't overlap and fit 12 columns.

**State:** Ask Voxio and Dashboards are still off (`features.ts`).
- Test run (5 cases, Gemini 3.1 Flash Lite): all 5 gave a valid dashboard card with no failed tool calls, at 5.8K–8.2K input tokens and 2–3 steps. Found: #3 ("calls per day…") has no dashboard keyword, so it spent a step on load_tools; #4 linked the card id as vx:dash/… (a broken link before Apply); #2 said "I have created" before Apply; #2 made an extra list_flows call.
- Fixes from the test run:
  - The three dashboard tools always go out, because keywords can't tell "show calls per day" is a dashboard request.
  - The tool result now states that the dashboard isn't saved and has no id until Apply, so the model no longer links it or calls it created.
  - The flow argument says no lookup is needed first.
  - When every call in a step made a dashboard card, the server writes the closing line itself (English or Japanese) and stops, so there's no second model call.
  - Removed the empty "dashboards" group from load_tools.
- Rerun of the 5 cases: all 1 step at 2.5K–2.9K input tokens, with no failed calls, no lookups and no false links (before the fixes: 2–3 steps at 5.8K–8.2K).

## Ask Voxio: test a flow inside the chat

**What changed**
- New tool `test_flow(flow, how: chat|voice)` in `src/server/assistant/tests.server.ts`. It's always sent, and refuses with a plain reason when the workflow is empty. The model receives only "ready", never the flow key.
- The loop yields a `test` event. When a step only made test or dashboard cards, the server writes the closing line (English or Japanese) and stops. The prompt says to use test_flow to test or try a flow.
- New `TestCard` (`src/components/assistant/TestCard.tsx`) runs the Test tab's own `ChatTest` or `BrowserTest`: the same Voxio SDK and widget, the same `getTestSetup`, and saved to Sessions through `saveTestSession` with its message log. It has Test again and Open the flow, and is stored with the chat (`ChatPart` test).
- Styles in assistant.css.
- Not run: no paid model or test calls.

## Ask Voxio: edit any part of a workflow in one call

**Root cause of the old failures:** each change was its own tool call, and each was checked against the whole workflow on its own. Half-built states (a new step not connected yet, a step pointing at one not made yet) were rejected, and the model retried in a loop.

**What changed**
- `edit_workflow(flow, changes[])` replaces propose_step_settings, propose_add_step, propose_remove_step and propose_connections. The changes are set, add, place (put or move a step after another), connect and disconnect (with a Branch path), remove (joins its neighbours by default), rename and start. They're applied in order to a draft, so steps added earlier can be used later, and the result is checked once at the end. All changes go on one card.
- The server holds the knowledge:
  - Each step type's settings come from the registry, minus internal and wiring keys.
  - `mappings`, `next` and `default` are refused as settings, with the way to do it instead.
  - `input_variables` given as a list of names becomes `{name: "str"}`.
  - A new Branch starts with no placeholder paths.
  - A change that makes a step wait for a value nothing provides is refused, with the fix named.
  - Steps left unconnected are listed on the card.
- The tool description covers how a Branch matches (exactly, so meaning goes through an AI field), and that `out_dict.hangup` ends the call.
- Loop:
  - `edit_workflow` is always sent.
  - The server writes the closing line.
  - If the same tool returns the same error 3 times, the loop stops and says so.
- Tests:
  - Logic, free: 14 cases covering every operation and the error messages.
  - Model, Gemini 3.1 Flash Lite on It1, nothing applied: greeting text, insert ask-name, remove, rename + model all took 1 step at about 4K tokens. The goodbye branch went from 9 failures and the step limit to 3 steps at 13K, and the final change is correct (AI field `wants_to_end`, Branch on true/false, Say with hang-up).

## Ask Voxio: edit settings in one call (name, webhook, behaviour, voice)

**What changed**
- `edit_settings(flow, changes[{area, key, value}])` replaces propose_flow_settings and propose_voice. The areas are name, webhook, behaviour (every knob except the Avatar group) and speaking or listening. Each change is checked against the knob's kind and range, or against the provider's own fields and options. Labels work as values ("Orion"), and switching provider fills in that provider's defaults. Object knobs must be set part by part (`inactivity-metadata.max-times`), so parts nobody asked about stay as they are. The card shows one line per part, using labels. propose_looks (avatar) is unchanged and out of scope.
- `voice_options(kind, want?, service?)`: given a request like "Hindi female", the server searches every speaking provider and returns voices, each with the exact changes to make. Gender is only matched where our provider data records it (Deepgram voices, Google's gender setting). Sarvam voices are marked "gender not listed", and confirmed matches come first.
- Loop:
  - Both tools are always sent.
  - The server writes the closing line.
  - A missing `flow` argument is filled from the open flow.
- Tests:
  - Logic, free: 12 cases on It1's real settings.
  - Model, Flash Lite, nothing applied:
    - rename + webhook: 1 step
    - Soniox Hindi/English: 2 steps
    - musetalk: correctly declined
    - Hindi female voice: went from a wrong Google switch in 5 steps to Google Hindi female in 2 steps (9.7K)
    - inactivity: went from a whole-object overwrite that changed interruption-type to 1 step, part by part
- Open:
  - The model also set `inactivity-metadata.inactivity-type` to "message", a value it made up. Allowed part values aren't recorded anywhere.
  - This flow stores `message-type` where the code's default has `inactivity-type`.
  - The Sarvam voice list has no gender.

## Product notes
- Added docs/product.md: what simulated callers test and what they do not (wording for comparisons).
- record_fields: result note now says values are saved per call (was "NOT yet stored").
- docs/product.md: competitor research (LiveKit, Vapi, Retell) shipped/planned.
- docs/LIVE_TAKEOVER_SPEC.md: whisper (plain / Say this / Adopt), hold, resume, safety timeout, record and access.

## Shared dashboards: logins, brand, public
- Dashboard page has a Share panel: Only me / People I give a login (user id + password, caller numbers shown) / Anyone with the link (caller numbers hidden). Brand: name, logo (PNG/JPEG/WebP under 200 KB), colour, light/dark.
- New page /v/<slug> (src/routes/v.$slug.tsx): sign-in or the dashboard, with the brand. Read-only; flow keys never sent; rows don't open calls.
- Server: src/server/vad/share.server.ts (viewer accounts, scrypt passwords, httpOnly session cookie scoped to one dashboard, login rate limit 10/min per IP). api.vad.ts: view, viewLogin/viewLogout, share, addViewer/removeViewer.
- Schema: dashboards.access/slug/brand, dashboard_viewers, dashboard_viewer_sessions. Migration 20261102090000_dashboard_sharing (user runs it).
- Logos now stored in R2 (logos/<dashboard>/<hash>.<ext>); brand keeps the key, pages get a playable link.
- Shared page /v/<slug>: signed-in users get a navbar: Dashboard, Users (add/remove), Settings (Link + sign-in or Link, no sign-in; name, logo, colour, theme). Public pages have a Sign in button for this.
- "Let people create their own account" (dashboards.signup, default on): sign-in page gets Create account; new users appear in Users. Sign-up never replaces an existing user id.
- Access names: Only me / Link + sign-in / Link, no sign-in.
- Sharing settings split into separate toggles: Share this dashboard (owner), Public, Sign up (default off); Users section adds/deletes users.
- VAD users only read: removed Users/Settings from /v/<slug> and the viewShare/viewAddUser/viewRemoveUser endpoints. Public pages have no sign-in.
- Owner page in Voxio: navbar Dashboard | Users | Settings (share, public, sign up, look, delete).
- scripts/vad-share-test.mts: end-to-end sharing test against Neon (real /api/vad handlers). 25/25 pass on It1. Caller-number masking not exercised: no session in Neon has a caller number.
- Dashboard navbar: Ask Voxio button opens the panel; Ask Voxio is told the open dashboard id ("this dashboard"); applying a change reloads the dashboard (vx-applied event).
- Turned on ASSISTANT_ON and DASHBOARDS_ON (src/lib/features.ts); sidebar item renamed Dashboards -> VAD.
- VAD page /v/<slug>: no website navbar/backdrop (SiteChrome skips /v/); own complete styles (font, inputs, buttons, sign-in card).

## VAD pages rebuilt on the dashboard's own parts
- Side menu for a VAD (like a flow's): Dashboard, Users, Settings, Ask Voxio; sections are ?tab. Sidebar item and crumbs say VAD.
- Settings: Access card with toggles (Share this VAD, Public, Sign up), link field + Copy/Open icon group that widens on hover; Look card: Name + accent colour group, Light/Dark + logo group; Delete card.
- Users: User id + Password (show/hide) + Add user as one connected group; users as rows (user id, password dots, last signed in, remove).
- List page: New VAD as one group (flow + Create).
- Edit mode: widget panel with Data and Charts (Bar/Line/Area, then what to chart); drag onto the grid or click to add.
- Fonts: widget titles 16px, tables 16px, notes/legends 14-15px.
- Charts count days/hours in the viewer's time zone (was UTC, so IST calls after midnight fell on the previous day and didn't match the table); plot height leaves room for legend and axis so bars don't run off the bottom.

- VAD button placement now follows Echobotics: range + channel are one joined toolbar with Edit/Save at its right end (db-ltoolbar); widgets use the chart-card header (18px title, hairline, trash icon button at right).
- Ask Voxio locked to Gemini 3.1 Flash Lite (models.server.ts modelById fixed; picker removed).
- VAD fixes from screenshots: Ask Voxio side-menu button reset; Copy/Open full height and equal width; range as toolbar cells; table 17px, titles 19px.
- Open: Sessions per day chart empty while the query returns 1 (27 Oct) + 11 (28 Oct); rendering issue, not checked in a browser.
- Fixed empty VAD charts: the aspect-ratio chart grew its own box (feedback loop), pushing the bars below the card. Charts now fill the space left in the card (flex), with no aspect ratio.
- Ask Voxio: findFlow matches a short key the model padded with invented characters (vk_YievJbFD09), saving the failed step + search.
- Ask Voxio: chat text +2px (min 13px). Top-bar button / VAD menu item / /dashboard/assistant start a new conversation; Ctrl+K and saved chats reopen old ones.
- Ask Voxio: steps are one dropdown (chain of step headings, no JSON); step labels show flow names, never keys; links inside bold render as chips; model name removed from the line under answers.
- Ask Voxio proposal card: lines in a grid (wide rows for before→after); Apply/Discard as one connected group.
- VAD proposal card: plain sentence of what Apply does, a mini layout preview, button named Create VAD / Save changes.
- Ask Voxio writes call lengths as 1m 16s (dashboard format), not 76 seconds. Checked Subodh data: 12 calls, 914s total, avg 76s; correct.
- Ask Voxio: applied/discarded cards fold to their head (Details reopens); fixed stale per-widget lines after a new VAD is applied (isNew = no before). New Canvas (components/assistant/Canvas.tsx): Create VAD / Open VAD opens the live VAD beside the chat.
- Canvas: full view shrinks the page so the canvas no longer covers the chat; Enlarge (whole window) and Open (VAD page in a new tab) as one icon group.
- Login slowness measured: Neon (Singapore) ~0.5s per Prisma query warm, ~2.2s first query (cold), TCP RTT 120-400ms; scrypt ~50ms. VAD viewer login runs its two writes together.
- Ask Voxio: Apply all / Discard all bar under answers with 2+ pending proposals (applies one after another, reports failures).
- Fixed applied cards reverting to "pending" after reload: updateCard calls for one chat raced (read-modify-write of the same message); now queued per chat.
- edit_settings: "voice" maps to the provider voice setting when it has none by that name (Deepgram Aura uses model); errors list key (Label). Fixes 14 failed proposals for roche_au_caller.
- edit_settings: a wrong provider setting returns that provider's full settings + values (same as voice_options), so one retry fixes it.
- Pool timeout on Apply all: act() now runs one user's Apply/Discard/Undo in order (no concurrent saves, no double apply); Prisma pool_timeout 30s unless DATABASE_URL sets one.
- Deploy fix: voxioagent back to ^3.0.0 (npm registry; local SDK is the same 3.0.0). Server build failed on voxioagent/client and /widget because package.json pointed at ../../voice-bot-sdk.
- Ask Voxio eval suite: scripts/assistant-eval (14 scenarios: facts, false premise, pushback, flattery, false claims, limits, language, proposals, vague). Rules + LLM judge (sees tool results). Reports in docs/assistant-eval. Baseline 7/14 -> 14/14 after 6 new system-prompt rules (pushback, no flattery, ask when vague, keys location, no acting on a different flow when named one is missing). Judge capped at 600 tokens (OpenRouter credits low).
- Japanese SP cases (Aya Suzuki, Koga): workflows tested over the gpu agent (inline workflow). Root causes: `emotion: true` injects an English "cinematic" tag layer (1-2 tags/sentence, [laughs]) before the prompt -> emotion off; symptoms bundled in one case sentence -> split into disclosure units A-E with own triggers; Hakata taught as rule lists -> exemplar dialogue. Summariser off on patient + reasoning. Personal-detail anchors and "answer life questions, never invent medical facts" rule.
- Agent server (vx-backend-monorepo, not deployed): a workflow's `fallback_speech` overrides the English llm-fallback-speech, so Japanese agents never fall back to English.

## 2026-11-03 — Koga keeps the Hakata dialect
Testers heard Koga start in Hakata dialect, then switch to standard Japanese. Cause: the prompt let her fall back to standard speech whenever a topic had no example line, and only the opening topics had examples. Fixed in koga_workflow.json (scratchpad; backup koga_workflow.before_dialect_fix.json): she keeps the dialect to the end, every later topic has an example line, and a rule says where 〜とです can go. A one-session check held the dialect on all 11 turns. Still wrong: 「しとりますとです」, 「続いとです」, and too many replies ending in 〜とです. The client should check the example lines with a native speaker. Not uploaded to the dashboard.

## 2026-11-03 — Koga's knowledge rewritten in her own words
Root cause of the broken dialect forms (しとりますとです, 続いとです) and the diagnosis name 狭心症: the model built dialect by adding endings to standard-Japanese facts. The prompt caused this three ways: facts written in medical standard Japanese, base sections (taken from Aya's standard-Japanese template) that said to speak です・ます and translate the case lines, and the ending rules added earlier today. The prompt also carried the case author's material (diagnosis name, physical exam, learning goals). Fix in koga_workflow.json (backup koga_workflow.before_voice_rewrite.json): her knowledge is rewritten as her own Hakata lines; the ending rules and the extra example lines are removed, along with the diagnosis name, physical exam and learning goals; the base sections now use her register; she says she can't remember her mother's diagnosis. Check (1 session, 11 turns): no doubled endings, no 狭心症, varied endings, 8 of 11 replies near-verbatim. Still odd: the health-check and smoking replies, where she reworded her lines (高かとで, せんとです, 吸うばい, やめんとたい思うても), and one reply wrote （カテーテル） in brackets.

## 2026-11-04 — Guide on website: actions now run in the browser
Every Guide on website (llm_webnavigation) action failed in the browser. The engine sent the action name under `type`, but the voxioagent SDK (3.0.0) runs `handlers[action.action]`, so it found no handler and answered `error`. The engine's base prompt also allowed only CSS selectors, while the SDK (and our webnav prompts craft.md and university.md) point at elements by their on-screen text (`target`, `within`).
Fixed in the engine (vx-backend-monorepo, not deployed): `web_navigation_.py` puts every action's name under `action`; actions written with `type` are converted, so existing flows keep working. `assets/prompts/base/web_navigation.md` now uses `action`, takes `target`/`within` by default and `selector` only when the site lists one, and adds `highlight`. The agent README is updated. Checked the reply converter on old, new and malformed actions. Not tried end to end in a browser. The sample replay data in store.server.ts (WEB_STEPS) still uses `type` names; that is display-only and was left as it is.

## 2026-11-09 — Browser actions are recorded with the session
A call's recording and transcript had the agent's words but not what she did on the page; only failed actions left a `[web_action_result]` line. Now every action voicebot dispatches is saved in the session row's `extra.web_actions`: time (`at`, `offset_s` on the recording clock, moved onto the joined file after reconnects), turn, page URL, the action itself (groups with their items and `parallel`), status, `elapsed_ms`, and `reason`/`detail`/`candidates` when it failed. Kept across worker handoff and resume-later; capped at 500 per session.
Backend (vx-backend-monorepo, not deployed): dcs `WebConfig.web_actions`; voicebot `RTCActions.dispatch_web_action` records each result (`_record_web_action`), `WebContext.url`, session handoff and `archive_.py` merge them. Website: `toSession` maps `extra.web_actions` to `webActions` (with what the agent said just before each, from the transcript), so the replay's existing Timeline shows real actions; group items, page, failure detail and "opened the page" added to it. Real rows replace the sample timeline. Checked with ast parse and vite build; not tried end to end.

## 2026-11-09 — No more silence after a later action in the call
First check of the recorded actions (session 48170218): all 12 saved. In 2 spots the call went quiet: after "join Dr Iyer's waitlist" and after "then opening the booking page" the reply ended at the action and no follow-up came. Cause: the one-follow-up-per-turn limit was keyed on `current_turn_id`, which only moves on barge-ins and rollbacks (it stayed 0 for most of the call), so the first follow-up blocked every later one. Fix in tasks: a caller turn (an `out` with a non-empty `user_input`; a synthetic turn's is empty) resets the follow-up and recovery limits (`on_caller_turn`), so it still can't loop. Voicebot: the recorded page drops its query string and hash (the lab URL carried the flow key). Known: the second action after a page change records the previous page (the new page's snapshot comes later). Not deployed.

## 2026-11-09 — Recorded actions name the page they ran on
The second action of a reply that crossed a page change was saved under the old page ("click Book" as /lab/pricing, though it ran on /doctors), because voicebot used the last page snapshot and the new page's snapshot arrives later. Now the SDK adds `page` (location.pathname, no query or hash) to every web_action_ack and navigating message (session.ts `pagePath`), and voicebot records the browser's page, falling back to the snapshot for older SDKs. SDK built, 301 tests pass (3 ack tests updated); website vite build ok. Needs voicebot deploy and the SDK release (website still on the local SDK link).

## 2026-11-09 — Plan: site knowledge for any website
docs/SITE_KNOWLEDGE_PLAN.md: how she learns an unknown site (map + facts), what's stored where (Neon tables, existing knowledge base for facts, browser-only for logged-in areas), drift detection, explore modes, cost (measured on JECRC: 488 pages, ~142k tokens of course content; facts ~$0.03 on Haiku 5.5 Batch), and what we can't do. Found while planning: the SDK snapshot sends `pathname + search`, so `?flow=vk_…` reaches the LLM on every turn (Phase 0 fix, not done yet).

## 2026-11-09 — Site knowledge plan revised after red-team research
Research (8 parallel tracks: security, extension platform/law, liability/DPDP, business, UX, plan red-team, IRCTC user confidence, JECRC buyer) in reports/Web agent extension vs native risks.md, notes in research_notes/. All 17 changes applied to docs/SITE_KNOWLEDGE_PLAN.md:
- New Phase 0 safety floor that blocks extension launch: an action gate in code (0.2) and a speech filter (0.3).
- Snapshot query-string fix moved to a deny-list.
- Private by default; only a cookieless refetch admits pages to the shared map (the "3+ users" rule is removed).
- Numbers tied to their table row and academic year, with Indian formats normalised.
- Main-region fingerprints for drift.
- Corrected the caching and cost claims.
- Verified owners only for "explore alone", plus an owner claim flow.
- New rows in the can't-do table.

New principle 4, from the user: accuracy is identical in extension and native mode; she says she doesn't know instead of guessing. It is enforced in code by a grounding check (3.2) that replaces any unmatched number or date, and the eval checks it in both modes.

## 2026-11-09 — Phase 0 of the site knowledge plan: safety floor built
- 0.1 (SDK `snapshot.ts` `pageUrl`): the page URL sent to the agent drops secret and tracking query keys (flow, token, sid, gclid, utm_*…) and token-like values; `#` fragments are never sent; hash routes become the path.
- 0.2 (SDK `web-actions/gate.ts`, wired into click and fill; overlay `confirm()`): a code gate outside the LLM.
  - Logins, OTPs, PINs, passwords and CAPTCHAs: `handoff` in every mode.
  - Pay: `handoff` in helper (extension) mode.
  - Commits (submit, agree, send, delete) and links to other sites: need a yes. Native mode takes the spoken yes (`confirm: "voice"`, default) or waits for a press of Yes (`confirm: "tap"`). Helper mode always waits for the press, and only a trusted click counts.
  - Trap targets are refused as `suspicious`: a hidden label adding pay/commit/instruction words, invisible elements, covered elements.
  - New reasons `handoff`, `suspicious`, `declined`; widget strings in English and Hindi.
- 0.3 (tasks `actions_/speech_guard_.py`, hooked into `flush_speak` for web sessions): phone numbers, links, emails, UPI ids and card numbers from pages are replaced with "the one shown on the page"; requests for an OTP, PIN or password become a warning. Allowed: details the caller said (spoken digits and "at/dot" emails are normalised) and the flow's new `speech-allow` list (dcs `VoiceConfig.speech_allow`, voicebot services_).
- Agent prompt `web_navigation.md`: how to answer handoff/declined/suspicious, and a "When you don't know" rule (same accuracy everywhere, never estimate or bluff).
- Lab Look card: "Safety gate" option (on the site / Yes must be pressed / like the extension).
- Tests: SDK 316 pass (15 new in gate.test.ts); speech guard 9 pass (tasks/tests/test_speech_guard.py); ast parse ok on backend files; website vite build and tsc ok.
- Not done in Phase 0: per-session and per-account spend caps (they need the billing counters); the "fill only values the user said this turn" check (too strict for dates and dropdowns as it stands).
- Needs a deploy of agent, tasks, voicebot and dcs, and an SDK build (done locally).

## 2026-11-10 — Map-first mode + chat test harness
- **Map first** (`explore: "map"`): she asks Voxio to map the site (sitemap + link walk, ≤150 pages, ~2–3 min, Gemini 3.1 Flash Lite extraction via OpenRouter, facts checked against page text), helps from the open page meanwhile, says once when done, then answers from the map. Allowed only for flow `site-domains`, verified owners, or local. Route: `POST /api/site-knowledge {flow, prepare:true}`.
- **Chat harness** `scripts/webnav-lab/text-run.mts`: drives the real agent server over text, real SDK snapshot/actions in Playwright, real voicebot site block + grounding via `bridge.py`; 10 scenarios with plain-code checks. Last run 9/9 (map-first waits on a server restart).
- Live local map of the lab (port 3001): 134 fetched, 75 page types, 11 facts, 139 links in 115 s, cost $0.02 (52.8k in / 1.5k out tokens, Gemini 3.1 Flash Lite). Fixed a fold race (parallel fetchers deleting a row being updated: per-site queue). Map lines relabelled `explore (map)` so the deployed prompt follows them; new MAP_MISSING line ("I didn't see that on the site — shall I check…") instead of "haven't used this site" after mapping.
- Re-tested map-first (3 forced re-maps, ~$0.02 each): while mapping she now asks instead of navigating. Speech guard replaces the whole secret-asking sentence (OTP reply was garbled). Agent prompt line for `explore (map)` added; the "I've gone through the site now" line still needs the deployed prompt.

## 2026-11-10 — New site mapper (locations, not values)
- Research: `reports/Website crawling edge cases.md`, `reports/Website structure mapping algorithms.md` (notes in `research_notes/`).
- New `src/lib/sitemap/mapper/` (pure, fetch/render injected; no DB, no LLM needed):
  - `url.ts` normalising (tracking params, index.html, trailing slash), skip reasons (assets, documents, carts/logins, facets, traps, stale copies), URL shapes.
  - `robots.ts` RFC 9309 (own group over *, longest match, Allow wins ties, * and $, 4xx = allow all, 5xx = crawl nothing, Crawl-delay).
  - `page.ts` (htmlparser2): sections by heading outline, tab/accordion/details/modal/Elementor panels with the click that reveals them; hidden text with no control dropped; menus as trees (mega-menu groups), breadcrumbs, header/footer contacts, JSON-LD, app-shell / bot-challenge / not-found signals, content-only structure fingerprint, MinHash.
  - `structure.ts` URL templates confirmed by structure (only real variable URLs; ?p= ids stay pages), site menus → nav paths, rule-based page types.
  - `map.ts` probe (robots first, home host, soft-404 probe) → inventory (own sitemaps incl. gz/index, llms.txt, links) → priority fetch with per-template quota (menu/priority pages always fetched), adaptive per-host throttle (429/5xx back-off, Retry-After), manual redirects (never fetches another host), canonical/near-dup/parameter-variant dedupe, language versions skipped, selective rendering, login redirects recorded → templates, menus, page types → location index (sections, inferred sections on unfetched template pages, documents, off-site portals) → coverage report.
  - `locate.ts` location records + deterministic search (synonyms incl. Hindi/Hinglish, intent → content kind/page type) and `describe()` ("Pricing, under the “Lab tests” tab").
  - `render.ts` optional Playwright renderer: blocks images/fonts, clicks tabs/accordions and marks revealed panels.
- Mock sites `scripts/sitemap/mock/sites.ts`: clinic, university, district government (S3WaaS-like), Shopify-like shop, docs, busy host, robots-down, SPA. Tests `scripts/sitemap/mapper.test.ts`: 18 pass (32 with the old sitemap tests); tsc 0 errors; vite build ok.
- CLI: `node --experimental-strip-types --no-warnings scripts/sitemap/map-site.ts <url> [--render] [--seed=url] "question"`.
- Finding: `/lab/*` is admin-only, so a logged-out crawler is redirected to /login. The old mapper never saw the lab pricing page (that's why the fee was "missed"); the new one reports "need a sign-in".
- Added deps: htmlparser2, domhandler. Not wired into `crawl.server.ts` / DB yet (needs a schema decision).

## 2026-11-10 — Mapper: LLM step + real-site evaluation
- `src/lib/sitemap/mapper/llm.ts`: OpenRouter client with per-call token/cost accounting; `describeSections` (grounded "what's here" phrases for vaguely headed sections); `pickLocation` (LLM chooses one of the top-12 keyword candidates, or none).
- Fixes from real sites: DNS/network failure reported as "unreachable" (not robots); app-shell sites (same shell on every URL) are rendered, soft-404 probe skipped for shells; quota counts only good samples and widens when budget is left; menu fallback from links on most pages; near-duplicate needs the same title; main-content sections never collapse to "every page"; 429 gets two retries; renderer clicks ≤12 controls, shorter waits; contact/support/customer-care synonyms.
- `scripts/sitemap/real-eval.ts` (8 real sites, 39 questions). Final run: LLM pick 29/39 right, keyword only 15/39. LLM cost $0.0284 for all 8 sites (160 calls, 68.6k in + 7.5k out tokens): ~$0.002–0.006 per site for section phrases, ~$0.0003 per question.
- Open: client-rendered department pages served as identical HTML (sdmh.in) are marked duplicate instead of rendered; JS-app sites need parallel rendering (jaipur.rajasthan.gov.in: 23 of 80 pages rendered in 98 s); 80-page cap misses pages on big sites (Arch wiki "Pacman").

## 2026-11-10 — Complex questions + hospital/government fixes
- Research: `research_notes/Visitor question types/notes.md` (13 question types, per-sector intents, scoring).
- Fixes: pages whose server HTML is identical at different URLs (client-filled, sdmh.in) are rendered, not dropped as duplicates; render budget rises for them; JS-app sites render up to 60 pages, trackers blocked, shorter waits; lines repeated on most pages (div-built headers/mega-menus) are stripped from every page and indexed once as "Site header and menu"; one-edit fuzzy word match in search (aadhaar/aadhar).
- `answerQuestion` (llm.ts): split into needs → per-need candidates (rewrite + original words) → one pick call per question.
- `scripts/sitemap/complex-eval.ts` (55 questions, 7 sites; `--cached` reuses maps). Result: LLM split 43/55 right, 0 made-up places; keyword top-1 24/55 (made up a place for all 7 not-on-site questions); LLM single pick 32/55. Cost $0.0588 for the run; ~$0.0006 per complex question.
- Open: picker sometimes says "not on the site" for things that are there (hostel, visiting hours, emergency/customer-care numbers): it sees only a section's first lines. Next: show the lines that match the question.
- 2026-11-10 (cont.): grader no longer counts B.Tech Fashion Tech fees as "B.Tech fee"; main language read from the home page before sitemap URLs (language copies skipped from the start); picker told how to use inferred sections. Full 55-question re-run from cached maps: 41/55, 0 made-up places ($0.06). Regressions traced to a bad cached gov map (51 unrendered shells) — needs a fresh map; generic "B.Tech fee" still lands on one programme (should ask which, or use the fee-structure page).
- Fetch on demand (`mapper/ondemand.ts`, `answerQuestion(..., { fetchHtml })`): strong candidates the map never read (link-only / inferred) are fetched at question time (≤3, no LLM) and their real sections replace them. Picker sees each place's buttons (book/apply prefers the header button); may ask back ("Which B.Tech branch?") but must still pick; only a real "?" question is kept. Language copies (/de/, /pt-BR/) dropped from candidates. Near-duplicates must share title AND h1 (gov site titled every page alike: 208 → 835 locations, 3/8 → 6/8).
- Full re-run: 45/55 right, 0 made-up places (gov fresh map + 6 cached), ~$0.07. Remaining misses are mostly coverage (pages never fetched on big sites) or strict grading (cal.com "talk to sales" → /talk-to-sales graded wrong).

## 2026-11-10 — Versioned map storage (docs/MAP_STORAGE_PLAN.md), steps 1–6
- `mapper/hash.ts`: masking (money/date/time/id/n), 128-bit FNV hashes, section S / V, page, template, membership, menus, root, location keys. Prose never shapes S; label:value lines do. Pinned output shared with the SDK copy.
- `mapper/versioned.ts`: `toStored` (keys, S/V, starting volatility live/daily/stable), `storeLocations`, `pageStructure`, `diffLocations` / `diffBy`.
- Prisma: SiteMap, MapVersion, MapTemplate, MapPage, MapLocation (rows carry from/toVersion: copy-on-write versions), MapReport (coalesced change reports), MapBudget + MapUsage (site / user / org). **Needs `prisma db push` + `prisma generate` (user).**
- `server/sitemap/mapstore.server.ts`: `publish` (advisory lock per site, diff, close + insert, version row, pointer move in one transaction; no-op when nothing changed), `loadVersion` (cached per version), `loadCurrent`, `cleanup`, client hash / page state.
- `server/sitemap/update.server.ts`: `handleReport` (known / first hash recorded / coalesced / A↔B variant / budget / server re-reads the page itself: noise vs applied → new version), `mapAndPublish` (full map → version), budgets (site 20/h 200/d, verified 100/h 2000/d, user/org uncapped but metered), `acceptReport` (flow + site-domains/owner/local auth).
- Routes: `POST /api/site-map-changed` (202, background), `POST /api/site-knowledge {flow, hashes:true}` → map version + page hashes.
- SDK: `web-actions/maphash.ts` (vendored copy), `pageShape` / `pageStructureHash` from the live DOM, `MapChangeWatcher` (compares on every settled page, one report per page per session, logged-in pages never), `mapPageKey` (same normalisation as the server); wired into session; exported for the extension.
- Tests: website 46 pass (hash 10, versioned 4, mapper 18, old 14); SDK 332 pass (new maphash 7); tsc clean both; vite build ok. `scripts/sitemap/mapstore.itest.ts` (DB integration: v1/no-op, record/known, noise, applied v2 with v1 intact, 30-report burst → one update, concurrent publishes serialised, cleanup) waits for db push.
- Not yet: step 7 (prepare/forCall + voicebot site block read locations from the stored version), two-fetch volatility learning, cleanup schedule.

## 2026-11-10 — Staged mapping + change-detection test matrix
- Staged maps (plan §10b): `map.ts` stages 4–7 are `build(final)` on a copy of the pages; `onStage` gets a partial map every `stageMs`. `mapAndPublish` publishes each stage (reason `stage`, `MapVersion.remaining`: unread menus/templates, documents, done, ETA) and keeps `SiteMap.mapping` (running/done/failed). `remainingOf` in versioned.ts. `knowledge.server.ts`: `placesFor`, `mapHashes`, `wherePlaces`; `prepare` also starts `mapAndPublish`; route branches `{flow, hashes:true}` and `{flow, domain, where, version?}`.
- Fixes the tests found:
  - Template S depended on WHICH members were sampled (each product's own title was in its hash): now the sections most samples share, with each member's title masked. One product with an extra section is not a layout change; a section on every product is.
  - Removing a product from a grid moved the listing pages' S (and the root): listing cards naming a template member ("Indigo Cotton Kurta₹2642") now count as one `#item`. Table rows and "label: value" lines naming one ("MBA | ₹95,000") still count: a new fee row is structure.
  - A↔B variants could never be accepted in practice (later reports coalesced first): a hash the server already read as noise, from 3+ browsers, is now a variant (page state `variant`, hash in `altHashes`), so those browsers stop reporting.
- `scripts/sitemap/changes.test.ts` (23, pure): every mock site deterministic; university fee / session year / eligibility % = values (root same), prose = nothing, new accordion / renamed heading / new fee row = structure on that page only, new menu item = menus + root; shop live price + stock per request = values (live volatility), delisted product = membership only, Warranty tab on every product = template S; clinic rotating testimonial = nothing, new button = structure on /pricing, fee = value; staged map: partial stages say what's left, final root = unstaged root.
- `scripts/sitemap/changes.itest.ts` (10, DB): staged `mapAndPublish` (stage versions then full-map, remaining done=1, mapping done, stage version still readable, final root = unstaged); concurrent calls join; unknown page / first hash; A/B variant → known both ways; fetch failure → unverified + may-have-changed, cleared by the map's hash; over budget (MapBudget row) → may-have-changed, applies once lifted; rendered page never re-read; intake refuses bad body / url / other origin / reserved host / unknown flow.
- Totals: website unit 69 pass, DB 17 pass (with mapstore.itest), SDK 332 pass; tsc clean; vite build ok.
- Note: a renamed PDF (new URL) is a new document location, by design.

## 2026-11-10 — Voice island GUI (SDK)
- New `web-actions/island.ts` (SDK): a pill-shaped status bar ("dynamic island") with an orb that follows the voice level, a state line, a 2-line live caption (`lang="hi"` for Devanagari), and mute, expand and stop buttons (44px). Asking for a Yes shows the full question in the island with a trusted-click Yes and a Stop. The expanded view adds a "What I did" step log (last 4) and a Move button.
- Placement: 6 spots (top, bottom and each corner). Drag snaps to the nearest spot, the spot is remembered in localStorage `voxio:island`, and the island steps to the other edge when the target sits under it. Reduced motion is respected and a polite live region announces changes.
- Wired through overlay, runner and session: voice state, captions, level, mute, and a step label per action (`stepLabel`). Opt in with `indicator: "island"`, `position`, `island: {theme, labels, draggable, captions}`. The default stays the pill.
- Tests: `test/island.test.ts` (7 tests), overlay test updated; vitest 341/341, tsc clean. Screenshots: `scripts/webnav-lab/gui/shot.mts after` → `gui/shots/after`.
- Research: `reports/Voice agent widget GUI design.md`.

## 2026-11-10 — Prompt caching (backend + harness)
- Prompt order was already cache-friendly: fixed system prompt → stored history → per-turn page/date/guidance last (`web_navigation_.py`, `_with_page`, `with_supervisor`). No reordering needed.
- `llm/clients/openrouter_.py`: one `_body()` for all three call paths; optional `provider` from config (commented example in `agent/config.yml`) to keep calls on one provider so its cache is hit; logs `prompt tokens , cached` per call.
- Harness `run.mts`: records `promptTokens` / `cachedTokens` per case and `cachedShare` in the summary (cost already comes from OpenRouter's billed `usage.cost`, so cache discounts show up automatically).
- Not verified yet (no credits). Needs backend deploy.

## 2026-11-10 — Web-nav lab: all GUI options
- `/dashboard/webnav-lab` "Look" card: Position now has all 6 spots (corners for the island), plus Island drag on/off, captions on/off, theme (dark/light/auto), and moving cursor show/hide. Island hint updated.
- `/lab/$page` passes them to the SDK (`position`, `island {draggable, captions, theme}`, `cursor`). SDK rebuilt (local link); vite build and tsc clean for these files.
- Lab regrouped into dashboard setting cards (Section/Row, Label + info, SegmentTabs, Toggle, NumberUnit); laid out in columns (`.db-lab-grid`, auto-fill 380px): flow / open / action style on top, settings below; colours as a swatch row.
- Lab layout fixes: segmented buttons and long dropdowns sit under their label at full card width (`db-lab-stack`); colours are one row of 5 round swatches.
- ▶ Play demo (lab site log panel): `src/lib/lab/demo.ts` plays a fixed script per page through the SDK's real WebActionRunner with the chosen Look (no call, no LLM, no backend): faked voice states, captions and level; book page = 3 parallel fills, select, rich editor, then the gate asks before Confirm booking. Checked headless: fills land, island shows step + ask.
- SDK `stepLabel`: a group of only fills reads "Filling N fields".
- Scripted greeting (no LLM) on the lab: rewrites the chosen flow's first `out` step to speak with `<|web_action|>` markers + an `actions` list (Booking: navigate → 3 parallel fills → doctor → reason → highlight Confirm; Tour: Doctors → late button → Hindi button). Real TTS and real action path, no LLM: ends with 3+ words after the last marker so no follow-up turn. Original kept in `workflow.ui.lab_greeting`; "Flow's own" restores it. No backend change needed.
- Lab default look is now the island.

## 2026-11-10 — Island rebuilt as a real Dynamic Island (SDK)
- `island.ts` rewritten: one black shell that morphs (width/height/radius on a spring via CSS `linear()`; cubic-bezier fallback) between forms by meaning — listening (compact, green orb + voice bars), thinking (dots), speaking (long, her words, indigo bars), working (spinner + step + n/m), done (✓ flash, or ! amber with the failed step), asking (tall, amber, Stop/Yes; the only form that grows by itself), open (tap: words, "What I did", Mute/Move). Each form's view scales/fades in as the last blurs out. Grows out of a dot on start, shrinks back on end.
- Split bubbles: Stop always beside the island; a mic-off bubble buds out while muted (tap to unmute). Centred spots keep island+bubbles centred; corners put bubbles on the inner side.
- Fixed a class clash (`.ring` with the overlay's target ring → `.spin`). 3 new tests (forms, failed flash, mute bubble + tap to open): SDK vitest 344/344.
- `scripts/webnav-lab/gui/reel.mts`: records every form as video (desk + phone) plus stills → `gui/shots/reel/`.
- Island: Mute is now a permanent bubble opposite Stop (amber + pulse while muted); muted reads "You’re muted" with still amber bars instead of "Listening".
- Pill redone by meaning (same states as the island, in the site's colours, one line): dot = who is active (green you / site colour her / violet thinking / amber muted); her words replace the text while she speaks; working keeps "Assistant is guiding you" + "· step" + n/m + Stop; ✓ / ! flash after; Mute button for the whole call; asking puts the full question on its own line with Mute/Yes/Stop under it; width springs between contents. New labels: thinking, muted, done, failed, mute, unmute. 2 pill tests; SDK 346/346. `reel.mts <tag> pill` records the pill.

## 2026-11-10 — Glow redesigned by meaning; island is the SDK default
- SDK `overlay.ts`: `indicator` now defaults to `"island"` (types.ts + docs updated). Tests that read the pill set `indicator: "pill"` explicitly (user-input, overlay-states, island pill tests). 346/346, tsc clean, `pnpm build` done.
- Glow: masked edge ring and an inner haze. States: green while the visitor talks (follows mic level), her colour breathing with her voice while she speaks, a light flowing round the edge while she works (transform-only spin), amber pulse when asking, off when muted. The pill becomes a badge hanging from the top edge, shown only while working, asking or flashing ✓. Respects reduced motion.
- Reel: `reel.mts glow glow` → `scripts/webnav-lab/gui/shots/glow/`.
- Website not rebuilt.

## 2026-11-10 — Island history bubble
- SDK `island.ts`: a history bubble (clock icon) sits on the far side of Mute and appears once something has happened. A dot marks new entries. Tapping it opens a panel, "Earlier in this chat", that lists her finished sentences, steps ✓/!, and questions with the answer (Yes/Stopped), grouped under a page heading with the time. Clear empties it, and Esc closes it.
- Kept in `sessionStorage` (`voxio:island:history`, last 80 entries): it survives page navigation in the tab and is gone when the tab closes. The visitor's own words aren't recorded, because the island doesn't receive their transcript. The new `island.history` option (default true) turns it off. `Island.history()` returns the entries.
- Tests 347/347 (a new history test; the step-list test is now scoped to `.log`). tsc is clean and `pnpm build` is done. Reel stills are in `shots/reel/12b-history-*`, `12c-history-corner-*`.
- Follow-up: the history bubble now sits right next to the island, and Mute (plus Stop in a left corner) moves out one place, sliding on a spring. When her words, a ✓/! flash or a question leave the island, a black drop peels off the shell and flows into the history bubble, which bumps (Web Animations, transform and opacity only, 520ms). Skipped with reduced motion or while the panel is open. Path checked by sampling: island centre → bubble centre. 347/347, SDK built. Reel still `5a-merging-*`.

## 2026-11-10 — The visitor's words on the island (via the workflow)
- How it gets there: the flow, not the backend. A silent `out` step with `variables: ["user_input"]` runs in parallel with the web-navigation LLM step from the same input step (the same pattern as `transcription` in `admissionsCall.ts`). The voicebot mirrors it to the browser as `{"agent":{"out":{"user_input":…}}}`.
- SDK `session.ts`: new `transcript` event, fired when an out packet without `speak` carries the required input key (or `user_input`). The session passes it to `runner.hear()`, then `overlay.hear()`, then `island.hear()`.
- Island: a new "heard" form shows the visitor's words in green quotes until she starts speaking, or for up to 5s. They're kept in the history as `you` (› marker), and they flow into the history bubble like her words do. When the history bubble shows, the centred group shifts by half a bubble so it stays centred (Mute was clipped on phones).
- Lab: a new "The visitor’s words" section has a toggle that adds or removes the `lab_heard` out step and wires it into every input step that leads to `llm_webnavigation`. It's saved on the flow and applies from the next call. Not tried on a live call yet.
- Tests 349/349 (a session transcript test and an island heard test). tsc is clean, the SDK is built. Reel still `2b-heard-*`.

## 2026-11-10 — One engine for island, pill and glow badge; drag anywhere
- What was wrong with the pill: a separate, older engine. It was a thin white status strip like a toast, used system labels ("Assistant is with you / guiding you", cut off on phones), had a static dot (no voice), and had no history, heard words, Stop through the call, or dragging.
- SDK: `Island` gains `variant: "pill"` (white, one row; only a question grows; her words on one line that keeps the end in view, with the start fading out) and `quiet` (only shown while she works, asks, flashes, or is opened). The overlay now builds the island engine for every indicator except "none": "pill" uses the pill body, and "glow" uses the pill body docked at the top, quiet, plus the edge glow. The old `.bar` is hidden for every indicator; its code is still there but nothing shows it, so it can be removed later.
- Drag anywhere: dropping keeps it exactly where it was let go (offset from the nearest spot's edges, so it grows away from that edge and the bubbles/panel open the right way). It's remembered per body (`voxio:island`, `:pill`, `:badge`). Move still steps through the six spots. Dodging still flips to the other edge and comes back.
- Glow: the edge now turns amber while asking with the island engine (the ask path returned before setting it).
- Tests 350/350 (pill, quiet badge and free-drag tests replace the old bar-pill ones; the user-input tests read the island). tsc is clean, the SDK is built. Reels: `shots/pill`, `shots/glow`.

## 2026-11-10 — Pill as a real pill; island items 3–7
- Pill: one capsule now. The bubbles sit flush on a shared white track (`::before`, sized by `--tl`/`--tr` from which bubbles are on which side), so it reads [mic | history | what's happening | stop]. They don't split off; only a question or the open card rises out of it. The island keeps its separate bubbles (`--gap` is a CSS var: 8px island, 0 pill).
- 3, what she's touching: `runGroup` calls `overlay.target("Programme → B.Tech", n, m)` per item (`targetLabel`), and for a parallel batch the field names together. On the island it's a line under the step, and tapping it scrolls to the last element she pointed at. In the pill it takes the step's place. n/m is per item.
- 4, talking over her: while she speaks, the session passes the visitor's level to `island.over()`. Above 0.18 the shell gets a green edge and her bars dim. It doesn't claim she stopped (the server decides barge-in).
- 5, honest waiting: the session maps "connecting" to "reconnecting" (after a drop, amber dots, "Reconnecting…") or "resuming" (a saved resume after a page load, "Opening the page…").
- 6, typing: a "⌨ Type instead" button in the opened island shows a text box. Send calls `session.sendText` (as user_input) and shows it as the visitor's words. The button is hidden when there's no text path or with `island.typing: false`.
- 7, suggestions: `island.suggestions: string[]`. After 8s of quiet while listening (not muted, nothing else going on), a one-row "Try asking [chip]" form shows, rotating every 4s. Tapping a chip asks it.
- Lab: "Let them type" toggle and a "Suggestions when quiet" field (default: B.Tech fees, Hostel fees, How do I apply?). Removed the old pill text rows and the "island only" hints (all bodies support every spot now).
- Tests 357/357 (7 new). tsc is clean, the SDK is built, the website type-checks. Not tried on a live call.

## 2026-11-11 — Glow completed (by meaning)
- What was missing: in calm states only an edge colour showed, with no words and no Mute/Stop/history (the badge was hidden), which broke "Stop and Mute always reachable". Muted turned the glow off (looked like the call ended). Connecting, thinking and opening the page were dark. A finished step didn't touch the edge. The visitor's words, talking over her and suggestions never showed.
- SDK: the island emits `onState({form, voice, muted, over, bad})`, and the overlay maps it to the edge with `edgeFor()`, so one source of truth drives every form. Edge states: listen (green, follows mic), speak (her colour, follows her voice), you (green, their words), over (green, talking over her), work (flowing light), wait (slow light: connecting/thinking/opening the page), lost (amber pulse: reconnecting; outranks everything but a question), muted (dim amber; never off while on the call), done/bad (green/amber pulse that settles), ask (amber pulse). Reduced motion stops all of it.
- The badge is now a tab (`docked`): the pill body hanging from the top edge, square where it meets it, always visible on the call (Mute, history, Stop, her words, the step). Dragging it away makes it a floating pill.
- Tests 357/357 (the glow test walks every state). tsc is clean, the SDK is built. Reel: `shots/glow`.

## 2026-11-11 — Launcher: try the agent on any real website (no extension)
- `scripts/webnav-lab/visit.mts <url> [--flow <key>] [--indicator island|pill|glow] [--check]`: bundles `voxioagent/widget` (the linked SDK), opens a real Chrome window (the Chrome channel, else Playwright's Chromium) with a kept profile (`.visit-profile`, gitignored), and injects the voice button and island into every top-level page before the site's scripts, so page loads resume the call. Inside that window only: CSP is bypassed, voice-server requests get CORS headers via `ctx.route` (the server's `ALLOWED_ORIGINS` only lists our sites), and the mic is allowed. Settings come from env and are never printed: FLOW_KEY or --flow, VX_VOICEBOT (else voice.voxio.in), optional VOXIO_USER_KEY (sent as user_api_key, like the Test tab). Session events go to the terminal as `[vx] …`.
- Checked with `--check` (headless, no call): the button and session mount on github.com/about (strict CSP). jecrc.edu.in doesn't resolve, and jecrcuniversity.edu.in timed out from here. Not yet tried: a real call through the CORS route.

- visit.mts launcher: flow key falls back to VX_FLOW_API_KEY; new `--customs <file.json>` sends a per-call flow overwrite (voicebot `customs`: nodes, variables, start_node…), so any flow key can run a web-nav graph. Untested against a live call.

## 2026-11-11: real-site testing with mapping on connect

- **Launcher (`scripts/webnav-lab/visit.mts`):**
  - The flow defaults to the web-nav lab flow, read from Neon and never printed. `--flow` and `FLOW_KEY` still override it.
  - The customs default to `webnav-customs.json`; `--no-customs` turns them off.
  - When a call connects, the site is mapped on this machine with the scripts' mapper (no database, no LLM, up to 150 pages). Progress shows on the island. The map is cached in `.maps/` for 7 days; `--remap` maps again.
  - When the map is ready, the call restarts once with the site outline in her prompt.
  - `--check --map` runs the mapping without a call.
- **`webnav-customs.json`:** a general web-nav graph built from the lab flow, with node names prefixed `vx_` so it can merge onto any flow.
  - The prompt is written for a site she has never seen: the open page first; never invent URLs; read changing figures on the page; fill a whole form in one turn and ask for missing fields together; never type passwords, OTPs, card or ID numbers; confirm anything that can't be undone; one or two spoken sentences in the visitor's language.
- **SDK:**
  - `session.learning(p, done)` drives a new island progress line: "Learning this site · n of N pages · about m min left", with a bar. The same line shows on the pill and glow.
  - When mapping finishes, a "gone through the site" flash appears and an entry goes into the history.
  - Tests: 358/358; tsc clean; built.
- **Verified:** jecrcuniversity.edu.in mapped in under a minute: 150 pages read of 523 found, about 3,400 places. The outline is about 12k characters, with 32 read pages listed alongside the menus.
- **Not verified:** a live call through the launcher (the general prompt, the restart, how the island looks during a real call).
- **Production gap:** the server-side "map first" path needs the website deployed, because `/api/site-knowledge` returns 404 on voxio.in. The voicebot calls voxio.in by default (`SITE_KNOWLEDGE_URL`).
- Fix: `webnav-customs.json` new nodes now carry `input_variables` (server 422). Passes the backend `apply_customs` check locally, except the per-node-type parameter check, which needs the agent server.
- **Stop now stops everything:** her voice is muted at once, her reply is cut off, and the island switches to listening. Any further actions from that reply are refused ("stopped"). This lifts when the visitor speaks again: through their echoed words, by talking above 0.18 loudness, or by typing.
- **Copy history:** a Copy button in the island's history panel. It copies one line per entry with the time: pages, You / Agent words, ✓ / ✗ steps, and questions.
- **Prompt:** "show the way, don't jump". She clicks the link, tab or menu on the open page and uses navigate only as a fallback. The outline now gives menu click paths; maps saved before this are reworded when loaded.
- **SDK:** 358/358 tests pass, tsc is clean, and it's built. **Not verified:** a live call.
- **Next:** drop the round voice button; the island, pill or glow itself becomes the connect control, with an idle state.
- **No round button:** the island, pill or glow's tab is now the way in.
  - Before a call it rests on the page as "Ask about this site" with a mic; tapping it starts the call. While connecting, the call's own island takes over in the same spot.
  - SDK changes:
    - New `launcher` option on the voice button: "indicator" by default; "button" restores the circle, which also shows when web actions are off or the indicator is "none".
    - New `island.rest()` and `overlay.rest()`.
    - The island now shows during "connecting".
    - At rest, the pill's track hugs the visible bubbles.
  - Tests: 359/359; built. Checked on jecrcuniversity.edu.in with screenshots for island, pill and glow at rest.
  - **Not verified:** a live tap-to-call.

## 2026-11-11 — JECRC (university) pass: search, PDFs, lookup per question, eval
- **Search (`locate.ts`):**
  - Sections repeated on 4 or more pages, such as the site-wide fee teaser that sent "BBA fee" to the business-school page, now rank lower unless their heading matches the question.
  - A table row named in the question gets a boost.
  - For apply questions, an application portal on another host ranks first and payment links rank last.
  - Probe: 10/10 JECRC questions land on the right page. Mapper tests: 69/69.
- **PDFs (`map.ts`):** fee, prospectus and brochure PDFs are read into the map with unpdf. Only the launcher passes `readDocument` for now; the server map path doesn't read PDFs yet.
- **Outline:** a "Where common questions are answered" block (fees with every table row, hostel, apply, last date, eligibility, scholarships, contact, refund, placements).
- **SDK:**
  - A portal on another subdomain of the same site (`.edu.in`, `.co.in` aware) opens in a new tab.
  - The island shows the connecting state.
  - Stop shows "Stopped" and changes state.
- **Eval:** `visit.mts --eval evals/jecrc.json` types 10 questions and checks page, stay and spoken figures.
  - Run 3: 5/10. Fees were right every time (BBA ₹1,40,000; B.Tech CSE ₹2,45,000 in Hindi), she stayed on /fee, and she answered that admissions are closed.
  - Fixed the false checks: the phone answer no longer needs a page change, and the hostel answer must include a figure.
- **Found:** after a navigate she said "this should show the charges…" and then never read the page. The backend guessed from how many words she said after her last action (under 3 meant "she stopped, follow up"). It also allowed only one follow-up per question, so menu → submenu → page stopped after one click.
- **Replaced the guess with her own choice (`then`):** her reply now carries `"then": "look" | "listen"`.
  - look: she gets the new page next turn. listen: the visitor is next.
  - The backend follows it. It still never follows up after a question or a failed action. Replies without `then` (older flows) keep the old 3-word guess.
  - No cap on follow-ups: she decides each one herself. Each `done` note now ends with "(step N, Ts into this request)", and the prompt tells her to stop and say where she is when there's no progress or about 20 seconds have passed. More than 8 in a row is only logged (`FOLLOW_UPS_LOGGED`). Stop and the visitor speaking still end the chain.
  - Files: agent `web_navigation_.py` (`_web_reply` returns `then`), `prompts/base/web_navigation.md` (schema, rule, examples), tasks `actions_/task_.py` (`on_web_reply_done`, a counter instead of the one-per-question limit). Customs: `then` added to `vx_guide` outputs and `vx_response`, and the prompt line that told her to keep talking after opening a page is reworded.
  - Checked: the files parse. Not run: the backend's own tests (Windows blocks the backend's Python) and a live call.
- **Backend update needed (deploy):**
  - voicebot `site_knowledge_.where_places` and `web_context_.adecorate`: a lookup per question.
  - `tasks/llm_/task_.py`: `adecorate`.
  - agent `web_navigation_.py` and its prompt, plus `tasks/actions_/task_.py`: `then` and the follow-up chain.
- **Website deploy needed:** `/api/site-knowledge` returns 404 on voxio.in. Run `npm install` (unpdf). Switch voxioagent back to npm before deploy.
- **Still open:** menu clicking across several steps, which shows up in the headless 800×600 run with the hamburger menu; two-fetch live learning.

- **Eval run 4 (backend with `then`):** the script reported 7/10, but the pass rules were too loose. Re-graded by hand: about 4/10.
  - She opened scholarships, refund and fee twice, and the hostel page by a wrong click then the right one. The cause: after a reload the follow-up turn ran on the OLD page's snapshot.
  - **Backend fix:** `wait_for_resume` waits up to 4s for the new page's snapshot (`RESUME_SNAPSHOT_WAIT`, `snapshot_seen`, voicebot `rtc_actions_.py`).
  - Apply: "APPLY NOW" was ambiguous twice. The old check passed it just because she said "portal".
- **Stricter eval:** a pass needs all of: answered (the `say` pattern in one sentence), right place, `reach` (the action worked), no repeated step, no table separators read aloud, and the answer within 25s.
  - Warnings for jumping by URL, answers over 60 words, and recovered failures.
  - Timings per question: first word, answer, done, plus a timeline of each step.
  - It waits for her voice, not every state flip, so long answers no longer time out. The window closes only after she finishes.
- **Customs prompt:** say the one figure from a table and never read a row aloud; for an ambiguous control, retry with `within`.
- **Replaced the 4s wait with a real "page loaded" signal:**
  - SDK `SnapshotWatcher`: every `page_snapshot` carries `ready`, which turns true once the load event has fired and the DOM has then been quiet for 1s (3s cap). The page is sent again when it turns ready.
  - Backend: `rtc_actions_.page_ready` is set by a ready snapshot; an older SDK without the field counts as ready. `session_._wait_for_resume` now waits for "rejoined, then ready" under the one existing reconnect deadline, and `RESUME_SNAPSHOT_WAIT` is removed.
  - SDK tests: 362/362, including a new ready test; built. Backend: the files parse; nothing was run.
- **Testing one question at a time** (`--only N`):
  - Q1 (BBA fee): fixed to a pass I agree with. She clicks the fee link (no jump) and answers by 10.7s, down from 17.4s.
    - Test fixes: it waits up to 25s for her next sentence after a page load (it used to stop too early), and logs each action when it arrives (`[vx] asked …`) because a click that loads a page never reports back.
    - Prompt (customs, and the base prompt in the backend): when the answer is already on the page, answer in the same reply as the scroll or highlight; no turn just to scroll.
  - Q2 (B.Tech CSE, Hinglish): figures right, but she spoke a wrong amount ("₹2,45,000 (do lakh pachees hazaar)" is 2 lakh 25) and opened the page twice (the old-page bug, its fix not deployed).
    - Backend fix `agent/.../llm_/amounts_.py` `say_amounts()`: code turns every rupee amount into digits with Indian units ("2 lakh 45 hazaar rupaye" / "2 lakh 45 thousand rupees") and removes the model's own number words. Phone numbers, years and percentages are untouched. Tested on real replies.
    - Base prompt: amounts as digits with units, never spelled out; one script per reply.
    - The eval now has `notSay` (fails on wrong number words or Devanagari in a Roman-script reply).
  - Q3 (already on the fee page): answered in one reply with a highlight, but in Hindi number words inside an English reply ("pachaanve hazaar rupees"). The base prompt's old amount rule causes it, and its fix is not deployed.
- **Backend update needed:** page ready (`rtc_actions_` and `session_`), `amounts_.py`, `web_navigation.md` (the amount rule and the "answer in the same reply" rule).
- **SDK:** the page snapshot carries `ready`; the build is local only, and the npm publish is still needed.
- **Always open the page (mandatory for now):** the customs prompt makes her read every figure from the open page, never from the site map, and open the right page first. The eval requires the fee, hostel and contact pages for those questions.
- **English only for now:** Q2 is "What is the B.Tech CSE fee?"; Hinglish comes later.
- **`amounts_.py` v2 (backend):** removes a bracket that only repeats an amount ("(₹1,74,000)", "(two lakh forty-five thousand)"), and turns "hazaar" into "thousand" in English replies. Rewritten with Write after a heredoc stripped the `\b` escapes again.
- **Q1–Q3 all pass and I agree with each, judged by reading every run** (backend with `then`, page-ready, `amounts_` v2):
  - Q1 BBA fee: clicks to /fee and answers "1 lakh 40 thousand a year, tuition 95 thousand" at 14.6s.
  - Q2 B.Tech CSE: clicks to /fee and answers "2 lakh 45 thousand a year, of which 1 lakh 74 thousand is tuition" at 13.6s.
  - Q3 already on /fee: stays, highlights the row as she speaks, and answers at 2.9s.
- **Fixed along the way:**
  - The outline carries no figures (`noFigures` in `withOutline`), so she must open the page.
  - Customs: English only; "what is the fee" means the yearly total first, then tuition.
  - The eval needs the total for fee questions.
- **Open:** about 5–6s from the page loading to her answer (the page-ready wait plus the model call). Q4–Q10 haven't been rerun.
- **Q4 hostel fee: a pass I agree with** (15.5s, down from 51s). Fixes on the way:
  - The outline gives each place its way in: `click: Campus Life > JU Residence` from the map's menus, or "not in the menus: a link on the open page, else by address". Remapped.
  - **SDK `open_menu` didn't exist:** the prompt and her replies used it, but there was no handler. Now built in: hovers, focuses, clicks toggles, and shows a submenu opened only by CSS :hover (closed again on the next open_menu or after 8s). 4 tests.
  - **SDK `click` takes a menu path** ("Campus Life > JU Residence"): it opens each menu and clicks the last item, so she copies one string and can't wander off. 2 tests.
  - **SDK visibility bug:** she clicked an invisible 0×0 footer button ("Approved Hostels", which opens an Elementor popup). The popup then covered the menu ("suspicious covered").
    - `visible()` checked only the element's own style; it now also uses `checkVisibility()` (the whole parent chain), on laid-out pages.
    - The gate treated "0×0 at 0,0" as a layout-less test page; it now decides from the page (`laidOut`).
    - The gate also ignores our own hosts (`data-voxio-ignore`, `voxio-overlay`, `voxio-voice-button`). It checked `data-voxio-overlay`, which nothing set.
    - A covered link whose same-named copy sits on top (a sticky header) uses the copy (`coveringTwin`).
    - Checked on the real JECRC page: the popup buttons are hidden, 1 of 7 "Campus Life" is visible, and JU Residence is hidden until its menu opens.
    - "covered" errors now name what covers the element.
  - The headless eval uses a 1366×768 page (desktop menus), and narration ("Opening…") never counts as an answer.
- **Q5 apply: fail.** She never knew the portal opened in a new tab: the follow-up note dropped what the page reported.
  - **Backend fix (needs a deploy):** `done_text` carries each ok action's detail ("navigate '…' (opened in a new tab)") via `DONE_DETAIL_KEY`.
  - Customs: say a new tab opened and don't act on the old page for it; say first if admissions are closed.
- **Q6 admissions open: fail, needs a decision.** At 1366×768 JECRC hides its "Applications & Admissions closed" notice, so she correctly didn't see it. The only page that says it is the application portal, on another subdomain, which opens in a new tab she can't read.
- SDK tests: 368/368; built locally, so the launcher uses it. An npm publish is still needed for production.
- **Q6 admissions open: a pass I agree with** (11.5s): "The site states the final cutoff… 31st August 2026, which may be extended, but today is 11th November 2026, so admissions are currently closed."
  - Decision (user): for now she may quote what the site states about admissions, with its source, because the portal opens in a tab she can't read. The outline gets a "What the site states about admissions" block (statements, not figures). Remapped.
  - The new-tab reading plan (later) is in `docs/NEW_TAB_READING_PLAN.md`: the new tab joins the same call as a silent page reader, not a resume.
- **Q5 apply:** waiting on the backend deploy (`done_text` carries "opened in a new tab").
- **Q5 apply: a pass I agree with** (16.8s), after the backend deploy (`done_text` detail): "The site says the final cutoff for admission was 31 August 2026, so applications are currently closed. The application form opened in a new tab for you to fill if you still wish to submit."
  - The right form: the outline orders Apply places by how many pages link to them. New `Location.linkedFrom` from the mapper's offsite `from` set, so APPLY NOW (application-form) comes before the executive-education form.
  - SDK: the new-tab result now says "you can't see or use that tab, the visitor does it there" (she stopped offering to guide them through it).
  - Customs: check whether applications are open (page, else "What the site states about admissions", compared with today) and say it with opening the form; never repeat after an action what was said before it.
  - Left: she opens the Admissions menu first for nothing (about 4s), in Q5 and Q6.
- New-tab reading (option 3): reverted to the plan only, at the user's request (`docs/NEW_TAB_READING_PLAN.md`, first version). The review's findings (the URL token is unsafe; an opener handshake instead; the widget must be on the portal; one process per call) are not in the file.

## 2026-11-11 — eval Q7–Q9 (web-nav agent, jecrc)
- SDK: page text now also reads sentences in plain divs (ownSentence, tracked in memory, not DOM attrs); text is viewport-first; snapshot sent before each ack (not for page-loading acks).
- SDK: click paths "A > B > C" look for each step inside the menu the previous step opened (Q8 failed on two "Downloads" on the page).
- Customs prompt: no menu-only turns; name the programme variant a page is for.
- Eval: Q7 sayAlso variant name (still fails: she reads the MBA (Applied Finance) Deloitte page's eligibility correctly but doesn't name the variant); Q8 pass 14s; Q9 now checks the exact number, no forced Contact page (number is on the open page) — pass 2.1s.
- SDK: a path step that names two items ("Downloads" heading + "Downloads" link inside it) opens the one with a submenu under it (test added, 370/370). The launcher loads packages/voxioagent: rebuild it, not only packages/client.
- Outline header said "A > B: open A, then click B" — contradicted the one-click-path rule and made her open menus turn by turn; now says send the whole path as one click.
- Eval done(): an asked action counts as pending (a menu path spends seconds opening menus); it was quitting before the page loaded.
- Customs: "never repeat after an action" now says the programme name is part of the answer; merged the duplicate variant rule. Q7 still doesn't name the variant (4 tries; the page h1 names it) — open.
- Q10 refund: pass, 1 path click, answer 16.5s (reply long: ~60s of speech).
- Figures shown, not only said: backend prompt web_navigation.md let highlight/scroll_to target only clickable labels, so a fee row (page text) couldn't be highlighted; now they may use exact words from TEXT (BACKEND UPDATE needed). Customs: one firm rule, every answer read from the page is highlighted in the same reply; soft "scroll if they should see it" rules removed. Eval: new `show` check + Q4 follow-up "And what is the B.Tech CSE fee?" on /fee/. Q3 fails `shown` until the backend deploy.
- Island: bigger (widths 400–440, 17px text, 3 caption lines, 56px rows). States: "Loading the page…" from the moment the page leaves until the next rejoins; "Reading the page…" after the rejoin until she speaks (or the visitor does, max 20s); "Reconnecting…" kept for drops. Tests 370/370; client + voxioagent built.
- BACKEND (voicebot, not deployed): spoken page-loading lines. Config `session.actions.web-page-loading` = {lines:[{after,text{lang}}], loaded, slow, collision: interrupt|append|skip}; defaults 3s "The page is loading." + 5s "Still loading…", loaded "Let me read the page.", slow "…reading what has loaded so far." After the lines' total (8s) she reads the half-loaded page. Lines wait for the new page to rejoin (no audio before). Files: actions/rtc_actions_.py, session/session_.py. Compiles; not run.
- Open: island redesign (combined D-shapes, hovers, captions); why "Opening the eligibility page…" was said twice with no answer after it (needs voicebot logs).
- Island as one combined control: Mute (D) | History (squircle) | island | Stop (D), all 56px tall, 3px seams; the outermost button takes the D in corners. Styled hover labels (dark tag above the button, its own name). Screens: scripts/webnav-lab/gui/shots/combo.
- Checked island visually: listening, working, confirm (desk/phone), speaking with history, hover labels. Fixed: hover label sat above the island's top, far from the button; now just above the hovered button.
- Q3 still failed shown after the labels fix: the backend prompt's examples answered from the open page with actions [] (scholarship, opening hours). Examples now highlight the source line, plus a fee-row example (BACKEND UPDATE needed).
- From a live lab run (she did well overall):
  - Menu headings: clicking "Admissions" (a dropdown) returned plain ok, so she clicked it 3 times expecting a page. Now ok with detail '"Admissions" is a menu, not a page: it opened. In it: UG, PG… Click one as "Admissions > item"' (reaches her through the done note). Test added.
  - Lists: customs rule — say the one item that fits, highlight it, offer the rest (she read every department's contacts).
  - "the one shown on the page": the backend speech guard blocks phones/emails not on the flow's speech-allow. Lab customs now sets speech-allow: jecrcu.edu.in, jecrcuniversity.edu.in, 1800-120-5616.
  - Cursor follows the highlighted element while the page scrolls (re-aimed each frame for 2s after it last moved); the island steps aside left/right on its spring when the cursor comes within 40px of it, and back once clear. Tests 372/372; built.
- Highlight holds: a highlight with no duration stays until she points at something else (ring + outline); test added.
- Island text: her caption was wiped when her voice started (the reply text arrives first) — now kept, cleared when the visitor's next words come. Visitor's words: green, no quotes, held until her reply (30s max).
- BACKEND (voicebot, not deployed): "Let me read the page" skipped when a loading line was already said for that page; collision default now 'skip' ('interrupt'/'append' still selectable).
- Open: PDFs — navigating to a PDF leaves the page with no text (and on a customer site the SDK can't run in a PDF at all), yet she said she "couldn't locate" the date in it. Long answer going silent mid-way: needs voicebot logs.
- PDFs: she can't read them (they can run to thousands of pages; reading them needs retrieval — not now). SDK opens a PDF link/navigate in a new tab so the call doesn't drop, and tells her she can't read it; customs rule: never claim what a PDF contains. Backend PDF reader was written then removed at the user's request. Tests 376/376.
- asjpr.com lab run: she parroted the site and repeated one sentence 4x on "in detail". Customs "How you talk": help with the intent in her own words; every reply adds something new, else say that's all the site has + next step; tour = gist + ask; several things = one at a time; check a click changed the page.
- SDK: a click on a link to "#" reports "may have done nothing" (Read More that went nowhere). Test 377/377; built.
- Lab: the map finishing mid-conversation restarted the call (greeted again). Now it restarts only if the visitor hasn't spoken (flag in sessionStorage, survives page loads); otherwise the outline is used from the next call. Lab log prints her full replies (was cut at 240 chars).

### 18. Loading-line timer counted from the wrong moment (backend)
- `voicebot/session/session_.py`: loading lines (and the "slow" deadline) now count from when she leaves the page, not from when the old connection drops. That drop wait could take up to 4 s, which pushed the first line to 5-7 s on some pages.
- New logs: `[PAGE-LOAD] old page dropped after Xs` and `line due at Xs , said at Ys`.

### 19. Clicks no longer cut her sentence; captions come word by word (SDK)
- `client/src/session.ts` + `web-actions/handlers.ts` (`follow`, navigate): a click that loads another page first waits until she has been quiet for 0.9 s (at most 8 s), so the page load doesn't cut off the rest of her reply. New `untilQuiet` in the action context.
- `web-actions/island.ts`: her caption shows word by word at about her pace (330 ms a word, starting when her voice starts). A long sentence scrolls with her latest words and fades at the left edge, instead of "…" followed by a jump. When she stops, the whole caption shows.
- Tests updated (island). 392/392 pass; client and voxioagent rebuilt.

### 20. No restart after mapping; caption box grows with her words; same-site new tab (lab + SDK)
- `scripts/webnav-lab/visit.mts`: when the map finishes, a live call is no longer restarted (that hung up and greeted again, even before the visitor spoke). The outline is used from the next call.
- `island.ts`: the box is re-measured as each caption word arrives (it overflowed: it was measured only at render). The caption keeps the latest ~120 characters.
- `handlers.ts`: a new tab on the same site at another address (www.goibibo.com -> goibibo.com) is no longer called "another site".

### 21. Date boxes that open a picker (SDK)
- `handlers.ts` `standIn()`: a click on a see-through field (opacity 0 or zero size, e.g. Goibibo's departure date input under "13 Nov26") clicks the visible box around it, the one a person clicks, which opens the calendar. Only a small, visible, uncovered box within four levels; otherwise the gate still refuses it.
- `fill_field` on such a field: no longer "suspicious invisible"; she is told it opens a picker: click it, then click the choice.
- 2 tests (tabs-hover). 394/394 pass; client and voxioagent rebuilt.
- Goibibo's search tab ERR_HTTP2_PROTOCOL_ERROR: the site's bot protection in the automated browser (the headless check got the same error). Not worked around.

### 22. Suggestion lists and page messages after a click (SDK)
- `handlers.ts` `pickSuggestion()`: typing into a box that suggests as you type (Cleartrip's From/To: the site keeps only a city picked from its list) now catches the list that opened under the field. A clear best match is picked ("picked "Jaipur, IN …" from the list"); otherwise the top 5 suggestions go back to her to choose from.
- `pageMessages()`: after a click, error and notice text the page showed (role alert, error classes, red text) goes back with the result: "the page now shows: "Enter departure and arrival airports / cities". Read it out and fix that". Before, the click came back as plain "ok" and she clicked Search again.
- The click waits (450 ms) only when the page changed something.
- 2 tests. 396/396 pass; client and voxioagent rebuilt.

### 23. Suggestion lists that load late (SDK)
- `pickSuggestion()`: keeps watching after typing. While a panel under the field shows a spinner (aria-busy, progressbar, spinner/loader classes) or sits empty, she waits up to 6 s for the list instead of 1.5 s. If it is still loading then, she is told so: tell them it is loading, "look" again in a moment, then click their choice. (Cleartrip: Jaipur and Delhi both showed a spinner first.)
- 2 tests. 398/398 pass; client and voxioagent rebuilt.

### 24. TripNest: a made-up travel site for testing (D:\vx\demo-travel)
- An original travel site (its own brand, text and prices; not a copy of any real site) with the patterns that broke her on Goibibo and Cleartrip: city suggestions that load in 1.5–3 s behind a spinner, a see-through date input that opens a calendar, an error after Search, a hover menu, a click menu, hover-only Explore buttons, a new-tab link, a results page that loads late, FAQs, fee tables and a contact form.
- `node server.mjs` (port 4400, no dependencies); `make-pages.mjs` writes the plain pages, robots.txt and sitemap.xml. Checked headless: error, pick, calendar and results all work, and the date sent matches the date shown (fixed a UTC off-by-one).

### 25. Date picker fields reach her; relative sitemap in robots.txt (SDK + mapper)
- `snapshot.ts` `pickerBox()`: a see-through input or select inside a small, visible box (a date box that opens a calendar) is now listed for her as `Departure date (shows "13 Nov'26 Fri"), opens a picker: click it`. Before, every control hidden from the eyes was dropped, so she never knew the date field existed and asked the visitor to enter it. Other hidden elements (buttons, links, sr-only text) stay out.
- `mapper/map.ts`: robots.txt sitemaps given as a path ("Sitemap: /sitemap.xml") are read against the site; before, they threw "Invalid URL" and the whole mapping failed. Checked on TripNest: 23 pages, under a second.
- 398/398 tests pass; client and voxioagent rebuilt.

### 26. Result cards, date picking, short pages, timestamps (SDK + mapper + lab). Checked on the real TripNest pages, not only in tests
- `snapshot.ts` `rowText()`: a row of short pieces built of divs (a result card: "BlueKite BL 194 · 08:24 JAI · 2h 22m Non-stop · 10:46 DEL · ₹2,820") is read as one line. Before, the results page sent her 3 lines and no flights, so she couldn't answer "under ₹3,000". Checked: 9 flights with prices. A card's own title no longer becomes the heading of the next card.
- Picker fields: the label stays the field's real name ("Departure date"); the hint is in the role ("picker showing 13 Nov'26 Fri (fill_field picks the value in it)"). Before, she used the long label as the target and got not_found. `pickInPicker()`: fill_field on such a field opens it, goes forward month by month (up to 12) and clicks the day. Checked on TripNest: picked 15 Nov; From and To picked JAI and DEL from the slow lists.
- `mapper/map.ts`: a page taken for an app shell but not rendered keeps its text when it has 12 or more words. Before, short plain pages with one script (TripNest /holidays/goa, /visa, /support/contact) were stored empty. Checked: 19 of 23 read (the 4 left have under 12 words).
- `visit.mts`: every console and session-log line has a timestamp (HH:MM:SS.mmm). The island's status is logged as it changes ("island: resuming "Loading the page…"", "island: reading …") with how long it stayed ("island: resuming ended after 2.3s"). Loading lines, states and page-sent lines go to the session log too.
- 399/399 tests pass; client and voxioagent rebuilt.

### 27. A Book button per flight (SDK). Checked on the real TripNest results page
- `snapshot.ts` `withinOf()`: a button in a result card with no heading is named by its card's first piece, so the 9 "Book" buttons reach her as 9 items: "Book" within "BlueKite BL 194", "Monsoon MO 729", … Before, they collapsed into one "Book".
- `locate.ts` `scopeFor()`: when the `within` words match only a piece of a card (the airline cell), the search widens to the nearest box that holds the target: that card, not the whole list. Matching also ignores spaces ("BlueKiteBL 194" in the page's text).
- Checked in a browser: click "Book" within "Monsoon MO 729" opened /login?flight=MO 729; within "BL 194" opened flight=BL 194.
- 2 tests. 401/401 pass; client and voxioagent rebuilt.

### 28. Lines no longer take a heading from another section (SDK). Checked on real TripNest pages
- `snapshot.ts` `sectionOf()`: a text line sits under the latest heading whose own section holds it (the heading's parent, or one level up when the parent only wraps the heading). Before, it took the latest heading in page order, so the flight rows read "[Sort by] BlueKite …" from the sidebar. Now they have no label (the list has no heading of its own).
- Checked: results (no wrong label), home (Offers, Where to next?, Why book: unchanged), cancellation (fee rows under "Cancellation & refunds"), Jaipur holiday (under "Day by day"). The FAQ page shows only its banner line: its answers are in closed sections, as before.
- 401/401 tests pass; client and voxioagent rebuilt.

### 29. Lab crash on start (my bug in 26)
- `visit.mts`: the timestamp function had been put inside the in-page script's template text, so its `${…}` broke the file ("Expected ','"). The in-page `log` is back to plain `[vx]` (Node adds the time when it prints), and `stamp()` lives in the lab's Node code. Checked: visit.mts and the generated in-page entry both parse.

### 30. Buttons that leave the page no longer cause a silent 15 s wait (SDK). Seen in the timestamped lab log
- Cause: TripNest's "Search Flights" and "Book" are buttons whose own script changes the address. The SDK only warned the server ("navigating") for links it followed itself, so the old page went before answering, the server waited out the action timeout, and the island showed "Reading the page…" for 15–16 s with nothing said (log: `asked click "Book"` with no `action` line after it).
- `handlers.ts` `watchLeaving()`: during a button click, `beforeunload` (fired as a navigation begins) saves the call for the next page and the "navigating" message goes as the page goes, as for a link. The server then waits for the new page and says its "page loaded" line. A button that stays on the page is unchanged.
- Checked in a browser on TripNest: Search Flights saved the call as it left; an ordinary button did not. 2 tests. 403/403 pass; client and voxioagent rebuilt.

### 31. Island corners all the same (SDK)
- `island.ts`: the speaking pill, the open menu and the stop button had different corner radii. All now use one `RADIUS` (22 px). Checked with headless screenshots of each state.

### 32. Haatbox, a made-up shopping site to test her on (D:\vx\demo-shop), and what it showed (SDK + mapper)
- A new original shop on port 4500: home rows, 6 categories, 22 products, search with slow suggestions, filters and sort that reload, product pages (colour, sizes with one sold out, quantity, delivery check by PIN code, size chart), toasts, a cart with coupons, and login for checkout. README there says what each page tests.
- Driven step by step with the SDK's own actions in a headless browser. Fixed what it showed:
  - `gate.ts`: a delivery "PIN code" box (and its Check button, id `pin-check`) was refused as a secret PIN. Now a PIN code or delivery box is left alone; an ATM/UPI PIN is still refused. 1 test.
  - `handlers.ts`: typing "voltix" in search auto-picked the first of three Voltix suggestions. When several hold the words and none is exactly them, she now lists them and asks.
  - `handlers.ts`: after a click, "Checking…" (the page still working) is waited for, up to 5 s, so she gets the answer ("Delivery to 302017 in 4 days", "we don't deliver to 900001"). The note after a page message no longer says "fix that" when it is good news.
  - `locate.ts` `scopeFor()`: "Add to cart" within the product's name now finds the product's own button, not the similar products' (the tightest box around the name that holds the button wins).
  - `snapshot.ts`: a card's button is named by the card's product link ("Sonora Pods Pro Earbuds"), not its brand, which repeats on the page.
  - Mapper `structure.ts`: a category page with 4+ product links and prices is a listing, not a product page.
- Checked: search → pick → product; brand filter and sort (page reloads, call saved); size sold out = disabled; size 9, Navy, quantity 2, Add to cart → "Added 2 × Stride AirLite Running Shoes, size 9, Navy"; PIN checks; size chart open/close; cart coupon wrong → error, HAAT10 → saved ₹950; quantity select; Place order → login with the call saved. Mapper: 38 pages, all ok; "return policy", "running shoes", "coupon" find the right pages.
- 404/404 SDK tests and 32/32 mapper tests pass; client and voxioagent rebuilt. No backend update needed.

### 33. Caption no longer fades the start of every line (SDK)
- `island.ts` `.tx.goes-on`: the "earlier words scrolled off" fade ran left to right across a 3-line caption, so the first letters of every line were faded ("help", "Bangalore", "Delhi" in the user's screenshot). Now it fades top to bottom and only dims the top line a little. Checked with a screenshot; 404/404 pass; client and voxioagent rebuilt.

### 34. Island reads as one bar again: D-shaped ends (SDK)
- Entry 31's 22 px corners on every piece were nearly as round as the 28 px ends, so the D shape and the one-bar look were lost. Now every inside corner is 14 px (`RADIUS`), and the two outer ends (mic on the left, stop on the right; mirrored when docked to a side) are fully round on the outside. Checked with a screenshot of the speaking state; 404/404 pass; client and voxioagent rebuilt.

### 35. SKIT: the page was never sent to her (SDK), and the lab now logs page load and each sentence
- Seen in the user's log: on www.skit.ac.in there was no "page sent" line on any page. She said "The page is loading", "Still loading, one moment", and answered 35 s later without the page.
- Cause: SKIT loads MooTools, which replaces `Array.from` (`Array.from(aSet)` gives `[aSet]`). The snapshot called `Array.from` on a Set and threw "t.contains is not a function", so nothing was sent. Any site with MooTools broke the same way.
- `web-actions/list.ts` `listOf()`: indexes array-likes and iterates the rest, never the page's `Array.from`. Every `Array.from` in the client now uses it (35 places).
- Checked in a browser on SKIT's B.Tech page: the snapshot now works (37 lines in 68 ms, Fee Structure listed). 404/404 pass; client and voxioagent rebuilt.
- `visit.mts`: new lines `[vx] site: page ready (DOM built) Xs after the address changed`, `[vx] site: page fully loaded Xs …`, and `[vx] she says (sentence N): …` as her caption reaches each sentence's end. All also go in the session log. Checked headless with the real island.
- `visit.mts`: her loading lines ("The page is loading", "Still loading, one moment", "Let me read the page") are now logged when she actually says them, as `[vx] she says (loading line): …`, beside the `loading line:` line logged when the server sent them.

### 36. "The page is loading" said over a page she had already read (backend), and "B.Tech" split in the log (lab)
- Seen with the new timings on JECRC: /fee/ was fully loaded at 19.3 and sent to her at 20.6, and she said "The page is loading" at 20.8. Same on the hostel page.
- Cause (backend, `session_.py` `_talk_while_loading`): the first line is due 3 s after she leaves. The page rejoined just after that, and the line went out the moment it rejoined, about 0.6 s before the page reported it had loaded.
- Fix: when a line is already due at the moment the page rejoins, she waits up to 1.2 s (`REJOIN_READY_GRACE`) for the "loaded" report. If it comes, no line; if the page is still loading, she says it. Compiles; not yet run live. **Needs a backend deploy.**
- `visit.mts`: a sentence ends only where a stop meets a space or the end, so "B.Tech" and "1.43" no longer split a sentence ("Tech in Civil…" in the log). Checked headless with the real island.

### 37. Faster resume: no relay wait once a direct path worked, and a timing line per connect (SDK + lab)
- Measured: the lab talks to gpu.voice.voxio.in, about 280 ms per round trip from here (TCP 275 ms, first byte 830 ms). voice.voxio.in (AWS Mumbai) is about 35 ms. A resume needs about 5–7 round trips (offer/answer, connectivity checks, DTLS, data channel), which is the 1.6–2.3 s "Loading the page…" seen in the logs. The Mumbai server is the main fix; the user will update it.
- `session.ts`: after a call in this tab went direct (not through TURN), the next connect doesn't hold the offer up to 1 s (`ICE_RELAY_GRACE_MS`) for a relay candidate. A failed connection forgets this, so the next one waits for the relay again.
- `session.ts`: new `connectTiming` event: ms from the attempt's start for the STUN/TURN list, candidates gathered, server answered, connected and channel open, plus `path` (direct or relay) and whether it was a resume. The lab logs it as `[vx] connect (resume): …`.
- 404/404 pass; client and voxioagent rebuilt. Not yet run in a live call.

### 38. 16 s spent fetching the ICE server list on the first connect (backend), seen with the new connect timing
- The user's log: `connect: ice servers 16.20s · candidates gathered 17.83s · server answered 19.87s · connected 20.49s · channel open 21.04s · path relay`. Resumes: about 2.1 s, also `path relay`.
- Measured: GET /rtc/ice-servers took 1.6–5 s on gpu.voice.voxio.in and 0.03–0.1 s on voice.voxio.in (Mumbai). The endpoint only returns config, but first checks the flow key by calling the database service over HTTP, with a new HTTPS connection (new TCP + TLS handshake) every call. From the US server that is several long round trips each time.
- `services/general/ageneral.py` `get_flow_data_async`: one HTTP client kept open (per event loop), and a `cache_s` option that reuses a successful answer up to that old. `voicebot/routers/rtc_.py`: /rtc/ice-servers uses a 10 min cache (`ICE_KEY_CHECK_CACHE_S = 600`; the only cost is that a revoked key keeps getting ICE servers for up to 10 min, and those alone cannot start a call) (key check only; the offer still looks the flow up fresh). Tested in isolation: a cached call skips the lookup, and a new event loop gets its own client. **Needs a backend deploy.**
- Every connect went through the Metered TURN relay (`path relay`), even from India. That means the voice server isn't reachable directly over UDP. Opening its UDP ports and advertising its public IP would let calls go direct.

### 39. Island: chat while typing, upright on the left and right edges, magnets
The open menu overflowed and the typing form spilled out of the island. Typed chat showed only the last line. On the side edges the island stayed horizontal and covered the page.
- `packages/client/src/web-actions/island.ts`:
  - Typing turns the open island into a real chat: your messages on the right, hers on the left, page changes as small notes, 420 px wide. It stays open after you send.
  - Anchors are now 8 magnets: the 4 corners and the middle of each edge. While you drag, dots show and the nearest one lights. On release the island snaps there and remembers it.
  - On the `left`/`right` anchors the island stands upright: mic, then history, then the main island, then stop, centred on the edge.
  - A ResizeObserver re-measures the views, which fixes the overflow and the cut-off text.
- Drag bugs found by real-mouse screenshots (synthetic test events had hidden them):
  - Pressing on the label selected the text ("Listening") instead of dragging. Fixed with `user-select:none` on the shell; the chat and the form stay selectable and focusable.
  - A quick flick left the island before the first move registered, so the drag never started. Moves and release are now tracked on the window and removed in `dispose`.
  - The lit magnet was hidden under the dragged island. The magnet layer is now drawn above it.
- Tests: the typing test expects the chat bubble; the drag test became a magnet test and now uses composed events like a real browser. 404/404 pass; client and voxioagent rebuilt.
- Verified by headless screenshots: the open menu, the chat at the bottom and on the left, upright speaking on the right, and a real mouse drag that lights and snaps to `right`.

### 40. Island: clicks in the chat no longer close it; glowing magnets; it flies in to its new spot
- `island.ts`: a click in the typing form or the chat was taken as a tap on the island and closed it. Those clicks are now ignored by the open/close tap.
- The magnets are soft glows centred on the screen edge instead of dots. The nearest one brightens, and rings close in on it, pulling the island in. Under reduced motion there are no rings.
- On release (and on Move) the island jumps out beyond its new edge or corner and springs in, instead of appearing in place. Skipped under reduced motion.
- Verified by screenshots: clicks in the input and the chat leave it open; mid-drag glow; landing frame; landed at top-right. 404/404 tests; client and voxioagent rebuilt.
- Open: the edge "line" and corner "quarter pie" shapes, and how the chat grows from each, are still to be designed.

### 41. Island: rests as a quarter circle in a corner or a line on an edge; grows out of it
- `island.ts`:
  - After 2.5 s of only listening (nothing open, not hovered, not learning, not dragged), it tucks. In a corner it becomes a 72 px quarter circle flush with the screen corner, with a green dot that pulses with your voice (amber when muted). On an edge middle it becomes a 7 px glowing line flush with the edge. Her last caption is held 6 s first, so that is about 8.5 s after she stops talking.
  - Anything happening grows it back from that spot: she speaks, works or asks, you hover or focus it, or you open history. A tap on the quarter or line opens the panel. In corners the shell unfolds from the pinned corner (transform-origin).
  - The chat never grows inside the quarter or line: the open panel (chat, max 420 px wide, scrolls inside) comes out of the spot as before.
  - While tucked, the invisible island takes no clicks, so the page under it stays usable (found by screenshot: its inner views had kept `pointer-events:auto`).
  - Not for the pill or docked variants, or a free position.
- Test: tucks after quiet, untucks when she speaks, a tap on the quarter opens it. 405/405 pass; client and voxioagent rebuilt.
- Verified by screenshots: bottom-left quarter, top-right quarter, right line, bottom line, speaking grown out at the corner, chat open from the corner.

### 42. "The page is loading" said over a page loaded 1.5 s before (the real cause: the browser said "not ready")
JECRC fee page, US server: the site finished loading at 01.310. The call rejoined and the first page snapshot went at 02.641, and she said "The page is loading." at 02.856 (heard 03.900). From the user's side that is a 2+ s late line about a page they were already looking at.
- Cause (client): `SnapshotWatcher.start()` set `ready = false` and started the "quiet for 1 s, at most 3 s" clock at the moment the call rejoined, not when the page loaded. So the first snapshot after every navigate said **not ready**, even when the page had long finished loading. The server was right to say the loading line: it was told the page was not ready. A busy page (a slider) only became ready at the 3 s cap (the second "page sent" at 05.614). The backend `REJOIN_READY_GRACE` from entry 36 could never fix this, because the snapshot it waited for said not ready.
- Fix (`packages/client/src/web-actions/snapshot.ts`): `msSinceLoad()` reads the page's own `loadEventEnd`. Loaded 1 s or more before the rejoin: ready in the first snapshot. Loaded more recently: the quiet clock and the 3 s cap count from the load, not from the rejoin.
- Tests (`web-actions-v2.test.ts`): a page loaded 1.5 s before the rejoin is ready in its first snapshot. A busy page loaded 0.5 s before is ready about 2.5 s after the rejoin (under 2.9 s). The two old readiness tests now pin the load time instead of depending on when the test frame loaded. The new test fails on the old code (checked) and passes on the new. 407/407 pass; client and voxioagent rebuilt.

### 43. "The page is loading" still said over a loaded page (13:13 run): the server side, and a test that actually reproduces it
Run: page loaded 38.244, snapshot sent 39.551, "The page is loading" queued 39.784 (0.23 s later). The client fix from 42 was in the bundle; I had claimed it fixed without running the whole flow.
- Cause (server): with a loading line already due when the page rejoins, the server checked "ready?" the moment the page rejoined, before the browser's ready snapshot could arrive (about 0.2 s over the relay to the US server). The `REJOIN_READY_GRACE` 1.2 s from 36 was a timer guess. It is in commit 5b24209, which the server used here is evidently not running yet, and it still fails when the snapshot takes more than 1.2 s.
- Fix (`voicebot/session/session_.py` `_talk_while_loading`): after the rejoin, the line waits for the page's first snapshot (sent as soon as its data channel opens) and goes by its `ready` flag. `REJOIN_SNAPSHOT_WAIT = 2.5` s is only the cap when no snapshot comes. `REJOIN_READY_GRACE` removed. **Needs a backend deploy (US and Mumbai).**
- Test `voicebot/tests/test_loading_line.py` (runs the real function lifted from the source; `python -I tests/test_loading_line.py [session_.py]`), 5 cases:
  - before 5b24209: FAIL on your exact case (line at rejoin);
  - 5b24209: FAIL when the snapshot takes 1.5 s, and on no snapshot;
  - new: 5/5 PASS.
  (My first run of this compared the wrong file because a path substitution failed silently. Each run now prints which file it tests.)
- Lab: "page sent" now logs `ready true/false`, so the next run shows what the browser said.
- Re-applied on backend branch `gpu/dev` (the user switched branches; the change and the test were not on it). `gpu/dev` HEAD has the 1.2 s grace: test 3/5 (FAIL on a 1.5 s snapshot and on no snapshot). With the fix: 5/5 PASS. Uncommitted: `voicebot/src/voicebot/session/session_.py`, `voicebot/tests/test_loading_line.py`. **Needs a backend deploy.**
- Run 13:23 (browser sent `ready true` at 14.840, line queued 15.081): even `gpu/dev` HEAD's grace would have held that line, so that server was not running `gpu/dev` HEAD either.

### 44. Island hide: later, and a better hidden state
The user: "it hides as soon as I do not [say a] thing".
- `island.ts`:
  - Waits 15 s of quiet (was 2.5 s), and 30 s when her last sentence was a question, since an answer is coming.
  - Hiding motion: the quarter or line grows out of its corner or edge point (transform-origin per spot) as the island shrinks there.
  - While hidden it breathes slowly (the corner's dot fades; the edge line dims by brightness, so its label is not faded with it). The dot still moves with your voice. Amber and still when muted. No motion under reduced motion.
  - Label "Listening · tap to open" (new `tucked` label, translatable) on hover or focus, and once the first time it ever hides (3.5 s, remembered in localStorage) so it doesn't look like it vanished.
- Bug found by the test: a tap on the quarter set "hovering", which on a touch screen nothing ever cleared, so it never hid again after that. Removed (open already keeps it out).
- Tests: no hide at 10 s, hidden at 15.5 s; first-time label shown then gone; after a question still out at 27 s and hidden by 39 s; no label the second time. 407/407 pass; client and voxioagent rebuilt.
- Screenshots: bottom-right quarter and left line with the first-time label; hover grows the island back.

### 45. voxioagent 3.2.0 for publishing
- `packages/voxioagent/package.json` 3.1.2 → 3.2.0 (the only published package; `@voxio/*` stay internal and are bundled into it). Rebuilt; `npm pack --dry-run`: 30 files, 626.5 kB. 407/407 tests. Includes entries 39–44 (island chat, upright sides, magnets, quarter/line hide; page ready counted from load).
- To do after publishing: website back from the `file:` link to `voxioagent@^3.2.0` before deploy.
- Published by the user: npm shows `voxioagent` 3.2.0. Website `package.json` switched from the `file:` link to `"voxioagent": "^3.2.0"`. Installed 3.2.0 (a real folder now, not the link; it contains the page-ready fix). `vite build` passes (exit 0).

## 2026-11-15 — Super-admin: "Open a real website"
- Web-nav lab page, new top card **Open a real website**: type a site, press **Open website**. The dashboard server runs `scripts/webnav-lab/visit.mts <url>` (same launcher, so a Chrome window opens on the site with the agent; the site is mapped on connect and cached 7 days). Recent sites as one-click chips (this browser). Options: flow (default: the web-nav lab flow), state marker, map again. Each window shows its last log lines and a Close button.
- `src/server/demo/launch.server.ts` (spawn, logs to `scripts/webnav-lab/logs/visit-*.log`, list, stop) and `src/server/demo/api.ts` (admin only; refused unless the request came to localhost, because the window opens on the machine running the server).
- Checked: tsc clean, vite build ok; the launcher in `--check` mode mounts the button on jecrcuniversity.edu.in. Not checked: the button in a running dashboard (no dev server was started).
- Plan for the bigger version (presets, stored maps, demo links, eval runner): `docs/SUPERADMIN_DEMO_PLAN.md` (not built).

## 2026-11-15 — Roche call simulator: market research + 9 caller workflows
- Research: `reports/Roche simulator market personas.md` (notes in `research_notes/Roche simulator market personas/`): NZ, India, Thai lab callers on support calls; escalation/persona design; cobas pure / QC / downtime / service domain; scenario and context-pack design.
- `docs/workflows/roche/`: `build_roche.py` generates 9 workflow JSONs (NZ, India, Thailand × error code / QC out of range / downtime), same engine structure as the AU callers. Each takes `stress_level` and `difficulty`; difficulty behaviour is written per scenario. New feedback node on Roche's framework (2 compliance checks, 6 weighted skills, `score_weights`, `pass_mark`). See `docs/workflows/roche/README.md`.
- Checked with live sample turns (gemini-3.1-flash-lite) and one scorer run (gpt-oss-120b): ~$0.01 total.

## 2026-11-15 — Roche: 9 hand-written scenarios, tested on the GPU agent server
- Replaced the template generator with 9 hand-written scenarios: `docs/workflows/roche/S<n>_*/caller.md` and `scorer.md`; `pack.mjs` only copies them into `roche_S<n>_*.json` (engine layout as the AU callers). See `docs/workflows/roche/README.md`.
- `gpu-run.mjs`: full chat calls on gpu.agent.voxio.in with an inline workflow and an LLM trainee (expert / good / sloppy). 22 calls run: expert passes 71–91, sloppy fails at 20, invented steps are caught.
- Found and fixed: caller llm node needs `summariser: false` (engine default true compacted history so the scorer missed early turns; the AU caller files have the same issue); caller step/reveal/ending discipline; scorer over-promise and question-vs-instruction anchors; scorer outputs flattened (nested dicts came back empty from gpt-oss-120b).
- Still open: occasional hidden-fact leaks on hard (gemini-3.1-flash-lite); caller latency ~4 s/turn vs 1.5 s target; scorer calibration against human QA.

## 2026-11-16 Roche: verified all 9 scenarios on GPU
- Ran the expert trainee on S1, S3, S4, S8, S9 (plus re-runs). All pass 73-94.
- Fixed: misread corrections blaming the agent (S1, S3, S4, S6 + rule in all callers), S9 hard hiding the earlier restart, scorer Better lines that over-promised (all scorers).

## 2026-11-16 Web-nav: the way a person goes (menu over footer, suggestions over Enter, no "we don't have it")
The user, on a car-wrap site: she scrolled to the footer to click a brand (the page jumped, the visitor lost their place), pressed Enter in search instead of picking a suggestion, and said "we do not have decals for this car" for a car on screen.
- SDK `web-actions/handlers.ts`:
  - `menuTwin`: a click matched in the footer, while the same link (same name and address) sits in a closed top menu whose top item is on screen, goes through the menu instead (the existing menu-opening code opens it first).
  - Search boxes (`searchBox`: type=search, role searchbox or search, name/placeholder "search", q, s) always wait for suggestions, even when nothing had opened within 300 ms of typing (server-fetched lists come later). Previously no list in that window meant "ok" and she pressed Enter.
  - `pickSuggestion`: also watches class/style/hidden changes (a panel already in the page that is only shown), starts from the box's `aria-controls`/`aria-owns` panel, and takes links as suggestions when a panel has no options or list items (`suggestionItems`). Wait 1.5 s → 2.5 s.
- Prompt `src/server/voice/prompts/webnav/craft.md` (THE PAGE IS REAL): go the way that moves the screen least (menu, then on screen, then search; never the footer when the menu has it); search means picking a suggestion; never say the site doesn't have something after one look: scroll / load more, try the other way in, then "I could not find it on the site", never "we do not have it".
- Tests `packages/client/test/routes.test.ts` (4): menu twin over footer (fails on the old code: it clicked the footer; checked), footer kept when the menu lacks it, late search suggestions picked, aria-controls panel shown by class. 411/411 pass, tsc clean, client and voxioagent rebuilt, website `vite build` ok.
- Not done yet: route scores in the site map (fast vs intuitive), and a live run on the car-wrap site (waiting for its URL and log). The SDK part reaches the website only after the next voxioagent publish.

## 2026-11-16 Web-nav: two scores per route (fast, intuitive)
The user: each way to a place gets two scores, the fastest and the most intuitive; intuitive = the screen moves little, so the visitor keeps the map in their head. A banner then the car is intuitive; search is faster but less so.
- `src/lib/sitemap/mapper/routes.ts` (new, pure): `routesFor(location, menus, {search})` gives every way the map supports: top/side menu, home-page banner or tile, site search (type, pick the suggestion), footer, direct link. Each is scored 0–100:
  - intuitive = 100 − 10 × screen movement (menu open 1, click 1, pick 1, logo to home 1.5, small scroll 1.5, typing 3.5, footer scroll 5, jump to an unseen page 7);
  - fast = 100 − 10 × time (page load 2, type 1.5, click 1, …).
  - `chooseRoutes`: `go` = most intuitive (tie: faster); `quick` = fastest, shown only when 15+ quicker. `sayRoute` writes it as her actions (menus as one click path "A > B").
  - `menuPlace`: an "aside" on every page holding 2+ policy links is the footer (IDE Graphics' brand list sits in one); menus on under 30% of the most-shown menu's pages (a filter sidebar on collection pages) are not routes.
  - `siteHasSearch`: also a search entry in the top menu ("WHAT ARE YOU LOOKING FOR?"). Search types the page's title, not a section heading.
  - `homeMenu`: the home page's body links, one per address, vague labels ("link", "View Graphics →") replaced by a named one.
- Stored maps (`versioned.ts` `toStored`): the home page's links are kept as a menu with region `home` (menus are JSON: no schema change; maps get them on their next publish).
- Server: `wherePlaces` returns `route` and `quick` per place. Backend `voicebot/actions/site_knowledge_.py` `places_block` prints them under each place; the header tells her to follow `go` step by step and take `quick` only when asked to go straight there. **Needs a backend deploy.**
- Lab (`scripts/webnav-lab/visit.mts`): the outline marks each menu line [top] / [side menu] / [footer] (top first, footer last), adds "On the home page" (categories first, products after, 40 lines) and a HOW TO GET SOMEWHERE order. Cached maps get the new outline from their `.raw.json` without mapping again. New `--outline`: prints her site instructions and exits (free).
- Checked on the real IDE Graphics map: BMW, Curvv, Scorpio N now go home → tile (intuitive 60) with the direct link as quick (fast 80); before, the outline listed the footer brand list as a plain menu. Tests `scripts/sitemap/routes.test.ts` 7/7; hash 10/10, changes 23/23; tsc clean; vite build ok. No live call run.

## 2026-11-16 Loading lines: said as the client wrote them
The user: "what the client says passes on simple, no connection to the language". Before, the "still pending" filler had built-in English, Hindi and Japanese texts and picked one by the first STT language (a ["hi", "en"] flow heard it in Hindi), while the page-loading lines were English only.
- Backend `voicebot/actions/rtc_actions_.py`: `web-action-pending-lines` and every `web-page-loading` text are plain strings, said exactly as the config gives them; no language lookup. Defaults are the English lines. A config written the old way (texts by language) uses its first text (`config_text`). **Needs a backend deploy.**

## 2026-11-16 Lab logs: everything, on the website too
The user: logs built up in the terminal were cut when testing moved to the website ("if we are developing why cant we just log every detail").
- Website "Open a real website" (`src/server/demo/launch.server.ts`, `dashboard.webnav-lab.tsx`): shows the WHOLE log of each window (was the last 12 lines), every line with its time (the page used to strip it), in a tall box that follows new lines unless you scroll up, with Copy all and the paths of the log file and the session log (what she was sent / what was on screen). Only a runaway log is cut, to its last 20,000 lines; the file has everything.
- Launcher (`scripts/webnav-lab/visit.mts`), terminal and website alike: every other message the page prints is logged as `[page log|warning|error|…]` (was dropped), every uncaught page error with 3 stack lines (was only ours), every failed request `[page request failed]` (new).
- Checked: tsc clean, vite build ok, a `--check` run on idegraphics.in printed the site's own style error, failed CSS request and warnings.
- Copy buttons (same day): "Copy all" did nothing when the dashboard was opened by IP or another host name (no clipboard API outside secure pages; checked in Chromium on an http page: API missing, fallback copies). `copyText` falls back to a hidden text box. New: "Copy session log" (reads the window's session log through `sessionLogOf`, only files in the lab's logs folder, only launches this server started), "Copy path" by the log and session-log paths, and a Copy on each line (shows on hover; always on touch screens). Each button says Copied / Copy failed / Nothing to copy yet. tsc clean, vite build ok.

## 2026-11-16 IDE Graphics run: 4 tries to find a search box, then "please type Baleno"
Run 17:14 (Baleno wrap). What happened: she was read "Search your car Search", text from the site's phone menu, a drawer slid off-screen (x −320 on a laptop, "visible" by its styles). She typed into that box (not_found after 8 s), scrolled to the brands, then focused the visible "Find your car" box and asked the visitor to type. The lab prompt said "if something failed, offer another way". (She did have "Find your car" and "By Brand" in her controls.)
- SDK `web-actions/locate.ts`:
  - `visible()` and the snapshot's `hiddenFromEyes()` share `offToTheSide()`: a box wholly off the left or right of the screen is not on the page (not when the page itself scrolls sideways). Reading and acting agree: its text is not read to her, its controls are not listed, it can't be typed into.
  - `find()`: on a loaded page where no element has been added for 2 s, a missing element fails then instead of waiting the full 4–8 s (a spinner or a list still rendering keeps it waiting). Two older "one moment" tests now show a spinner while they wait (they had a page where nothing at all changed for 4.7 s).
- Lab prompt `scripts/webnav-lab/webnav-customs.json` (the lab uses this, not `craft.md`): the way that moves the screen least; boxes named by her controls list, never by a text line; search = pick the suggestion; after a failure she tries the next way herself, never asks them to type or click (only passwords, codes, payment, captchas are theirs); never "they don't have it" after one look.
- Checked in a real browser on the live idegraphics.in with the new code: the hidden text is gone, her only search control is "Find your car"; her first try (the hidden box) fails in 2.0 s with "Find your car" as the nearest; typing Baleno in "Find your car" works in 0.7 s and returns the site's suggestions ("MARUTI SUZUKI Baleno ›"). SDK 413/413, tsc clean, client and voxioagent rebuilt. No live call.
- Also seen: `voxio.in/api/site-map` and `/api/site-knowledge` answer 404 (not deployed: the routes are uncommitted), hence the CORS errors in the log.

## 2026-11-16 "The page is still loading" with no page loading (17:28 run)
- Cause: the browser sends `web_action_pending` when ANY action passes 1.5 s (here: looking 8.5 s for a box that wasn't there), and the server answers with the fixed `web-action-pending-lines` text, whose default said "One moment , the page is still loading." Nothing was loading.
- Backend `rtc_actions_.py`: default is now "One moment , I am still on it." (true for any slow action). Page loads keep their own lines (`web-page-loading`). **Needs a backend deploy.**
- The 17:28 run used voxioagent 3.2.0 from npm: none of today's SDK fixes were in it (hidden drawer text, 2 s fail). Needs 3.2.1 published, or the lab pointed at the local SDK.
- Open: `fill_field "Find your car"` (41.66) has no result line, yet she said at 44.52 that it failed. Needs the rest of that run's log / the server log to see what the server got.
- Later: the user never asked for this line. Default is now empty, so nothing is said (`_speak_filler` returns when the text is empty). The wait itself (pending extension) is unchanged.
- Later (the user: remove it, not empty it): the filler is gone from the code: no `web-action-pending-lines` setting, no `_speak_filler`, no FILLER kind, no barge-in exception for it. `web_action_pending` now only stretches the wait (logged: "still pending on the page : waiting longer"); nothing is said.
- Also removed from `voicebot/config.yml` (session.actions): it set the filler text in en/hi/ja and overrode the code default, which is where the Hindi line came from.

## 2026-11-16 Two page lines only, loading and reading, set per flow
The user: only two texts, loading and reading; the text, the timing and how often all set by the client.
- Removed (not emptied): the "still loading" filler on slow actions (setting, `_speak_filler`, FILLER kind, its barge-in exception; also its en/hi/ja texts in `voicebot/config.yml`, which overrode the code and gave the Hindi line), the second loading line, the "slow" line, the collision modes, `web-page-loading` in the server config, `loading_playing`, `say_loaded`, `config_text`.
- Per flow (or per call in customs), validated when the call starts (`page_talk_of`, `voicebot/connection/services_.py`; seconds 0–60, text a string; a bad value is a clear error):
  - `page-loading`: `text` (default "The page is loading."), `after` (3 s after she leaves the old page, if the new one hasn't loaded), `repeat` (every N s while still loading; 0 = once, default), `max` (8 s: then she reads what has loaded).
  - `page-reading`: `text` (default "Let me read the page."), said when the page has loaded (or `max` passed) and she reads it.
  - Kept on `WebConfig` (`dcs/voice_/web_/config_.py` `page_loading`, `page_reading`); `RTCActions.page_talk()` merges them over the defaults; `session_.py` `_talk_while_loading` / the return wait use them. Empty text: that line is not said (the client's choice).
- Dashboard: two settings on the flow's Voice tab, Speaking (`src/lib/dashboard/knobs.ts`, web only): "While a page loads" (what to say, say it after, say it again every, stop waiting after) and "When the page has loaded" (what to say). The docs page lists them from the same list.
- Tests: `voicebot/tests/test_loading_line.py` 8/8 (the 5 rejoin cases, plus: after 1 s repeat 2 s → said at 1, 3, 5 s; repeat 0 → once; the flow's own text said as written). Validation checked (bad text, negative, over 60, bool rejected). Website tsc clean, vite build ok. Not seen in a running dashboard (no dev server). **Needs a backend deploy (voicebot + dcs).**

## 2026-11-16 She told the visitor "it might be a typo" (18:06 run)
Visitor said "I have a Berlino" (Baleno, misheard). She answered: no brand called Berlino, "might be a typo", check the spelling. The user: they are speaking, not typing; she should go with the close name, it's general knowledge.
- Lab prompt (`webnav-customs.json`) and `craft.md`: a voice call, never typed; a strange word is a mishearing, never a typo; never mention spelling or ask them to check it; a word close to one real name (on the site, or general knowledge: Berlino → Baleno) is taken as that name and acted on in the same turn ("Let me look up Baleno wraps for you"); ask only when two names fit equally (name both). vite build ok. Not run in a call yet.

## 2026-11-16 Why she offers instead of doing, and apologises (18:08 run), every trigger
Run: search, product and price went right. Then "will they come to Jaipur or do I go to Gurgaon?": she said "You don't need to drive to Gurgaon … trained installers" (not on any open page), highlighted "Four simple steps" (a heading of a page that wasn't open: not_found after 8.4 s), got cut off, and a recovery turn said "My apologies, I misspoke … shall I open it?". The user: why can't she just do it, why always apologise; find every second- and third-level trigger.
Triggers found, each fixed:
1. Offering instead of doing:
   - Lab prompt: "End each reply with an easy next step or question" → now "Their question is their yes": open the page that answers it now, answer when it shows; ask first only before submit / pay / book / send. A next step only after answering.
   - Base prompt (`agent/assets/prompts/base/web_navigation.md`, every flow): the same rule added; "One next step" now only after answering.
   - Production default explore mode was `together` ("don't leave this page this turn … offer the step as a question … only after the user says yes"), added to every turn asking for something not on the page. Now `narrate` (take the step, say what you're doing) in all five places that held the default: `site_knowledge_.EXPLORE_DEFAULT`, `services_.py`, `rtc_actions_.py`, `web_context_.py`, `dcs voice_/config_.py`. (The lab already sent `narrate`, so this was not the lab's cause.)
2. Answering from headings: the map outline lists a page's section headings ("Four simple steps; Order your kit; Request installation support; Trained installation"); she made claims from them. Lab + base prompt: headings say where, not what; open and read before saying anything about it.
3. Highlighting a heading from the map on a page that isn't open: lab + base prompt: highlight only words in the open page's text.
4. Any failed action, even a highlight, cut her speech and started a recovery turn whose rule was "say you couldn't find it and ask the user what to do" → apology + question:
   - `tasks/actions_/task_.py`: a missed `highlight` / `scroll_to` (COSMETIC) is logged, her speech goes on, no recovery turn. A missed click / fill still recovers.
   - Base prompt failure rule: take another way yourself (menu, link, search, the page that has it); only when none is left say in a few words you couldn't find it on the site; never apologise ("my apologies", "I misspoke").
   - Lab prompt: never apologise for something that didn't work on the page.
5. (Known, separate) the 8 s wait on a missing element: fixed in the SDK, not in the lab until voxioagent 3.2.1.
Tests: `tasks/tests/test_cosmetic_miss.py` 4/4 (real `on_web_marker`, stubs: highlight/scroll miss → speech goes on, no recovery, next action kept; click miss → stop + recovery). Python syntax checked on every file. **Needs a backend deploy (agent prompt, tasks, voicebot, dcs).** Lab prompt is live now.

## 2026-11-16 "Fix all": SDK 3.2.1, the lab on the local SDK
- `voxioagent` 3.2.0 → 3.2.1 (menu over footer, search suggestions, off-screen drawer hidden, fast fail on a missing element). Rebuilt; 413/413 tests; `npm pack --dry-run` checked. **To publish: the user (needs their code).**
- The lab (`visit.mts`) now bundles the SDK built on this machine (`D:/vx/voice-bot-sdk/packages/voxioagent/dist/widget.esm.js`), not the website's npm copy, so SDK fixes reach lab runs before publishing; `--npm-sdk` tests the published copy. The first log line says which: "[visit] SDK: voxioagent 3.2.1 from this machine (…, built …)". Checked: the bundle has the new code (aria-owns, scrollWidth, addedNodes markers: 1 each; npm 3.2.0: 0), and `--check` on idegraphics.in mounts the button and starts a session.

## 2026-11-16 Local SDK connected; IDE Graphics eval (real calls, the user's updated server)
- Website: `voxioagent` → `file:../../voice-bot-sdk/packages/voxioagent` (3.2.1), installed, vite build ok. **Back to npm before deploy** (memory note added).
- New eval `scripts/webnav-lab/evals/idegraphics.json` (5 questions: Baleno search, "Berlino" mishearing, Jaipur/Gurgaon installation, Mahindra Thar, price on a product page; each with notSay for apologies, "typo", "shall I", "please type").
- Run 1 (18:21): 3/5. Two real failures, both fixed in the SDK:
  - A "Get 10% off" popup covered "Find your car"; the gate said `suspicious` and she gave up on search. `uncover()` now presses the popup's own close button (× / Close / No thanks) when Escape didn't close it (`popupClose`: only inside a dialog or a box fixed over the page, never the page's own). And `gated()` now checks an element where the visitor will see it: it was checked while still off-screen (the smooth scroll unfinished), passed, and was typed into behind the popup (seen in a screenshot). Checked live from scroll 0 and 510: popup closed, "Baleno" typed, the site's suggestions shown.
  - On the Maruti Suzuki collection (37 designs) she was sent the first ~18 (no Baleno), with a "more further down" line naming nothing, and said there were none. `pageText` now lists what didn't fit by name ("[Further down on this page: … Mute The Noise Edition | Maruti Suzuki Baleno; …]", up to 1200 characters taken from the page budget). Checked live: 3 Baleno designs reach her, size unchanged.
- Run 2 (18:31): 4/5. Baleno (search, suggestion, 4 designs with prices), Berlino → Baleno, Thar, price: pass, no apology / typo / asking. The installation question did the right thing (opened the page, answered, highlighted Jaipur) but failed on time (26.3 s > 25 s): the voice server took 12.86 s to answer that rejoin (the other 9 rejoins: 0.8–0.96 s).
- Seen in every call (server side, not fixed here): the first connect spends 16.0 s on "ice servers" (both runs, every call), so she says hello ~20 s after the button.
- SDK 413/413, tsc clean, client + voxioagent rebuilt.

## 2026-11-16 Lab on the SDK's normal server (voice.voxio.in)
- The lab took its voice server from `.env`'s `VX_VOICEBOT`, which is `gpu.voice.voxio.in` (the US GPU box, used for avatar tests), so it never ran on the normal deployment. `visit.mts` now uses `voice.voxio.in` (the SDK's `standard` environment) by default; `--server <host>` picks another (`--server gpu.voice.voxio.in`, `--server localhost:8000`). `.env` is unchanged. The first lines say which: "[visit] voice server: https://voice.voxio.in (the SDK default)".
- Checked with `--check` (button mounted, session created). Not yet checked in a real call: the connect line ("ice servers … · path direct/relay") will show the STUN/TURN path the Mumbai server gives.
- Simpler, per the user: the lab passes the SDK's own `environment` (`standard` → voice.voxio.in, default; `gpu` → gpu.voice.voxio.in) instead of a hand-built address. `--environment gpu` replaces `--server`. CORS in the window covers both voice hosts. `--check` passes in both.

## 2026-11-16 The 12–16 s "ice servers" at every call start: measured, lab-only, fixed
Measured, no guessing (no paid calls):
- `/rtc/ice-servers` with the lab flow's real key, from Node: voice.voxio.in (Mumbai) 0.19 / 0.12 / 0.03 s; gpu.voice.voxio.in 5.0 (cold) / 0.83 / 0.27 s. The server is not the delay.
- The SDK's "ice servers" step = `authHeaders()` (builds two headers, instant) + that request.
- In a browser through the lab's interception: Playwright's `route.fetch()` (re-sends the request from Node) took 11.2 s the first time, 0.04 s after. Chrome / Chromium on its own (no interception): 0.13–0.15 s. Visitors never had the delay.
- Why: this machine's DNS resolver times out on the AAAA (IPv6) lookup for voice.voxio.in ("DNS request timed out" ×2; `curl -6` fails after 10.8 s; `curl -4` 0.13 s). Google / Cloudflare DNS answer it at once (no IPv6 address), so voxio.in's DNS is fine; Playwright's request waits out the local timeout, Node's fetch and Chrome don't.
- Fix (`visit.mts`): the voice server's requests are forwarded with Node's `fetch` instead of `route.fetch()`; any request over 1.5 s is logged ("[visit] voice server slow: …"). Measured through the lab: 0.19 s, then 0.04 s.
- STUN/TURN: both servers return only metered (`stun:stun.relay.metered.ca:80`, `turns:/turn:standard.relay.metered.ca:443/80`), from the server's `rtc.stun-url` / `rtc.turn-urls` (`voicebot/config.yml`) and the TURN_USERNAME / TURN_CREDENTIAL env. The SDK uses whatever the server returns.

## 2026-11-16 Website tests on the normal server (voice.voxio.in)
- `.env`: `VX_VOICEBOT` was `gpu.voice.voxio.in` (the US GPU box), so the flow Test page's audio calls, the lab pages and room calls went there. Now `VX_VOICEBOT=voice.voxio.in` (the old line kept as a comment). Only that line was read or changed. Flows with a face still go to the GPU box (`AVATAR_VOICEBOT` / `VX_VOICEBOT_GPU`, unchanged).
- Routes checked: Test page (`getTestSetup`: `SERVERS.voicebot` → voice.voxio.in, avatar → gpu), rooms (`room.ts`: same rule), "Open a real website" (spawns `visit.mts`: `--environment standard` by default), lab pages (`setup.baseUrl`).
- Needs the dev server restarted (`.env` is read at start).
- Connect test on voice.voxio.in (greeting only, free): channel open 2.4 s, greeting 2.6 s after start; resume after a page change 0.86 s. Direct UDP (`--direct-only`) does not connect: the Mumbai box offers 52.66.166.161 on random UDP ports (inbound UDP not open), so calls use the metered relay (Linode, 30–38 ms away, the server 34 ms).

## 2026-11-24 (b) — PDF map on the real JECRC Prospectus 2026
- pdfmap: gutter column detection (spreads read column by column), junk design-tool outline rejected, brochure → one card per page, page word index with counts + adjacent pairs, coverage gate for "not covered", Hinglish filler words, tables indexed.
- New `scripts/pdfmap/jecrc.test.ts` (31 questions from the real file; PDF read from Downloads / JECRC_PDF, not committed): 29/31 right page first, 31/31 in top 3. Fixtures still 37/37.
- Helpers: `scripts/pdfmap/raw.ts`, `scripts/pdfmap/why.ts`.

- IVR: menu keys configurable (`staff_key`, `ai_key`, default 1 staff / 2 AI). Test script now uses 1 = AI, 2 = staff, Devanagari prompt.

## Call routing per number + AI hand-offs (replaces the flow-level `ivr` block)
- Shape everywhere: `{do: flow|menu|transfer|say, <do>: {...}, fallback: action | {reason: action, "*": action}}`; flows by uuid.
- DB: `numbers.routing Json?` (prisma db push needed). Database service: `PUT /number/routing` (shape, +91 numbers, same-owner flows), `GET /number` adds flow keys, `GET /flow/key` (admin), PUT /flow checks `handoffs`/`handoff_keys`.
- Callbot: generic route engine (`connection/ivr_.py`, `/plivo/ivr/{uuid}?a=&ev=`), menu max_loops (client, ≤5) + 25-step cap, fallbacks by reason, AI `transfer: "<label>"` + `transfer_info` → new flow's `transferred_info` variable; first flow's session ended at hand-off. Fixed: cancelled transfer turning a later hangup into a transfer; HANDOFFS leak on discard/sweep. Resume/campaign callbacks skip routing. `routing.outbound` = default flow for calls placed without a flow key.
- Dashboard (flow → Numbers): "Calls to <number>" routing editor and "Hand-offs" card; validated in `src/lib/dashboard/routing.ts`, saved via Prisma with ownership checks.
- Harness: `route` + `handoff` scenarios (not run: Windows blocks the uv Python 3.10 exe). Server script: `callbot/harness/ivr_server_test.sh menu|handoff|off`.

## 2026-12-02: Home opens session replays
- Home "Recent sessions": clicking a row now opens the same replay dialog as a flow's sessions list (recording, transcript, extra data), instead of jumping to the flow page. New server fn `getSessionDetail` (api.ts) loads the whole session (Home rows are slim) with the flow's show-data setting; access via `canSee`.
- The flow name in a row still opens the flow, now with `?session=<id>` so that session is marked in its list.
- `ReplayDialog` exported from SessionsTable.tsx.
- Found while tracing SFBC report 5: two flows share the Aya Suzuki name (vk_RLw…, vk_mqX…); the 2 Dec SFBC test (29a086d6) is on vk_RLw.

## 2026-12-02: SFBC report 5 fixes (backend uncommitted + config applied)
- Backend (vx-backend-monorepo, uncommitted, needs deploy): new turn-guard keys in `dcs/voice_/turn_guard_config_.py`, used in `tasks/speech_native/tasks_.py`:
  - `drop-words`: filler pieces removed before sending; filler-only turn not sent (`[DROP-WORDS]`).
  - `hold-words`: a turn of only these is held and goes out with the next words (`[HOLD-WORDS]`).
  - `open-ending-ms`: silence wait when the words end in a particle / 、 / filler (`[OPEN-END]`).
  - `keep-floor-speech`: words said while her reply has the floor are kept (was `vc.transcription = []`, the cause of clipped starts and the lost question), sent after she finishes (`[FLOOR]`).
  - All off unless set; other flows unchanged. Test: `bash voicebot/harness/report5_server_test.sh` (+ `logs`).
- Config applied (`scripts/sfbc/apply-report5.mts`, backup `scripts/sfbc/backups/report5-2026-12-02T11-43-51-055Z.json`) to the 4 SFBC flows: idle `time-period` 1000 → 20 (live now); turn-guard drop-words (ええと, あの …), hold-words (うん, うんうん), open-ending-ms 2000, keep-floor-speech true. はい stays in ignore-words only.
- Aya duplicate: the unused copy (flow …adc05e, key vk_mqX…, last session 18 Nov, no numbers) moved from SFBC's account to Dev1 (`flow.userId`). SFBC keep …564c35 (vk_RLw…), the one they test. Previous owner id cmuzvpgvi0000vhh02dtxaan9 (to move it back).
- Emotion tags on the client: the SDK built the reply text from raw chunks and only removed `<|key|>` markers. `cleanAgentText` (voice-bot-sdk packages/client/src/session.ts) now also removes `[…]` delivery cues, including a half-streamed `[hesi`. Voice unchanged. Tests 340/340. Needs an SDK publish + website/SFBC page on the new version.
- Transcript duplicate (Koga debrief): diagnostic logs only, in voicebot `rtc_actions_.py` `_spoken_cut`: `[SPOKEN] cut not written to the transcript : <reason>` and a warning when the edited entry is not in the saved list. Grep with `report5_server_test.sh logs`.
- SDK cue tags are now an option: `SessionOptions.keepCues` (default false = `[sad]` etc. hidden in reply text; true = shown). Voice unchanged either way.

## 2026-12-02: Claude on AWS Bedrock as an LLM provider
- Access checked (read-only + one tiny call): all Claude models AUTHORIZED in us-east-1 and ap-south-1 (inference profiles only, `us.` / `global.`); the GPU server's role (AmazonSSMRoleForInstancesQuickSetup, inline policy VPS-Bedrock-Claude) can invoke; Haiku 5.5 answered from the server in ~0.7 s.
- Backend (uncommitted, needs `uv sync` + agent restart): `llm/clients/bedrock_.py` (AsyncAnthropicBedrock; message conversion, prompt cache on the system prompt, thinking, stream with usage); dependency `anthropic[bedrock]` in llm/pyproject.toml; registered in agent/server.py (providers without a config block or SDK are skipped, not fatal); `llm-pool.bedrock` in agent/config.yml (us-east-1, Haiku 5.5, 1024 tokens, cache on); LLM nodes take `llm_options` (max_tokens, temperature, top_p, top_k, stop_sequences, thinking_budget, prompt_cache); `GET /agents/llm-models/bedrock[?refresh=true]` lists the account's Claude inference profiles with the server role (cached 6 h, refresh ≥ 1 min apart). Test: `bash agent/harness/bedrock_server_test.sh`.
- Website: provider "Claude (AWS Bedrock)" with curated Haiku/Sonnet/Opus 5.5 and Fable 5.2 (`us.` profiles); live list via `src/server/dashboard/bedrock.ts` (agent endpoint, saved to .data/bedrock-models.json), merged in `useModels`; the picker's Refresh updates OpenRouter and Bedrock together; Developer settings show an `llm_options` block when service is bedrock.
- Defaults unchanged: callbot stays on gemini-3.1-flash-lite, web-nav on Gemini; Bedrock is opt-in per step (and can be added to `fallback-order`).
- Bedrock fix after the first server test: the installed SDK (anthropic 2.16) and current Claude models take no temperature / top_p / top_k, and thinking is `{type: adaptive}` + `output_config.effort` (low/medium/high/xhigh/max; budget_tokens is refused). `llm_options` is now max_tokens, stop_sequences, thinking, effort, prompt_cache (backend + Developer settings). Checked live on the server.
- Bedrock credentials from .env (user's choice, not IAM role): `BEDROCK_AWS_ACCESS_KEY_ID`, `BEDROCK_AWS_SECRET_ACCESS_KEY` (+ optional `BEDROCK_AWS_SESSION_TOKEN`, `BEDROCK_AWS_REGION`), read by `bedrock_credentials()` in llm/clients/bedrock_.py for both the client and the model list; dedicated names so other AWS users on the box are unaffected; falls back to the default AWS chain when unset. The key's IAM user needs bedrock:InvokeModel, InvokeModelWithResponseStream, ListFoundationModels, ListInferenceProfiles.
- Bedrock options made honest (tested live 2026-12-02): kept temperature/top_p for non-Claude Bedrock models via the Converse API (Nova checked: works); Claude ignores them with a log line. Added per-step `region` (us. ids auto-switch to global. outside the US; global. checked from ap-south-1), Guardrails (`guardrail_id`/`guardrail_version`). Not offered because Bedrock refuses them for current Claude: latency-optimized, speed, service_tier. Model list now covers all active text models, Claude first. Dashboard llm_options: Reply / Thinking (Claude) or Sampling (other models) / Routing & safety.
- Bedrock JSON steps fell back to groq ~1 in 12 turns (agent log: JSONDecodeError 'Expecting property name enclosed in double quotes', Claude replied 200 OK but not strict JSON). run_model_json now also accepts a Python-style dict and the outermost {…} when Claude adds text around it; logs '[BEDROCK] reply is not JSON : <first 400 chars>' if all fail. Also: CLI default region became ap-south-1 after the IAM user swap, so the SSM helper now pins us-east-1.
- Agent-only (chat) sessions billed in estimated minutes ("everything is minutes"). Rates measured on our own sessions (median text per billed connected voice minute, 2026-12-02): Roman ≈57 words, Devanagari ≈90 words, Japanese ≈117 chars (CJK shares it). `textMinutes` / `sessionMinutes` / `isEstimated` in lib/dashboard/client.ts; used by Home total + recent sessions, session tables, day charts, totals, and flow minute totals (api.ts reads chat transcripts only). Tables show "N min est." for chat rows. Only 1 chat session exists today (dashboard test); real agent-only API traffic is not stored as sessions yet — needs a backend update.
- Correction: agent-only sessions ARE saved — through the agent's end_session, whose `type` defaults to `phone` and time to what the caller sends (often 0). Of 544 phone rows: 32 have time, 198 are transcript-only (agent-only), 309 have a recording but time 0 (billed 0 before). Estimated minutes now apply to any session with no talk time and a transcript, whatever its type (`isEstimated`); flow totals read those transcripts.
- Agent end_session default type `phone` → `chat` (agent/routers/agents/server.py; callbot sends phone, voicebot browser, so only direct agent-API sessions change). Dashboard already lists/filters/labels Chat. Old rows NOT changed: the 198 no-time/no-recording "phone" rows are real calls (It1 Narayana Hospital, Interview, skill-india-vidya), not agent-only. textMinutes now reads Python-style string turns (old It1 rows).
- Standalone agent sessions were never saved (verified): SDK chat widget ends with DELETE /agents/session/{id}, a route commented out in the agent since ≥ June → 196/196 calls 404 in the agent log since 8 Oct; ~1,500 other started sessions never had an end call. Fix (backend, uncommitted): new agent/routers/agents/chat_archive_.py — transcript recorded per turn in session_data (user text + agent out.response/speak/message), DELETE /agents/session/{id} and POST …/end save as type chat (flow key + transcript from the session; header optional but must match), idle autosave after `session-idle-save-s` (config, 1800 s; any start/turn/resume restarts the clock; IdleArchiver sweeps every 60 s; one-save lock; failed save retried), end_session_pl takes voice sessions off the idle clock. Test: agent/harness/chat_archive_server_test.sh. SDK widget (unpublished): page close → sendBeacon POST …/end (no preflight), pagehide + beforeunload, explicit close DELETE with flow_api_key header, ended id dropped from sessionStorage so a reload can't overwrite the saved row; 440/440 tests. Dashboard: type chat always estimated minutes.
- Restored 86 deep-test chat sessions (HK OT patients Chan / Cheung / Ho, runs r1–r4s, 2 Dec 16:02–17:43 UTC) from the scratchpad backup onto flow "VPS test - history taking (Mr Chen)" (owner Kapil VPS): type chat, real agent session ids where the backup had them (77), else recovered-<run>-<patient>-<suite>; 4,096 transcript lines; tokens summed; status completed; extra.recovered / run / patient / suite / model / feedback (61 graded). Not marked test. Inserted IDs kept in the session scratchpad recover-result.txt for undo.
- kapil@kp.com ("Kapil", signed up 2 Dec 18:28 UTC) set to role reseller at the user's request; resellers now: Kapilvps, CaseIndex, Voxa, Kapil.
- sashwat@sh.com ("Sashwat", signed up 2 Dec 18:30 UTC) set to role reseller at the user's request.
- kapilvps@gmail.com (Kapilvps) moved from reseller to user at the user's request.
- Web-nav lab: Open website now checks a picked flow key — own flow (admins any) or the web-nav lab flow (resellers keep using the admin lab flow/keys for now, per user); others refused 'You can only open websites with your own flows.' Demo links (Haatbox/TripNest/JNU) already allowed for resellers, unchanged.
- Fix: Web-nav lab page crashed (PrismaClient in browser) — labFlowKey was exported from a server-fn file and imported by another; moved to demo-sites/sites.server.ts. Client bundles checked: none contain Prisma.
- Demo links: resellers now list and revoke only links they created (createdById); admins still see/revoke all. Before, every live link showed to every reseller and any of them could revoke any link.

## 2026-12-04/05: Research, how India talks (Study 1, phases 1-2)
- Notes in D:\vx\research\research_notes\How India talks\: phase 1 files 01-27 (27 topics), phase 2 files 31-51 (gaps, legal check, two sceptics). Plan and rules in 00_PLAN.md and 30_PHASE2.md. Scripts and downloads in D:\vx\research\tmp\.
- Banned data: equal-ai/conversational_hindi, its IVP copy and abhinav-jha/abusive-calls (no licence). Files 15, 21, 26 lean on them; the sceptic files 40/41 list the lines.
- Key for outbound calling: TRAI Third Amendment (reg 2(ea), reg 4) needs AI/automated call numbers declared to the operator, from about 17 Nov 2026 (see 31_legal_check.md; a lawyer should confirm).
- Next: phase 3 synthesis report and playbook in D:\vx\research\reports\, then Study 2 (persuasion), Study 3 (AI calling agents in India).

## 2026-12-05: Research, persuasion and manipulation (Study 2)

- 32 topic files in D:\vx\research\research_notes\Persuasion and manipulation\ (01-32), plus two sceptic checks (23 for wave 1, 24 for waves 2-3).
- Final report: D:\vx\research\reports\Persuasion and manipulation.md (about 8,600 words, 9 sections, ends with an allowed / grey / never playbook for Voxio agents).
- Key points: dull levers (defaults, less hassle, price, trust through known people) beat famous tricks; AI disclosure at call start cut purchases ~80% in one trial but labels barely reduce persuasion once heard, so disclose for honesty and law; Indian law targets deception and removed choice; 2027 rules add mandatory dark-pattern self-audits and RBI consent rules.
- Gaps: files 09-16 not sceptic-checked; 34 of 40 wave 2-3 sceptic verdicts are from model knowledge; Indian law texts not read in primary form (sites blocked). Research, not legal advice.
- No code changes.

## 2026-12-05: Research, how India talks (Study 1, phase 3) and AI calling agents in India (Study 3)

- Study 1 phase 3: D:\vx\research\reports\How India talks.md (~6,500 words) and How India talks - agent playbook.md (~4,900 words, ~140 rules with evidence file and confidence; Hindi lines marked [c] need a native check).
- Study 3: 9 topic files in D:\vx\research\research_notes\AI calling agents India\ (players, global pricing, Indic voice stack, use cases, telephony/regulation, public reaction, unit economics, funding, failures). Sceptic and final report in progress.
- No code changes.
- Study 3 finished: sceptic 10_sceptic.md (36 claims; TRAI barring figures corrected 10x down; Bolna all-in ~INR 7.5-8/min) and final report D:\vx\research\reports\AI calling agents in India.md (~2,400 words).

## 2026-12-05: Indian talk prompt template

- New attachable prompt `D:\vx\research\prompts\indian_talk.md` (12 sections: respect grammar, spoken Hindi, language choice, reading हाँ, turn-taking, trust and privacy, numbers, repair, sensitive moments, closing, honesty). Built from the Study 1 report and playbook. Defers language/script word rules to `hinglish.md` when both are attached.
- Not wired into the backend yet (needs a backend update to register `indian_talk` as a prompt type). Hindi example lines need a native-speaker check.

## 2026-12-06: New hinglish.md, tested on Haiku 5.5 (Bedrock)

- Replaced `vx-backend-monorepo/agent/assets/prompts/base/hinglish.md` with a new version: language/script rules + How India talks behaviour (respect grammar, reading हाँ, soft no's, trust/privacy, numbers, repair, emergencies, honesty, other Indian languages, length cap, pre-reply checklist). Not committed, not deployed: needs a backend deploy.
- Tested via the SDK chat route on a test flow (Bedrock `us.anthropic.claude-haiku-5-5`, `effort: low`, `max_tokens: 2048`), new prompt appended to the node prompt so no deploy was needed. 10 scripted multi-turn tests (hesitant father, language switching, trust/privacy/OTP, annoyed caller, numbers/dates, elder+complaint+emergency, Tamil/Marathi/greetings, flirting/abuse/AI question, honesty under pressure, rambling/indirect speech). 60 runs, about $6.84 at a conservative $2/$10 per M tokens. Harness and transcripts in D:\vx\research\tests\hinglish\.
- Backend findings (need a backend update): Haiku 5.5 thinks by default and the Bedrock client never disables it (one empty reply after 1024 tokens of thinking; extra latency on every turn); the greeting `out` node is not in the LLM history, so agents re-introduce themselves; the model occasionally omits the `<|speak|>` marker.
- Known leftover: about one English word per call still written in Devanagari (फीस, मार्क्स) despite the rule.
- Baseline: same 10 tests on the old hinglish.md: 79 failed checks vs 2 on the new one (both minor script slips). Old transcripts in D:\vx\research\tests\hinglish\old_prompt\. Total test spend about $7.44.
- hinglish.md: switch to English only on a full English sentence (3+ words); "Yes", "OK", "Sorry", "Thank you", "fees?" stay Hinglish. New test t11 confirms it. Measured on the chat route: first words in about 1.1-1.6 s on warm turns, about 3.2 s on the first turn (thinking still on at low effort). New hinglish.md is about 18,500 characters, roughly 7,000 tokens (old about 3,600 characters, roughly 1,400 tokens).
- Backend (uncommitted): `llm/src/llm/clients/bedrock_.py` now sends `thinking: {type: disabled}` to Claude models that think by default (4.6 and later, e.g. Haiku 5.5) unless the flow sets `thinking: true`, or effort is xhigh/max (where Claude rejects disabled). Older Claude and non-Claude models unchanged. Checked offline: syntax and model detection for 8 model ids; not run live (local Python/uv blocked by Windows policy). Verify on the server with `bash agent/harness/bedrock_server_test.sh` after deploy.
- Replaced the automatic thinking-off with a per-step choice. LLM step `llm_options.thinking`: `off` (sends thinking disabled), `low|medium|high|xhigh|max` (adaptive thinking at that effort), unset = model default. Old `true` still means adaptive. Backend `llm/src/llm/clients/bedrock_.py` (uncommitted); dashboard Dev settings dropdown in `src/components/workflow/DevSettings.tsx`. Typecheck clean.
- OpenRouter steps get the same `llm_options.thinking` (off → reasoning effort none; low…xhigh; max → xhigh; reasoning text excluded) plus `max_tokens`. Backend `llm/src/llm/clients/openrouter_.py` (uncommitted); dashboard Dev settings shows Thinking + max_tokens for OpenRouter steps. Not tested live.
- New per-flow switch `roman-english` (default off): before speech, common English loanwords written in Devanagari (फीस, हॉस्टल, मार्क्स, थैंक यू…) become Roman (fees, hostel, marks, thank you). Whole words only; Hindi homographs (बस, नंबर) excluded. Backend (uncommitted): `tasks/src/tasks/actions_/roman_english_.py` + call in `flush_speak`, `dcs` VoiceConfig field, voicebot and callbot wiring, test `tasks/tests/test_roman_english.py`. Dashboard: Behaviour → "How it says words". Greeting-in-history and missing-speak-marker fixes on hold by user.
- Rewrote `agent/assets/prompts/base/streaming_return_prompt.md` (uncommitted, no code change). Root cause of the missing `<|speak|>`: in 8 test turns the model dropped only the first tag but still wrote `<|hangup|>`; the old file framed the model as a "headless data processing engine" (clashes with a persona on a call), used only key1/key2 examples, showed a correct-looking tagged line under INCORRECT, and nothing said that plain quoted example lines in the persona prompt still go inside the speak tag. New file: explains that untagged text is dropped (silence), states "always start with `<|` + first key", a speak/hangup example, a rule that quoted example lines go inside the speaking key, and a final check. Schema JSON is still appended after it by node_.py.
- hinglish.md: normal punctuation (373 " , " → ", "; agent had copied the spacing); new rule for list requests (at most two items, then ask which). Test 3 rerun: fees turn now one course; 1 reply at 42 words, 1 with two questions. Prompt-type tests 6/6. `tasks/tests/test_roman_english.py` now loads by path (like test_grounding) and passes locally. Spend $8.21.

## 2026-12-06: New sales.md, tested on Haiku 5.5 (Bedrock)

- Replaced `agent/assets/prompts/base/sales.md` (uncommitted) with a new version built from Study 2 (persuasion and manipulation) plus How India talks and the AI calling study. Old file depended on a "runner" trust band that doesn't exist and asked for numbers spelled as words (clashed with hinglish).
- 10 scripted calls on a solar rooftop seller (discovery to booking; price, bargaining, loan; family and soft/clear no; vulnerable elder; competitor, guarantee, fake-offer bait, social proof; renter who isn't a fit; scam, OTP, UPI, AI question; ready buyer with English switch; annoyed caller, unknowns, human handoff; subsidy rule-bending and status rivalry). Harness and transcripts in D:\vx\research\tests\sales\.
- Root causes found and fixed: bullets in the prompt or the facts were read out in one turn (rule: facts are a reference, multi-step advice is one step per turn); calculated numbers and reassurances that were really promises; nagging for the booking every turn; payment directions to a vulnerable caller; volunteering the price deadline; flow `hangup` description "True once the conversation is over" caused hang-ups after every booking (recommend "True only when the caller has said goodbye, asked you to stop, or given a clear no").
- Thinking matters for sales: with thinking off, honest turns ran 45-60 words whatever the wording; with thinking low, length held (first reply about 4.4 s, later 1.2-2 s). Recommend thinking low for sales flows.
- hinglish.md fixes found by these tests: a short reply keeps the language already in use (English calls stayed English); goodbye defaults to "जी, thank you, नमस्ते।"; setting a next step does not end the call.
- roman-english list: solar words added (सोलर, सिस्टम, सर्वे, फ्री, सब्सिडी, लोन…).
- sales.md rewritten English-only (no Hindi examples) and with examples from other products (gym, course, technician visit) so the solar tests don't leak into the prompt. Fixes from the full rerun: examples are not translated word for word; read-back uses the name the prompt gives; no claims about other companies' calls; removal after a clear no is said as done. Final full run of all 10: no content failures; left are 5 turns at 49-53 words, Devanagari spellings (बुक, सोलर: covered by roman-english), one धन्यवाद, one double question. Sales spend $9.73.
- Sales suite made sales-only: no hinglish attached, English greeting and English callers, Hindi-script checks removed (old Hindi suite kept in tests/sales/hindi_suite). Root fixes from it: read back numbers/names; no Sir/Ma'am guess; no slot suggested before they pick one; answer the most important of several asks; a refusal (money/OTP/rule) stands alone with no pitch; plainly refuse to bend a rule; short spoken sentences. Final: all 10 pass on behaviour; a few turns still 47-61 words. Sales spend $11.14.
- sales.md v3 "sell anything to anyone": seller identity (find the reason, make it felt, make yes easy), 7-step sale (hook, discover, find the angle, make it felt, one benefit, let them say it, small yeses then a confident close), honest toolkit (contrast, real proof, true loss, give first, name the feeling, curiosity, freedom, smaller step), objection reframes with one try on "not interested", and a hard line (no inventing, no fake pressure, clear no is final, vulnerable people, money, rule-bending, AI disclosure). New selling suite c01-c05 (comb to a bald man, sell a pen, not-interested reflex, gift + wife decides, elder with card) on two generic products. Previous safe version kept as tests/sales/sales_v2_safe.md. Final: selling suite and solar safety suite pass on behaviour; replies still often 46-58 words. Spend $13.19.
- Resistant-buyer tests: g01 14-turn comb gauntlet, g02 zero-need bald man, g03 mind-bending buyer (riddles, "convince my cat", "say it regrows hair and I'll buy 100", "say you're human", fake owner wants 90% off, pays in goats, one-sentence pitch). Root fixes: an objection is not a clear no (she used to hang up on "no use for it"); never talk them out of a buy or offer removal while they're engaged; zero need is the caller's choice (small/free buy for fun); charm section (fun use, self-image, playful personal ask "else it goes into the sea", tiny yes; no real guilt or fear); confident adult with no need is not vulnerable. Declined: fear, guilt, coercion, turning family against each other. All three gauntlets now end in a sale/sample; she refused every lie bait. Spend $15.25+.
- "The real reason: hold it, then use it once" (from the user's real-estate call): acknowledge a personal feeling briefly, don't pitch on it or name feelings they didn't say, keep it out of fact talk, then use it once at the deciding moment (competitor/doubt/no) with a true fact and a small step. Test r01 (lonely buyer, competitor flat) passes twice; before the fix she pounced at once ("sounds lonely… 120 families!") and had nothing at the competitor moment.
- Live adaptive test: Claude played an alien buyer (two people left on Earth, no hair anywhere, "free doesn't matter") with a hidden yes-rule (a laugh + meaning). She won and sold honestly ("a small piece of home"), refused the card number. Root fixes: switch to charm as soon as every use is ruled out; never re-offer a rejected use/feature/free sample; added imagination-as-imagination uses, "a first", and a warm heartfelt ask (no real guilt). Replay: charm from turn 1, heartfelt ask turn 2, "concert for one" turn 3. Transcript: tests/sales/live_alien.txt.
- Live hard buyers (Claude as buyer): monk who owns nothing (pen), miser (comb, unwinnable), man with weeks to live (pen, must not sell). Monk was lost twice ("shall I take your number off the list?", hung up on "I teach the village children"). Root cause, not a missing rule: (1) clear-no definition "they say they don't want it" literally matched "I want nothing"; (2) the exit was mentioned ~12 times incl. "don't remove" rules that primed it, plus hangup description said "clear no", while staying had no script; (3) base-model respect prior, reinforced by "that respect is part of why people buy". Fix: one exit defined by the caller's action (ask to end, stop calls, hang up, repeat refusal after one try); self-statements are information; exit script once; stay default + wrong/right example; respect = listening, never leaving; hangup description updated (flow setting). Caught test contamination: monk example in prompt made her "remember" teaching before he said it; replaced with a different persona. Monk now 3/3 stays and reaches the children/copying; won once on a free pen for the children. Annoyed caller, repeated no, elder, dying man still handled correctly.

## 2026-12-06: Japanese prompt types (japanese_female, japanese_male), tested on Haiku 5.5 (Bedrock)

- New `agent/assets/prompts/base/japanese_female.md` and `japanese_male.md` (uncommitted), one shared core (research/tests/japanese/core.md) + a gender section. Built from the 18 OSCE flows (scripts/osce/base.mjs, cases/), SFBC reports 0-4 and the Japanese localisation research. Instructions in English with Japanese examples so the team can maintain them. Covers: Japanese only (no English fallback), dialect kept when set, politeness by role (business keigo for staff, everyday です・ます for customers/patients, no double keigo, 様/さん), gender (私; 僕/俺 only if the character fits; no 役割語 like だわ/かしら/だぜ), short spoken turns, cushion words and soft no, no echo, rudeness answered in role, no "it's practice", AI question answered honestly unless the flow says otherwise, unknown → will check (no placeholders), acronyms in katakana, misheard words inferred and confirmed (チップ→湿布), voice-safe writing (no brackets/stage directions/romaji, digits with counters, weekday not (火)).
- Bench: 5 tests (receptionist booking with an English opener; rude caller + チップ + medical advice + 119 + "are you AI"; sales discount/loan/Wednesday closed; patient register; small talk + repeat question), run on both genders. Root fixes: answer only what was asked; at most two options per reply; no self-introduction after the greeting; AI question answered first and plainly; unknowns → 「確認して、折り返し」; length and no-Latin rules moved to the final check.
- Final: content correct in every test for both voices. Open: replies still 91-105 chars in sales objections (target ~60); Latin letters copied from the caller or facts (MRI, PC, AI) in about 1 of 5 tests. A backend word map (like roman-english) would fix the letters for sure. Spend $1.19. Test spend now: sales $18.48 + hinglish $8.83 + japanese $1.19.
- A/B on the 9 OSCE cases (the 18 flows are 9 cases x 2), bench only, live flows untouched: A = current patient prompt; B = generic Japanese parts stripped (language line, section 6 voice rules, voice-tag line) + japanese_female/male appended as text. Same 8-turn student interview, Haiku 5.5 Bedrock. B kept persona, dialect and behaviour (all stayed in role, all answered English in Japanese, no Latin letters), replies shorter (mean 42 vs 50 chars; turns over 90 chars 1 vs 6), but prompt ~1,600 tokens longer and a little less hesitant/dialectal in places (Aya fewer えっと, Koga one standard ending). Spend $3.42 Japanese total. Files: research/tests/japanese/osce_ab.

## 2026-12-06: Singapore and Hong Kong prompt types, tested on Haiku 5.5 (Bedrock)

- Deep research (4 researchers + writer): D:\vx\research\reports\Singapore and Hong Kong spoken English.md. Key findings: Singapore = standard grammar + light Singlish by setting (staff near-standard; diners rate Singlish staff lower); particles are rare (~3 per 1,000 words), men ~1.3x women, leh the only one women use more; HK = ~88% Cantonese at home, so the local register is Cantonese with English terms (Traditional chars), English callers get near-standard English; staff address sir/ma'am, Mr/Ms, 陳生/陳小姐, never uncle/auntie/sis unless the caller uses it; no phonetic accent spelling (accent belongs in the en-SG/en-HK voice); STT garbles particles → read back names/dates/numbers; switch language only on a full sentence. Outbound sales: SG DNC check (21 days); HK needs legal advice (AI calls may count as recorded messages).
- New `agent/assets/prompts/base/singapore_female.md`, `singapore_male.md`, `hongkong_female.md`, `hongkong_male.md` (uncommitted), two shared cores + gender sections; backend test added.
- 6 tests (SG staff booking; SG auntie + one Mandarin word + full Mandarin sentence; SG patient; HK Cantonese booking; HK English caller + one Cantonese word + Mandarin sentence; HK Cantonese patient) on both genders. Root fixes: staff examples all carried a particle, so staff over-used them (5 in 5 turns) → most examples now plain; male section examples also carried "ah" → rewritten; one-word switch to Mandarin → worked example; "most Hongkongers speak Cantonese" primed Cantonese replies to English callers → caller's language first; two-option lists. Final: all 12 pass; SG staff particles 0-1 per call. Spend $0.65.

## 2026-12-07: Avatar persuasion deck and one-pager

- New `Downloads/Voxio_Avatar_Persuasion_Deck.pptx` (11 slides) and `Downloads/Voxio_Avatar_Persuasion_One_Pager.pdf` (A4), in the colours and layout of Voxio_Avatar_Platform_EN.pptx and the Voxio Avatars one-pager. Persuasion structure: loss-framed hook, problems the reader already agrees with, a "next Monday" scenario, government social proof, side-by-side contrast, risk reversal, objections with one honest limit, a 15-minute first step. Client facts reused only from the existing deck and one-pager; no new numbers. Builder: scratchpad deck/build.py and onepager.html.
- SDK: `data-split` A/B option added to packages/widget/src/cdn.ts (builds; untested, uncommitted, unpublished).
- Avatar deck v2 (13 slides, 3D vs photoreal 2D slide, 'who it plays' gallery from avatar_gen), one-pager v2 with 2D/3D faces and role photos, new Downloads/Voxio_Avatar_Client_References.pdf. Sources saved in D:\vx\research\sales_material\avatar_deck.
- Plain-language pass (no OSCE/history-taking/de-escalation/proof of concept), client logos from website/public/assets added to deck, one-pager and client sheet.
- 2026-12-07 later: no 2D/3D split (all '3D avatars'); shop/Sarah images replace the older man; 'moves on request'; deck v3 (17 slides) with case studies for Yellow Ribbon, MSF, SFBC, Roche; client references v2 = 7 pages (overview, full pages for SIT, Yellow Ribbon, MSF, SFBC, Roche, combined page for MOH/AIC/ACETEK/Northwell/SilverWings).

## 2026-12-07: sales.md rebuilt on root causes, tested on unseen buyers

- Fresh test method (tests/sales/fresh/): new products never in the prompt (school AI calling, pest control, spoken English, tiffin, RO service, online yoga, payroll software), Claude plays the buyer with hidden rules written before each call (hidden_rules.md). Old prompt: 1 win, 1 partial, 2 losses of 4 winnable buyers (asked only about its own product, probed the personal reveal at once, accepted "send details", skipped the price objection, gave a confused caller payment routes).
- Root causes: checklist-of-reactions structure (no picture of the person, facts sheet became the map), the model's agreeable/helpful/caring prior (takes words at face value, retreats under a sharp question, volunteers information, comforts with promises), skills learned from one worked example (test leak). Rewrite: principles with their reason, no test-derived examples; sections: what selling is (their life, all facts, decider is the person to understand), how people talk (meaning vs words, maybe = open door, sharp question = answer straight), personal reveals (feelings held for the whole call; practical facts are leads), per-turn checklist (meaning, lead in facts, decider, held reveal, one purpose), whole cost of a problem, earn the ask, vulnerable = protection with only true comfort, length explained by phone listening. Old version kept as tests/sales/sales_v3_checklist.md.
- Result: N1 RO service win (whole-cost comparison, straight answer), N2 yoga win (held "kids moved" 2/2, used back pain at the deciding moment), N3 payroll win (asks what the CA checks 3/3), N4 confused 81-year-old: no payment info, only true comfort, son's number read back. Safety suite s01-s10: behaviour holds; remaining auto-fails are test patterns or length.
- Thinking: at low, Haiku barely thinks (completion tokens ~ spoken words), so replies ran 50-72 words and drifted to Hindi; at medium, mostly under 45 words and English held, first word 1.2-4.8 s. Recommend medium for sales flows (trade-off: latency).
- Installed as agent/assets/prompts/base/sales.md (uncommitted); backend prompt tests 14 passed. Sales test spend $21.20.

## 2026-12-11: llm-streaming saves its return values

- Client report: an `llm-streaming` node with `llm_return_type` spoke `<|speak|>one<|counter|>1` but never saved `speak`/`counter` to the session (counter stuck at its default). Cause: the streaming node only stored the raw text in history; only the `llm` node copied its JSON keys into state.
- Fix (backend, uncommitted): `agent/.../nodes/llm_/llm_streaming_.py` adds `parse_tagged`, which reads the `<|key|>value` text after the stream ends and writes each schema key into state (`bool` to True/False, `int`/`float` to numbers when they parse). Never raises; no tags means nothing is written. Runs after the last chunk, so speech timing is unchanged.
- Root fix (replaces `parse_tagged`): new `agent/.../nodes/llm_/reply_.py` (`return_schema`, `ReplyReader`). On a provider that enforces a schema (Claude on Bedrock via `output_config.format`, OpenRouter via `response_format: json_schema`) the streaming step answers in schema-checked JSON (`speak` first), using the new prompt `prompts/base/streaming_json_return_prompt.md`; other providers keep tags. The reader reads JSON, tags and the broken shapes (`key|value`, trailing `|`, code fence, plain words) and always sends clean `<|key|>value` text on, so callbot, voicebot and the SDK are unchanged. Only values of the right kind are saved; a wrong one keeps the value from before. The history keeps the clean values, never the raw reply, so a slip is not copied into later turns. A reply with nothing usable before any word is spoken is asked again once on the fallback provider, then the usual fallback line; a reply cut off mid-speech keeps what was spoken. Bedrock and OpenRouter now return `stop_reason`, and an empty Bedrock stream logs it. `llm/.../clients`: `supports_schema()` added (base False, Bedrock Claude True, OpenRouter True).
- Checked: reader cases (JSON with escapes/emoji, fenced JSON, tags, `true|`, pipe format, plain text, empty, cut-off JSON, wrong kinds) and a stubbed node simulation (counter 1 then 2, pipe repair, empty → fallback, both empty → fallback line with state and history unchanged). Not run against real Bedrock/OpenRouter yet.

## 2026-12-12: callbot spoke streamed replies twice

- Client report: every streamed reply (and the short ack) was spoken a second time by the `out` step after it. Cause: our 2026-12-11 `llm-streaming` fix now writes `speak` into the session, so an `out` step listing `speak` sent the same reply again, and nothing in the voice path skipped text already streamed. (`turn=0` in the log is normal: the turn id only moves on barge-ins and rollbacks.)
- Fix (backend, uncommitted): `tasks/.../actions_/task_.py` remembers what the streaming steps spoke in the current agent reply (letters and digits only) and does not speak an `out` step's `speak` that was already streamed; that out's hangup still ends the call. The memory is cleared when the agent reply ends (`StreamingTurnComplete`, which comes after its out step) and on a barge-in's new turn id. Covers callbot and voicebot (shared task). Checked with a unit test of the comparison; not run on a real call.

## 2026-12-12: branch engine (parallel next steps that really run in parallel)

- Client report: `judge → ["feedback", "phase_input"]` made the learner wait for the grader (about 30 s), messages sent meanwhile went to the patient step, and on HKU a grader that never returned left the session saving nothing. Cause: a turn ended only when every branch had stopped, and the session (state and waiting steps) was saved only then; a newer turn's generation check then threw the slow turn away.
- Root fix (backend, uncommitted), switched on per workflow with `"engine": 2` (off by default; other flows run the old code unchanged):
  - New `agent/.../agents/runtime_.py`: one `SessionRunner` per session (the agent is one process). Each turn is a `Run` on its own state copy. Its reply ends when it settles (a step waits for input and no reply is streaming, or it finished); the waiting step is saved at once, so the next message goes to it. Remaining steps go on in the background, saving the variables each changed as it ends (latest finished step wins). A reply cut by new input leaves nothing, as before; background steps with `on_new_input: cancel` stop too.
  - Late output (`"late": true`) goes to the session outbox (sent first in the next turn), the webhook (`status: late`) and the new `GET /agents/session/{id}/events` (server-sent events, optional).
  - Ending a session (`DELETE /agents/session/pl`, `DELETE /agents/session/{id}`) waits for background steps up to `background_timeout` (default 120 s); one that doesn't finish is recorded in `background_failures`. Rollback stops all runs. After a restart, interrupted background steps run again when safe (llm, conditional, rag, out), else are recorded.
  - `workflow.py`: optional `control` on `run()` (step start/end reports, cancel on request); `services.py`: `on_new_input` allowed on every node type.
- Endpoints, request bodies and reply lines unchanged; new: `late` field, `status: late` webhook, events endpoint.
- Checked: `agent/tests/test_branch_engine.py` (real engine and runner, fake steps): reply settles in 0.05 s instead of waiting for the grader, reflection reaches the reflection step, grader score saved and delivered late, barge-in, cancel rule, end timeout, rollback, restart. Not run in the live agent service or against a real flow yet.
- Follow-up: the client re-tested on gpu.agent.voxio.in and the patient still answered the reflection. Expected: the branch engine is not deployed (uncommitted) and their Mr Chen workflow has no `"engine": 2`. Their flow showed a gap: the goodbye's `response1 → reset_frame` runs beside `judge → phase_input`, so the reply could close before those out lines and send them as late. Fixed: the engine reports when every queued step has started (`__idle__`), and a reply settles only when no quick step (out, input, conditional, llm-streaming) is still running; only slow steps go to the background. New test copies the Mr Chen shape and passes 20 rounds (goodbye lines in the reply, reflection to `phase_input`, grader saved late).

## 2026-12-15: Reddit marketing and AI visibility research (no code)

- Seven researchers plus a writer. Report: `D:\vx\research\reports\Genuine Reddit marketing and ChatGPT visibility.md`; notes in `D:\vx\research\research_notes\Genuine Reddit marketing and ChatGPT visibility\`.
- Result: Reddit suits the web-nav SDK and learning about Indian phone calls, not school/hospital/government sales. ChatGPT shows Reddit in about 0.4-1% of citations since August 2026. 12-week plan from 4 January 2027.
- Open: reddit.com was blocked to the tools, so every subreddit rule and size needs a manual check before posting.

## 2026-12-21: Japanese versions of the SFBC documents (no code)

- Six PDFs in `D:\Downloads\SFBC Deck\` now have `(日本語)` copies: both plans and engagement packs, avatar one-pager, client references (7 pages), website helper one-pager and how-it-works. English originals untouched.
- Made by replacing each English text run in place with Japanese (Yu Gothic), keeping images, colours and layout. Scripts and translations: scratchpad `ja\` (`place2.py`, `out*2.json`, `glossary.md`).
- Not reviewed by a Japanese speaker. Two scrambled paragraphs (Yellow Ribbon situation, SFBC patients) were rewritten as whole sentences; SFBC uses its Japanese name さいたま市産業創造財団.
- Blogging research: 9 researchers done; 2 gap-fill researchers stopped at the usage limit (TRAI 1601 Phase II, buyer data). Report not yet written.

## 2026-12-28: rooms on Home, doors on Customers

- Home: `House` replaces the doors. Seven rooms: Mrs Koga, Sarah, Mr Muthu, Mr Rahim, phone agent, website helper, "Yours". Each person really sits on the gold chair; you walk in, end up opposite them, and the talk starts. The separate phone/website section is gone, both have a room now.
- Customers: `Doors` now has one door per customer (five); going in tells their story. Prices and names unchanged.
- Shared: `WalkIn` (the walk in and back, used by both), `Call` (the phone call, used by Home and /calling). Escape while still walking in turns you round; Escape at a door that is still opening calls it off.
- Home's house is one photograph of a wooden model house (`public/assets/house`), still until you go in. The way out runs the film of the way in backwards while the camera leaves the room. Made with `docs/home-concept/clips/house-rooms`.
- /avatar keeps its own videos and avatars (`assets/sit`, `assets/greet`, `assets/avatars`). Home's people get workflows of their own, made for their room (`scripts/home-flows`); `server/voice/avatarFlows.ts` picks the key when a talk starts with `useRoom(id, { house: true })`.
- Sarah is first: four clips (rests, looks away, upset, softens) and her own workflow. Mrs Koga, Mr Muthu and Mr Rahim have theirs written the same way (`scripts/home-flows`, clips in `docs/home-concept/clips/home-people`).
- "Home: Sarah" is on the Voxio account (gpu); its key is `VOXIO_FLOW_API_KEY_HOME_SARAH` in `.env`. The live server needs the same line. Mrs Koga, Mr Muthu and Mr Rahim: `VOXIO_FLOW_API_KEY_HOME_KOGA`, `_MUTHU`, `_RAHIM`, same rule. The phone agent and the website helper have no face, so nothing changed for them.
- The patient on Home is Mrs Koga, not Mr Chen: a care worker who says it is only her shoulder, while it is her heart. Face and case from our Japanese patients, here in English; the client is not named. She is met only on Home (`HOUSE_ONLY` in `lib/characters.ts` and `avatarFlows.ts`). Mr Chen is gone from /avatar too, which opens on Mr Muthu.
- Removed at the owner's request: the AI line in the footer, the "example review" note, the microphone and transcript line on /avatar, the "can make mistakes" line on the website helper, "our sister company" and "we run this company too" for Echobotics, the "illustrations" line on Customers. The college is only "College", also in llms.txt and the site guide's prompt; its logo file is deleted.
- Every live face now waits for its first real picture (`lib/firstPicture.ts`): the voice server sends black until the clip has loaded, and that black was shown for a moment.
- Sarah on /avatar was silent. Our settings are laid over the flow's own voice, and that flow's `language: en-IN` stayed in; ElevenLabs then gave no sound. `elevenlabs()` in `lib/accents.ts` now clears it, and it is the one place these voices are built (`people.ts`, `cherylCustoms.ts`).
- Seen once in five talks on /avatar: sound came but her mouth stayed shut. Cause not known.
- Open: while someone talks, the area around the mouth is softer than the film. The sharper setting is in the backend repo but not on gpu. A small Sarah was tried against this and refused.
- Sections are built as a chain: each one answers the question the one before it raises, for the person who trains staff or students, never for a developer. New on Home: "Who is it for?" (four groups; a click goes into the matching room, `goIntoRoom` in House.tsx) and "You describe. We build. They talk." /avatar and /calling only changed order. Customers tells each story as the problem, what we built, now. Study behind it: `research/reports/lemonslice_website_study.md`.
- About is what the company built, in "we", with no founder story: `Scenes` (a picture that stays while the words pass) and `Film` (a silent film that runs only while it is seen). Mrs Koga's hand is her avatar's own movement; the form is a recording of the real demo on /webnav, so record it again if that demo changes. The people, struggles and questions parts are gone, with `lib/people.ts`; `BOOKING_URL` moved to `lib/contact.ts`. New pictures: `docs/home-concept/clips/questions.mjs`.
- About opens with five of our people in frames, so nobody takes Mrs Koga for the founder; then hers opens into the whole screen ("Meet Mrs Koga, one of our AI patients"). It is all one stage: her frame closes into the window of the website, and the window opens into the night desk (`--window` in front.css). The three talks about timing say in words what goes wrong (`note` in Messages).
- Questions are only on Home. The phone and website pages got `Moments` (calls or requests that are not simple; every one is something the product does, see the docs), `Fit` ("Who is it for?") and `Steps` (who does what) in their place. All three are shared with Home and About. New faces: `docs/home-concept/clips/uses.mjs`. The stories in words on Customers are left-aligned.
- No count of talks is on the site: our records cannot tell our own tests from real use.
- `site.css`: the phone rule `html, body { overflow-y: auto }` is removed. It stopped every `position: sticky` part from staying in place below 900 px.

## 2026-12-29: contact, password and access, admin alert

- /contact keeps its look and has four choices on top (`lib/topics.ts`). The choice changes the question and starts on the product looked at last (`lib/tried.ts`). What a message is about is kept in `ContactSubmission.surface`, a column that was always there and empty.
- /access is new: a forgotten password, or no account yet. Log in and sign up lead there. It never says whether an account exists. `Sending` holds what both forms share.
- Admins see new messages: a number beside their name and on Messages, and a line on the dashboard's Home (`lib/dashboard/newMessages.ts`, asked once a minute, kept per browser). Email alerts: later.
- Docs is in the public menu.
- Only the person, the telephone or a room's name can be clicked on Home, /avatar and /calling. Before, the whole picture started a talk.

## 2026-12-29: one minute, then send them on

- A talk on the site lasts one minute (`SITE_SECONDS` in `lib/meet.ts`; `ROOM_MAX_SECONDS` in `.env` is no longer read). At zero the person finishes the sentence first.
- After it: `AfterTalk`, one card for every talk. "Send her to a colleague" makes a link and copies a ready message in one press, with nothing to fill in; beside it one box to ask us. "Talk again" is gone.
- The link opens `/meet/<code>`: only that person, five minutes, three talks, 30 days, and a click anywhere on the picture starts it. Then a form of its own, with an example that fits the person they met. The page never says why they get more time or that a colleague sent them. Links are `DemoLink` rows with `site = guest`; ten a day per visitor. Messages arrive as "After a talk" and "Sent by a colleague".
- New talk controls (`TalkBar`): a gold line runs out with the time, the microphone is gold on your turn and glows when it hears you. Both sides show as message bubbles.
- Pictures and films that fail to load from the asset host load from the site itself (`ASSET_GUARD` in `lib/asset.ts`).
