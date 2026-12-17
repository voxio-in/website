With `speech-native`, the agent reacts to sound. A cough, a door or someone else in the room can look like the caller speaking. The guard checks for real words before it lets a sound stop the agent.

## Do I need it?

Turn it on if the agent stops for no reason, or goes quiet after a noise. If you use `stt-native`, you don’t need it. It only works with [`speech-native`](turn-taking-who).

```js
runtime: {
  "process-type": "speech-native",
  "turn-guard": { enabled: true },
}
```

The other values are already sensible. Change one only for the reason written beside it.

## Settings

All of these go inside `turn-guard`.

@set turn-guard | The guard | names with values | off | Holds the settings below.
@set turn-guard.enabled | Turn it on | `true` or `false` | `false` | Nothing else here matters until this is on.

### What counts as an interruption

@set barge-in-words | Wait for words | `true` or `false` | `true` | A sound alone doesn’t stop the agent. Some words must be heard.
@set min-barge-in-chars | How many letters | a number | `2` | The shortest text that counts. Raise it if noise is written as short words.
@set drop-words | Never an interruption | a list of words | none | If this is all the caller says, it is ignored.
```js
"drop-words": ["hmm", "uh-huh", "haan"]
```
@set hold-words | Wait for more | a list of words | none | If the caller only says one of these, the agent waits to hear the rest.
Use it for “wait” or “one second”.

### What happens to a false alarm

@set drop-empty | Ignore turns without words | `true` or `false` | `true` | If nothing was said, no answer is made.
@set release-leftover | Continue after a false alarm | `true` or `false` | `true` | Speaks the rest of a reply that was held back for nothing.
@set keep-floor-speech | Keep what was said over the agent | `true` or `false` | `false` | Saves words the caller said while the agent kept talking, for the next turn.
@set drain-timeout-s | Wait for late words | seconds | `3` | How long to wait for the last words to be written before deciding.

### Unfinished sentences

@set open-endings | Words that mean “more is coming” | a list of words | none | If the caller stops after one of these, wait longer. For example `and`, `but`, `aur`.
@set open-ending-ms | How much longer | milliseconds | `0`, so it is off | The extra wait after such a word. `600` is a good start.
@set turn-guard.fillers | Sounds between words | a list of words | none | “Um” and “uh” in your language, so they aren’t taken for an answer.

### What the AI remembers

@set keep-history | Remember cut replies | `true` or `false` | `true` | Keeps an interrupted reply in the talk, so the AI knows what it had begun to say.
@set spoken-history | Only what was heard | `true` or `false` | `false` | Keeps just the part the caller heard, not the whole planned reply.
@set interrupted-by | How to write it down | a word | `user` | The name written beside an interrupted reply.
