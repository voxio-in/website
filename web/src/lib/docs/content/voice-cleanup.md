Small settings that make the voice clearer and the written text tidier. Change them when something bothers you. The usual values are fine for most agents.

## Noise from the caller’s side

@set voice-isolation | Background noise suppression | `0` to `1` | `0` | Takes traffic, fans and other voices out of what the agent hears.
Try `0.5` for a busy street. Very high values can also damage the caller’s own voice, so test it with a real call.

## How the agent sounds

@set grain-voice | Natural texture | `true` or `false` | see below | Adds a faint grain to the sound, so the voice seems less artificial.
The dashboard shows it as on. From code, set it yourself if you want to be sure.
@set grain-level | Texture strength | a small number | `0.05` | How strong the grain is. Above `0.1` people start to hear it as noise.
@set roman-english | Say English words in English | `true` or `false` | `false` | For agents that mix Hindi and English.
The AI sometimes writes English words in Hindi letters, such as फीस for “fees”. Voices then say them with a strange accent. With this on, they are spoken as English words.

## Text on the page and in webhooks

@set remove_tts_tags | Hide voice cues in text | `true` or `false` | `false` | Takes cues such as `[laughs]` out of captions and webhooks. The voice still performs them.
@set remove_stt_tags | Hide speaker labels in text | `true` or `false` | `false` | Takes labels such as `<speaker_1>` out of what the caller said.

```js
runtime: { "voice-isolation": 0.4, "remove_tts_tags": true }
```

## Advanced

@set xml | Your own Plivo instructions | XML text | written for you | The instructions Plivo, the phone company behind the numbers, follows to connect a call.
VoxioAgents writes this for you. Only send your own if our team asked you to.
