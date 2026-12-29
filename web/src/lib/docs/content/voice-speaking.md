The speaking provider turns the agent’s words into a voice. People decide in the first sentence if they like it, so listen to a few before you choose.

## Which one should I choose?

| You want | Choose |
|---|---|
| Hindi or another Indian language | [Sarvam](voice-speaking-sarvam) |
| The most lifelike voice, or a copy of your own | [ElevenLabs](voice-speaking-elevenlabs) |
| Plain English, very quickly | [Deepgram Aura](voice-speaking-deepgram) |
| Many languages with one voice | [Google](voice-speaking-google) or [Soniox](voice-speaking-soniox) |
| A cloned brand voice | [Resemble](voice-speaking-resembleai) |

## Set it

1. Open the agent’s **Voice** tab and choose **Speaking**.
2. Pick a provider, then press play beside a voice to hear it.
3. Press **Save** and call your agent. A voice can sound different on a phone than in headphones.

```js
await voxio.flows.update("YOUR_FLOW_KEY", {
  tts: { service: "sarvam", model: "bulbul:v3", voice: "priya", language: "en-IN", pace: 1.05 },
});
```

## Settings every provider has

@set service | Who does the speaking | a provider’s name | required | `sarvam`, `elevenlabs`, `deepgram`, `google`, `soniox`, `resembleai`, `smallest` or `balacoon`.
@set first-audio-timeout | Wait for the first sound | seconds | `5` | How long to wait for the voice to begin before trying again.
@set first-audio-retries | How many times to try again | a number | `1` | Tries for a sentence that never started.
@set stall-timeout | If the voice stops halfway | seconds | `10` | How long a silence in the middle of a sentence may last before the agent gives up on that sentence.

You never set the sound format. VoxioAgents picks the right one for a phone or a browser.

## Make it sound natural

- **Speed.** Slightly faster than normal, around `1.05`, sounds more alive on a phone.
- **Write for the ear.** “Ten to two” is better than “10:00–14:00”. Put this in the AI’s instructions.
- **Match voice and language.** An American voice reading Hindi sounds like a tourist. Pick a voice made for the language.

## In this section

@pages
