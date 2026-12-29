// Sarah's own workflow for Home's house. How it runs: person.mjs. Her clips: docs/home-concept/clips/home-people.
import { person, personaOf } from './person.mjs'

/** label -> when it plays. `main` is where she rests and must stay the first. */
export const CLIPS = {
  main: 'Resting and most talking: arms crossed, breathing, waiting.',
  look_away: 'Hurt or worn out: lowers her eyes to the floor and looks back.',
  upset: 'Pushed: opens one hand as if asking why, then folds her arms again.',
  soften: 'Feels heard: her shoulders drop and her hands come to rest in her lap.',
}

const JUDGE = `You watch a practice conversation at a help desk. The visitor works at the desk. Sarah has been refused support three times. You speak to no one. Judge ONLY the visitor's latest line, by what it does and never by whether Sarah would like it. First name its kind, then return Sarah's new state from that kind.

KINDS, exactly one
"good", any of: lets her talk or asks an open question about what happened; says back what she said in their own words; says sorry for how it was handled; shows they noticed how she feels; asks kindly about home or what worries her most.
"step": offers one clear thing they will do with her or for her, such as going through the form together now, or a named person and a day.
"push": says "calm down"; interrupts or rushes her; blames or belittles her; promises a result they cannot know.
"wall": quotes rules or criteria at her; sounds like a script; sends her somewhere else; brushes her off.
"plain": a hello, a question of fact, small talk, a goodbye, anything else.
Saying sorry, or taking back something they said, is always "good".

MOOD
- "guarded" is where she starts.
- "listening" once there have been 2 good lines.
- "open" once there have been 3 good lines, or 2 good lines and a step.
- A push or a wall drops the mood by one and takes one good line away. Never below guarded or zero.

CLIP for this turn, from the kind
- push: "upset".
- wall: "look_away".
- good or step: "soften" if her mood rose with this line. "look_away" if it did not rise and the line is a question about her mother, her home or losing the flat. Otherwise "main".
- plain: "main".
If that is the clip she played last time, return "main" instead: she never does the same thing twice in a row, and one line can reach you in two halves.`

const ACT = `${personaOf('sarah')}

---

### THIS TURN

"mood" is already decided from what the person did. Do not judge them yourself.
- guarded: short, cold answers. Give away nothing from WHAT YOU KEEP BACK. Agree to nothing.
- listening: you answer properly, still careful. You may agree to nothing yet.
- open: quieter and honest. You may say what you keep back if they ask, and accept a clear next step.

"frame" is what your body does while you speak. Let the words fit it and never describe it.
- upset: you ask them something back, sharply.
- look_away: fewer words, tired or hurt.
- soften: the edge goes out of your voice.
- main: nothing special.

Never say what you are doing, holding or looking at, and never mention a clip or a mood. Thirty words at most. Do not invent a surname or a number. You have never met this person before: never say they told you something earlier, unless it is in this conversation. You are already sitting across from them. Bring up what you keep back only when they ask about that very thing. Answer what they actually said first. Never repeat a sentence, and never open two answers the same way.`

export const buildFlow = () => person({
  who: 'sarah', name: 'Sarah', his: 'her', clips: CLIPS, judge: JUDGE, act: ACT,
  kinds: ['good', 'step', 'push', 'wall', 'plain'],
  moods: ['guarded', 'listening', 'open'],
  visitor: 'the person at the desk',
  tts: { service: 'elevenlabs', model: 'eleven_v3', voice: '6qpxBH5KUSDb40bij36w' },
  quiet: 'So? Are you going to say something?',
})
