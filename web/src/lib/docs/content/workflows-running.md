## A call, step by step

@path Say hello > Listen > *AI answers* > Listen

1. The call starts at the step named in `start_node`. The agent says hello.
2. `next` points to a Listen step. The agent stops and waits for the caller.
3. The caller speaks. When they have finished, what they said is saved as `user_input` and the next step starts.
4. The AI step answers, then points back to Listen. This round is one **turn**. It repeats until the call ends.

## Choosing between paths

A [Branch](steps-branch) step looks at something the agent knows and picks one of several next steps. Every other step always goes to its `next`.

## Starting two steps together

Give `next` a list and all of them start at once:

```json
"listen": {
  "type": "input",
  "parameters": { "input_variables": { "user_input": "str" } },
  "next": ["filler", "answer"]
}
```

Here a [filler](steps-filler) says “One moment” while the AI works on the real answer.

When two AI steps speak at the same time, the one that starts first is heard first. The other waits its turn. If you don’t want to hear a late answer, give that step a `stream_timeout`. See [AI answers](steps-ai-reply#stream_timeout).

## What happens when the caller speaks again

The caller may talk while steps are still running. The agent then stops the reply in progress and starts a new turn with what the caller just said. Whether the caller can cut a sentence short is up to you. See [Interruptions](turn-taking-interruptions).

## How a call ends

| How | What happens |
|---|---|
| The caller hangs up or closes the page | The call ends at once |
| A step sends `hangup: true` | The agent finishes its sentence, then hangs up |
| A step has `end: true` | The workflow is finished. With [background work](workflows-background), the agent waits for it first |

```json A goodbye that hangs up
"goodbye": {
  "type": "out",
  "parameters": { "out_dict": { "speak": "Thank you for calling. Goodbye!", "hangup": true } }
}
```

## If a step fails

An AI step that fails is tried again with another provider. If that fails too, the caller hears a [short apology](workflows-failure). Any other step that fails is skipped, and the call goes on.
