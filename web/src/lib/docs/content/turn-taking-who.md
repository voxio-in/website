People pause in the middle of sentences. The agent has to know if a pause means “I’m done” or “I’m thinking”. There are two ways to decide.

## The two ways

| | Waits for your words | Listens to how you speak |
|---|---|---|
| In code | `stt-native` | `speech-native` |
| It answers when | The listening provider says the sentence is finished | The sound of the voice says so |
| Speed | Steady | Faster |
| Best for | Phone numbers, addresses, slow speakers | Quick, natural talk |

@talk
Caller: My number is nine eight seven six…
Note: “Waits for your words” stays quiet here. “Listens to how you speak” may answer too soon.
Caller: …five four three two one zero.

## Settings

@set process-type | How it knows you’ve finished | `stt-native` or `speech-native` | `stt-native` | Start with `stt-native`. Change it if the agent feels slow.
```js
runtime: { "process-type": "speech-native" }
```
With `speech-native` you also get [early replies](turn-taking-faster#pre-fire) and [the turn guard](turn-taking-guard).
@set vad-threshold | Ignore background noise | `0` to `1` | `0.5` | How sure it must be that a sound is a voice. Web calls only.
Raise it to `0.7` for a noisy room. Too high, and it misses people who speak softly.
@set streaming-grace-ms | Hold the floor after replying | milliseconds | `250` | A short moment after the agent’s last word in which an “uh” isn’t treated as an interruption.
Works with `speech-native`.

## If it cuts people off

1. Use `stt-native`.
2. Raise the silence your provider waits for: `endpointing` for [Deepgram Nova](voice-listening-deepgram#endpointing), `eot-threshold` for [Flux](voice-listening-deepgram-flux#eot-threshold), `max-endpoint-delay-ms` for [Soniox](voice-listening-soniox#max-endpoint-delay-ms).
3. Turn off [early replies](turn-taking-faster#pre-fire).

In a loud place, or when people need time to think, [hold to talk](push-to-talk) removes the guessing.
