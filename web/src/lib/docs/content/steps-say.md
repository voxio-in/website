Use Say for lines that must be the same every time: the greeting, “this call is recorded”, the goodbye. No AI is involved, so it is instant and never changes a word.

## What it sounds like

@talk
Agent: Good morning, Sunrise Dental! How can I help?

@path *Say* > Listen > AI answers

## Set it up

In the dashboard, add a **Say** step and type the words in **What to say**. In code:

```json
"greeting": {
  "type": "out",
  "parameters": { "out_dict": { "speak": "Good morning, Sunrise Dental! How can I help?" } },
  "next": "listen"
}
```

## Say what an AI step decided

After an [AI thinks](steps-ai-decision) step, use Say to speak its answer:

```json
"reply": {
  "type": "out",
  "parameters": { "variables": ["speak", "hangup"] },
  "next": "listen"
}
```

`variables` lists what to send. `speak` is spoken. If the AI also set `hangup` to true, the call ends after the sentence.

## Settings

@set out_dict | What to say and send | names with values | `{}` | The fixed things this step sends.
`speak` is said out loud. `hangup: true` ends the call after it. Any other name you add goes to your [webhook](webhooks) without being spoken:

```json
"out_dict": { "speak": "You are booked.", "stage": "booked" }
```
@set variables | Values to pass along | a list of names | `[]` | Send values from earlier steps.
A name with no value yet is left out. If the same name is in `out_dict`, the value from here is used.
@set remove | Take words out | a list of patterns | `[]` | Removes matching text from the `variables` before it is sent.
Patterns are regular expressions, a way to describe text. `"\\[.*?\\]"` removes anything in square brackets. It never touches `out_dict`. To hide voice cues everywhere, use [Hide voice cues](voice-cleanup#remove_tts_tags) instead.
@set flags | How patterns match | `DOTALL` | `DOTALL` | Lets a pattern in `remove` reach over several lines. It is the only choice.
@set interruption_type | If the caller talks over it | one of six ways | `full` | Whether this line can be cut short. All six are in [Interruptions](turn-taking-interruptions).
Use `no` for a line everyone must hear:

```json
"parameters": {
  "out_dict": { "speak": "This call is recorded." },
  "interruption_type": "no"
}
```
@set interruption_metadata | Details of the interruption rule | names with values | `{}` | The seconds or the number of words that some rules need. See [Interruptions](turn-taking-interruptions).
@set input_variables | Not used here | names | `{}` | Accepted so all steps look alike. It changes nothing in a Say step.

## Common mistakes

- **A long greeting.** People start talking before it ends. Keep it under ten words.
- **Numbers read strangely.** Write them as you want them said: “ten to two” instead of “10-14”.
- **The call goes silent after it.** The step has no `next`. Join it to a Listen step.
