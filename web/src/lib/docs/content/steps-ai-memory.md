An AI model does not remember anything by itself. On every turn, the agent gives it the conversation so far. These settings decide where that is kept and how long it may get.

## Let it remember

Name a variable in `history_key`, and declare it in the workflow as a list:

```json
"variables": { "conversation_history": { "type": "list", "default": [] } }
```

```json
"parameters": { "history_key": "conversation_history" }
```

Steps with the same name share one memory. Give a step its own name to keep it apart. For example, a step that only says “Got it” should not fill the memory of the one that does the real talking.

## Keep long calls quick

The longer the talk, the more the AI has to read before it answers. So older turns are turned into a short summary that keeps names, numbers and decisions. This is on unless you turn it off.

@talk
Note: After 12 turns, the AI reads this instead of all 12
Note: “Priya wants a check-up for her son on Saturday at 11. She asked about insurance and was told it covers half.”
Caller: Can we make it 12 instead?
Agent: Of course. Saturday at 12 for your son.

## Settings

@set history_key | Where the talk is kept | a variable’s name | empty, so nothing is remembered | The same name means a shared memory.
@set summariser | Shorten older turns | `true` or `false` | `true` | Turn it off if every exact word matters, such as in a legal interview.
@set summariser_config | How to shorten | names with values | the values below | Change when it happens and which AI does it.
```json
"summariser_config": { "max-turns": 6, "leave-last": 2 }
```
@set max-turns | After how many turns | a number | `2` | Inside `summariser_config`. Once there are more turns than this, the older ones are shortened.
@set max-len | Or after how many words | a number | `1000` | Inside `summariser_config`. Long turns reach this first.
@set leave-last | Turns kept word for word | a number | `1` | Inside `summariser_config`. The newest turns are never shortened.
Raise it to `3` if callers often say “the first one” or “as I said”.
@set summariser_config.model | Which AI shortens | `service` and `model` | Groq, `openai/gpt-oss-20b` | A small, fast model is enough.

## Common mistakes

- **It asks for the name twice.** The summary may have dropped it. Save the name in its own [variable](workflows-values) and give it to the step in `input_variables`.
- **Two agents’ steps confuse each other.** They share a `history_key`. Give each its own.
