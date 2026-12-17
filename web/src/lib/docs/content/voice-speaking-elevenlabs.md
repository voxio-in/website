ElevenLabs has the widest choice of lifelike voices, and can copy a voice from a recording.

## Set it

```js
tts: {
  service: "elevenlabs",
  model: "eleven_flash_v2_5",
  voice: "YOUR_VOICE_ID",
  stability: 0.5,
}
```

## Which model?

| Model | Use it for |
|---|---|
| `eleven_flash_v2_5` | Live calls. It starts speaking soonest |
| `eleven_v3` | Feeling: it can laugh, sigh and whisper. Slower to start. See [Emotion in the voice](voice-emotion) |

## Settings

@set voice | Voice | a voice’s id | required | The id is a short code, shown beside each voice.
For a copy of your own voice, make it in ElevenLabs and paste its id here.
@set model | Which model | a model’s name | `eleven_flash_v2_5` | Speed or feeling, as shown above.
@choices tts elevenlabs model
@set language | Language | a language code | found from the text | Set it when the agent reads a short word in the wrong accent.
@set stability | Stability | `0` to `1` | the voice’s own value | Low has more feeling and varies more. High is the same every time.
Start at `0.5`. Below `0.3` a voice may change its mood from one sentence to the next.
@set similarity-boost | Similarity | `0` to `1` | the voice’s own value | How closely it follows the original recording.
Very high values also copy noise that was in the recording.
@set style | Style | `0` to `1` | the voice’s own value | Exaggerates the way the voice speaks. Keep it at `0` for calls, because it makes the voice slower to start.
@set use-speaker-boost | Speaker boost | `true` or `false` | the voice’s own value | Makes it a bit more like the original, and a bit slower.
@set speed | Speed | a number near `1` | `1` | `1` is normal. Stay between `0.9` and `1.1`.
@set apply-text-normalization | Read numbers as words | `auto`, `on` or `off` | `auto` | Says “₹500” as “five hundred rupees”.

## Common mistakes

- **The agent says “laughs” out loud.** Emotion is on, but the model isn’t `eleven_v3`.
