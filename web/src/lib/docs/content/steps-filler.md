A short line such as “One moment” tells the caller they were heard, while a slower step works on the answer.

## What it sounds like

@talk
Caller: Does my insurance cover a crown?
Agent: Let me check that.
Note: A search through your documents is running
Agent: Yes, it covers half the price of a crown.

## Set it up

Start it together with the slow step, not before it. Both names go in the Listen step’s `next`:

```json
"listen": {
  "type": "input",
  "parameters": { "input_variables": { "user_input": "str" } },
  "next": ["filler", "search"]
},
"filler": {
  "type": "random-speak-out",
  "parameters": {
    "phrases": ["One moment.", "Let me check that.", "Sure, just a second."],
    "variance": 0.6
  }
}
```

The filler has no `next`. Its job ends when the line is said.

## Settings

@set phrases | The lines | a list of sentences | `[]` | One is picked at random each time.
Write at least four. A caller who hears the same line three times notices it.
@set variance | How often it speaks | `0` to `1` | `1` | `1` is every time, `0.5` about every other time, `0` never.
People don’t say “one moment” before every sentence, so `0.5` to `0.7` sounds most natural.

## When not to use it

If your agent usually answers in about a second, a filler makes it slower to get to the point. Use it only beside a step that really takes time, such as a search.
