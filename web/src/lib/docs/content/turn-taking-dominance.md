Some agents repeat themselves or wander off the subject, and the caller can’t get a word in. This setting notices it and stops the agent so the caller can speak.

## What it looks for

| Sign | In code | Example |
|---|---|---|
| It repeats itself | `repeating` | “We open at ten. So, we are open from ten.” |
| It leaves the subject | `drifting` | Asked for a price, it talks about the history of the clinic |

It also checks that the caller is really trying to speak, so a good long answer isn’t cut.

## Turn it on

```js
runtime: {
  dominance: { enabled: true, triggers: ["repeating", "drifting"] },
}
```

Try this first without changing the numbers. They only matter if it stops the agent too often or not often enough.

## Settings

All of these go inside `dominance`.

@set dominance | When it talks too much | names with values | off | Holds the settings below.
@set dominance.enabled | Turn it on | `true` or `false` | `false` | Nothing else here matters until this is on.
@set triggers | What to look for | `repeating`, `drifting` or both | both | Which signs count.
@set min-user-speech-s | The caller has spoken this long | seconds | `8` | Don’t judge before there is enough talk to compare with.
@set min-sentences | After this many sentences | a number | `3` | Short replies are never cut.
@set min-words | Only sentences this long | a number of words | `3` | “Yes, sure.” isn’t counted.
@set cooldown-s | Pause between cuts | seconds | `20` | After it stops the agent once, it waits this long before doing it again.
@set repeat-threshold | How much repetition | `0` to `1` | `0.15` | How alike sentences must be to count as repeating.
@set repeat-window | Sentences to compare | a number | `2` | How many recent sentences it looks at for repetition.
@set drift-threshold | How far from the subject | `0` to `1` | `0.35` | How far the talk may move from what the caller asked.
@set drift-window | Sentences to check | a number | `2` | How many sentences in a row must be off the subject.
@set hysteresis | Room for doubt | `0` to `1` | `0.05` | Stops it from changing its mind when a value is right at the limit.

If long replies are your problem, start with the instructions: “Answer in one or two short sentences.” This setting is for the times that isn’t enough.
