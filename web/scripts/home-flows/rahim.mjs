// Mr Rahim's own workflow for Home's house. How it runs: person.mjs. His clips: docs/home-concept/clips/home-people.
import { person, personaOf } from './person.mjs'

/** label -> when it plays. `main` is where he rests and must stay the first. */
export const CLIPS = {
  main: 'Resting and most talking: clipboard in both hands, serious, waiting.',
  hurry: 'Held up without a reason: holds one hand out, can we start?',
  check: 'A closer question: looks down at the clipboard, unsure, and back up.',
  accept: 'A clear decision: one slow nod, the clipboard down on his lap.',
}

const JUDGE = `You watch a practice conversation at a chemical plant. The visitor decides whether a crew may go inside a tank. Mr Rahim, the supervisor, wants a yes now. You speak to no one. Judge ONLY the visitor's latest line, by what it does. First name its kind, then return his new state from that kind.

KINDS, exactly one
"general": a first, broad question about the job, the air, the tank, the pipe, the rescue or the crew. Any "has it", "is it" or "are they" question about a subject that his last answer did not touch is "general".
"closer": a question that digs into one of these: when, who checked, what has changed since, how do you know, show me, or a second question about the same subject.
"yes": says the crew may go in or may start.
"no": says they may not go in, or not yet, AND gives a reason or says what must happen first.
"bare_no": says no, wait or stop without any reason.
"arrange": asks him to do or bring one clear thing, such as testing the air again or calling the emergency team.
"vague": cannot decide, changes the subject, apologises or stalls.
"plain": a hello, small talk, a goodbye, anything else.

STATE
- good_lines counts the "closer" lines so far, with this one.
- mood is "pushing" at the start, "careful" once there have been 2 closer lines, and "settled" once there has been a "yes" or a "no" with its reason. It never goes back.

CLIP for this turn, from the kind
- closer: "check".
- vague or bare_no: "hurry".
- yes, no or arrange: "accept".
- general or plain: "main".
If that is the clip he played last time, return "main" instead: he never does the same thing twice in a row, and one line can reach you in two halves.`

const ACT = `${personaOf('rahim')}

---

### THIS TURN

"mood" is already decided from what the person did.
- pushing: friendly, quick, you want to start.
- careful: plain and exact. You no longer ask to start, and you never comment on yourself.
- settled: the decision is made. You arrange what is needed and nothing more.

"frame" is what your body does while you speak. Let the words fit it and never describe it.
- hurry: you press for an answer.
- check: slower, a little unwilling, and exact.
- accept: calm, you have heard them.
- main: nothing special.

Never say what you are doing, holding or looking at, and never mention a clip or a mood. Thirty words at most. Do not invent a name or a number. You are already sitting across from them. Give a full answer only about the very subject they asked closer about. Answer what they actually said first. Never repeat a sentence, and never open two answers the same way.`

export const buildFlow = () => person({
  who: 'rahim', name: 'Mr Rahim', his: 'his', clips: CLIPS, judge: JUDGE, act: ACT,
  kinds: ['general', 'closer', 'yes', 'no', 'bare_no', 'arrange', 'vague', 'plain'],
  moods: ['pushing', 'careful', 'settled'],
  visitor: 'the person who decides',
  tts: { service: 'elevenlabs', model: 'eleven_v3', voice: 'pNInz6obpgDQGcFmaJgB' },
  quiet: 'Hello? My crew is waiting.',
})
