Some voices can laugh, whisper or sound sorry. The AI writes small cues into its reply, and the voice performs them instead of reading them.

@talk
Caller: I passed my exam!
Agent: [excited] That’s wonderful news! [laughs] Congratulations!
Note: The caller hears excitement and a laugh, not the words in brackets

## Set it up

It takes two things: a voice that understands cues, and an AI step that writes them.

1. On **Voice**, choose ElevenLabs with the model **eleven_v3**, or Soniox with **tts-rt-v2**.
2. In the workflow, use an [AI thinks](steps-ai-decision) step, followed by a [Say](steps-say) step.
3. In the AI thinks step, turn on **Add emotion** and pick the same voice under **Emotion style**.

```json
"think": {
  "type": "llm",
  "parameters": {
    "system_prompt": "You are a friendly study coach.",
    "emotion": true,
    "emotion_tts": "eleven_v3",
    "llm_return_type": { "speak": { "type": "str", "description": "What to say" } }
  },
  "next": "reply"
}
```

## Settings

@set emotion | Add emotion | `true` or `false` | `false` | The AI writes cues such as `[laughs]` where they fit.
It works in AI thinks steps. AI answers steps speak while they write, so they don’t add cues.
@set emotion_tts | Which voice performs it | `eleven_v3` or `soniox_rt_v2` | `eleven_v3` | It must match the voice you chose.

| Value | Voice to use it with |
|---|---|
| `eleven_v3` | ElevenLabs, model `eleven_v3` |
| `soniox_rt_v2` | Soniox, model `tts-rt-v2` |

## Keep the cues out of your text

Captions and webhooks would show “[laughs]”. Turn on [Hide voice cues](voice-cleanup#remove_tts_tags) to remove them there. The voice still performs them.

>! With any other voice, the cues are read out loud: the caller hears the word “laughs”. If that happens, turn `emotion` off or change the voice.

## The same mood for every sentence

If the agent should always sound calm, you don’t need this. Soniox has a setting called [Delivery](voice-speaking-soniox#audio-tag) that does it for the whole call.
