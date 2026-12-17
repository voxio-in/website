People notice a silence of about a second. Most of that time is spent waiting: for the caller to finish, for the AI to think, and for the voice to begin. Each setting here shortens one of them.

## What to do first

1. Turn on `warmup-agent` and `first-chunk-fast`. They cost nothing.
2. Use a fast [AI model](ai-models) with `thinking` off.
3. Choose a quick voice model, such as Deepgram Aura or ElevenLabs Flash.
4. Change [who speaks when](turn-taking-who) to `speech-native`.
5. If it is still slow, turn on `pre-fire`.

## Settings

@set warmup-agent | Warm up before the call | `true` or `false` | `false` | Gets the AI ready before the first question, so the first reply is as quick as the rest.
@set first-chunk-fast | Speak the first words immediately | `true` or `false` | `false` | Starts speaking as soon as the first few words are written, instead of waiting for a sentence.
@set pre-fire | Reply early | `true` or `false` | `false` | Starts preparing an answer before the silence is over.
If the caller goes on talking, the answer is thrown away and they never hear it. Needs `speech-native`. The AI does some work twice, so it costs a little more.
@set pre-fire-config | Early-reply window | `min`, `max` and `current` in milliseconds | `50`, `5000` and `100` | How early it may start.
It learns during the call. It begins at `current`, and moves between `min` and `max` as it learns how the caller speaks. `min` can’t be under `5`, and `max` can’t be over `5000`.

```js
runtime: {
  "process-type": "speech-native",
  "warmup-agent": true,
  "first-chunk-fast": true,
  "pre-fire": true,
  "pre-fire-config": { min: 50, max: 2000, current: 100 },
}
```

## Work that takes longer anyway

A search or a hard question can’t always be quick. Then say something at once with a [filler](steps-filler), or do the work [in the background](workflows-background).
