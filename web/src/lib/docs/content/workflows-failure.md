AI models sometimes fail or take too long. The agent handles it so the caller doesn’t sit in silence.

## What happens

1. The step asks its model. If there is no answer within 20 seconds, or no first word within 10 seconds when it speaks as it thinks, it counts as a failure.
2. The same question goes to another provider, with that provider’s usual model.
3. If that fails too, the agent says one line you can choose.

If the agent has already started the sentence, it does not change to another model in the middle of it.

@talk
Caller: What does a filling cost?
Note: Both AI providers fail
Agent: Sorry, I’m having a little trouble right now. Could you say that again in a moment?

## Settings

@set fallback_speech | What to say if the AI fails | text | “Sorry, I’m having a little trouble right now. Could you say that again in a moment?” | Goes at the top of the workflow.
Write it in the language your callers speak, and give them something to do:

```json
{
  "fallback_speech": "Sorry, our system is slow today. You can also reach the clinic on 98765 43210.",
  "start_node": "greeting",
  "nodes": { "…": "your steps" }
}
```

## The voice can fail too

The voice has its own limits for how long to wait, and tries again by itself. See [Speaking](voice-speaking#first-audio-timeout).
