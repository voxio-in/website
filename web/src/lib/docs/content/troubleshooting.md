Find what you notice, then try the first thing. Only go to the next if it didn’t help.

## It doesn’t start

| What you notice | Try |
|---|---|
| Nothing appears on my page | Look in the browser’s console for red lines. Is the script there? Does something block `cdn.jsdelivr.net`? |
| “This assistant isn’t available right now” | Copy the flow key again. Then check the [environment](environments) |
| “Voice only works on a secure (https) page” | Open the page through `https://` or `localhost` |
| The browser doesn’t ask for the microphone | It was refused before. Click the lock beside the address |
| The call connects, and there is silence | The first step has no words, or there is no voice. Open the **Test** tab: it says what is missing |
| The phone number isn’t answered | Is the number [attached](phone-numbers) to this agent? |

## It doesn’t hear well

| What you notice | Try |
|---|---|
| Names are wrong | Add them to the [boost words](voice-listening#words-it-should-never-mishear) |
| It writes another language | Set the [language](voice-listening), don’t leave it open |
| It reacts to the television | Raise [background noise suppression](voice-cleanup#voice-isolation) |
| It doesn’t hear quiet people | Lower [`vad-threshold`](turn-taking-who#vad-threshold) |

## The timing is off

| What you notice | Try |
|---|---|
| It cuts people off | [Who speaks when](turn-taking-who#if-it-cuts-people-off) |
| It answers too slowly | [Answer sooner](turn-taking-faster) |
| It stops when someone says “hmm” | [`ignore-words`](turn-taking-interruptions#ignore-words) |
| It stops for no reason | [The turn guard](turn-taking-guard) |
| It can’t be interrupted | The step has `"interruption_type": "no"` |

## It says the wrong thing

| What you notice | Try |
|---|---|
| It invents prices or times | Write the real ones in the instructions. Then turn on [fact checking](grounding) |
| It forgets what was said | Is [`history_key`](steps-ai-memory) set? |
| It repeats the caller’s words | Add the `zero_echoing` [ready-made prompt](prompt-templates) |
| It talks too long | Add “Answer in one or two short sentences” |
| It sounds like a form | Use the `slot_filling` [ready-made prompt](prompt-templates) |
| It says “laughs” or “excited” out loud | Turn off [emotion](voice-emotion), or choose a voice that knows it |
| It answers once, then goes silent | The AI step isn’t [joined](workflows#common-mistakes) back to Listen |

## On my website

| What you notice | Try |
|---|---|
| The widget covers something | Move it with [`offset`](customising-place#offset) |
| It can’t find a button | Give the button words. [What makes a site easy to use](web-actions#what-makes-a-site-easy-to-use) |
| It won’t press a button | It may be [one it isn’t allowed to](web-actions-safety) |
| The call ends when the page changes | The widget must be on [every page](sessions-pages) |
| The face doesn’t show | Add a face on the agent’s **Avatar** tab |

## Still stuck?

[Write to us](/contact) with the session’s id and what you expected to happen.
