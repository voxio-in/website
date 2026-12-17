Most listening models wait for silence. Flux listens to the sentence itself and can tell that “my number is nine eight…” isn’t finished, while “yes, please” is. The agent can answer sooner without cutting people off.

@talk
Caller: I’d like to come on… um… Thursday.
Note: A silence timer could stop at “on…”. Flux waits, because the sentence isn’t finished.
Agent: Thursday works. Morning or afternoon?

## Set it

Choose **Deepgram** and a Flux model. In code:

```js
stt: {
  service: "deepgram-streaming",
  model: "flux-general-en",
  "eot-threshold": 0.7,
}
```

Use it with [speech-native turn-taking](turn-taking-who), which lets the agent act on what Flux hears.

## Settings

@set model | Which model | `flux-general-en` or `flux-general-multi` | required | `en` is for English. `multi` is for several languages.
@set eot-threshold | Turn-end confidence | `0.5` to `1` | `0.7` | How sure it must be that the caller has finished.
Lower answers sooner and sometimes too soon. Higher waits. If people say “it keeps cutting me off”, try `0.8`.
@set eager-eot-threshold | Early reply confidence | `0.3` to `0.9` | off | Start preparing an answer when it is only fairly sure.
If the caller goes on talking, the prepared answer is thrown away. It can’t be higher than `eot-threshold`. This saves time, and uses the AI a bit more.
@set eot-timeout-ms | Turn timeout | milliseconds | `5000` | After this much silence the turn is over, however unfinished the sentence sounds.
@set language-hint | Language hint | a list of language codes | none | Which languages to expect. Only for `flux-general-multi`.
@set keyterm | Boost words | a list of words | none | Names and words it should expect.
@set numerals | Numbers as digits | `true` or `false` | `false` | Writes spoken numbers as digits.
@set profanity-filter | Filter profanity | `true` or `false` | `false` | Replaces swear words.
@set redact | Hide private details | a list | none | Removes card numbers and similar details from the text.

## Common mistakes

- **It answers in the middle of a phone number.** Raise `eot-threshold` to `0.85`.
- **There is a pause of several seconds now and then.** Someone stopped in the middle of a sentence. Lower `eot-timeout-ms` to `3000`.
