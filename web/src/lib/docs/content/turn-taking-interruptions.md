In a real talk, people stop when the other person speaks up. Usually the agent should too. But a legal notice should be heard to the end, and “hmm” isn’t an interruption. You decide this for each speaking step.

@talk
Agent: We have Saturday at 10, at 11, at 12, or on Monday…
Caller: Eleven is good.
Note: With “Stop and listen”, the agent is already quiet
Agent: Eleven it is.

## The six ways

| Name | In code | What the caller can do |
|---|---|---|
| Stop and listen | `full` | Cut in at any moment |
| Always finish | `no` | Not cut in. The agent finishes first |
| Only at the start | `duration` | Cut in during the first seconds, then no longer |
| Only after a few seconds | `inverse_duration` | Cut in only after the first seconds |
| Only on short replies | `word_length` | Cut in if the reply is short |
| Only on long replies | `inverse_word_length` | Cut in if the reply is long |

If you are not sure, keep `full`.

## An example

Everyone must hear the first three seconds of this notice. After that, people who know it may go on:

```json
"notice": {
  "type": "out",
  "parameters": {
    "out_dict": { "speak": "This call is recorded for quality. If you don't want that, please tell me now." },
    "interruption_type": "inverse_duration",
    "interruption_metadata": { "duration": 3 }
  },
  "next": "listen"
}
```

## Settings

These go on [Say](steps-say), [AI answers](steps-ai-reply) and [Use the website](steps-guide-on-website) steps.

@set interruption_type | If the caller talks over it | one of the six | `full` | What happens when the caller speaks at the same time.
@set interruption_metadata | The details | names with values | `{}` | Holds the three values below.
@set duration | Seconds | a number | needed for `duration` and `inverse_duration` | Counted from the moment the agent starts speaking.
@set length | Words | a number | needed for `word_length` and `inverse_word_length` | What counts as a short or a long reply.
With `"interruption_type": "inverse_word_length"` and `"length": 20`, a caller can stop any reply that is longer than 20 words.
@set ignore-words | Words that don’t count | a list of words | none | Sounds people make to show they are listening.
```json
"interruption_metadata": { "ignore-words": ["hmm", "okay", "yes", "haan", "achha"] }
```
Now “hmm” doesn’t stop the agent, but “wait, no” does.

## Let the AI decide

Put `interruption_type` in the step’s `llm_return_type`, and the AI can choose for each reply. Or let an earlier step save it as a variable and name that variable in [`interruption_type_key`](steps-ai-reply#interruption_type_key).

## Common mistakes

- **Using “Always finish” everywhere.** Callers feel ignored. Keep it for lines that must be heard.
- **The two duration rules the wrong way round.** `duration` lets people cut in at the start. `inverse_duration` protects the start.
