Some jobs take longer than a person wants to wait: searching a long document, scoring an answer, writing a summary. Run them in the background, and the agent keeps talking.

## What it sounds like

@talk
Caller: Can you check if my insurance covers a root canal?
Agent: I’m checking that now. Meanwhile, is this for you or for someone else?
Note: The search is still running
Caller: For my son.
Agent: Thanks. And it is covered, up to 8,000 rupees.

## Set it up

1. Put `"engine": 2` at the top of the workflow.
2. Let one step start two paths: the slow one, and one that goes back to listening.

```json
{
  "engine": 2,
  "start_node": "listen",
  "nodes": {
    "listen": {
      "type": "input",
      "parameters": { "input_variables": { "user_input": "str" } },
      "next": ["answer", "score"]
    },
    "answer": { "type": "llm-streaming", "parameters": { "system_prompt": "…" }, "next": "listen" },
    "score":  { "type": "llm", "parameters": { "system_prompt": "Score this answer from 1 to 10.", "llm_return_type": { "score": "int" } } }
  }
}
```

While `score` works, the call goes back to `listen` and continues. When `score` finishes, its result is saved, sent to your webhook straight away, and read by the next reply.

## Settings

@set engine | Let steps work in the background | `2` | the older engine, which waits for every step | Goes at the top of the workflow.
@set on_new_input | If the caller speaks again | `continue` or `cancel` | `continue` | What a background step does when a new turn starts.
Goes on the step, beside `type`.

| Value | What it does | Use it for |
|---|---|---|
| `continue` | Keeps working | Scores, summaries, saving data |
| `cancel` | Stops | A search whose question has changed |
@set background_timeout | When the call ends first | seconds | `120` | How long unfinished background steps may still run after the call.
Steps that don’t finish in time are listed in `background_failures` on the session record.

## How to tell a late result

Results that arrive after their turn carry `late: true`, in the [webhook](webhooks) and in the [live events](http-text). Your server can then match a score to the answer it belongs to.

> Only run steps in the background that don’t speak. If a late step says something, it can come as a surprise in the middle of another topic.
