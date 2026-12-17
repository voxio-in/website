It speaks while it is still thinking, so the caller hears the first words very quickly. This is the step most agents are built around.

## What it sounds like

Someone calls Sunrise Dental. Both replies come from one AI answers step:

@talk
Caller: Hi, are you open on Saturday?
Agent: Yes, from 10 to 2. Would you like to book a visit?
Caller: How much is a check-up?
Agent: 500 rupees, and it takes about half an hour.

@path Say hello > Listen > *AI answers* > Listen again

## Set it up

In the dashboard, add **AI answers (out loud)** and write in **Instructions** who it is and what it knows. In code:

```json
"answer": {
  "type": "llm-streaming",
  "parameters": {
    "prompt_template": "slot_filling",
    "system_prompt": "You are the receptionist at Sunrise Dental. Open Monday to Friday 9 to 6, Saturday 10 to 2. A check-up is 500 rupees. To book, you need a day and a name.",
    "input_variables": { "user_input": { "type": "str", "description": "What the caller said" } },
    "history_key": "conversation_history",
    "service": "groq",
    "model": "openai/gpt-oss-120b"
  },
  "next": "listen"
}
```

Start with a [ready-made prompt](prompt-templates). It already covers how to talk on a call, so your own instructions only need to say what is special about your business.

## What to write in the instructions

1. **Who it is:** “You are the receptionist at Sunrise Dental.”
2. **What is true:** times, prices, address, what you don’t offer.
3. **What to do:** “To book, ask for the day, then the name.”
4. **What to do when stuck:** “If you don’t know, say the clinic will call back.”

Leave out anything the caller should never hear. And don’t write “answer in a list”, because lists are hard to listen to.

## Let it end the call

Tell the step it may also fill in `hangup`:

```json
"llm_return_type": {
  "speak":  { "type": "str",  "description": "What to say to the caller" },
  "hangup": { "type": "bool", "description": "True once the caller has said goodbye" }
}
```

The agent finishes its sentence first, then hangs up.

## Settings

@set system_prompt | Instructions | text | empty | Who the agent is, what it knows and how it should behave.
@set prompt_template | Ready-made prompt | a template name | `base_llm` | Instructions we wrote that go before yours. [See them all](prompt-templates).
Join several with a plus sign, such as `"hinglish+sales"`.
@set input_variables | What it reads | names with a type and description | `{}` | Information given to the AI on each turn.
Nearly always `user_input`. Add others, such as `customer_name` or `rag_context`, when the AI should know them. The description tells the AI what each one is.
@set llm_return_type | What it fills in | names with a type and description | only `speak` | The fields the AI must give back.
Types are `str`, `bool`, `int`, `float` and `list`. `speak` is said out loud. Everything else is saved for later steps and sent to your webhook:

```json
"llm_return_type": {
  "speak":  { "type": "str", "description": "What to say" },
  "intent": { "type": "str", "description": "One of: book, cancel, question" }
}
```

Put `speak` first, so the agent can start talking before the other fields are ready.
@set output_variables | Other names to save | a list of names | `[]` | Extra names this step writes. `llm_return_type` is usually all you need.
@set service | Who runs the model | `groq`, `openrouter`, `sarvam` or `bedrock` | `groq` | The company that runs the AI. See [AI models](ai-models).
@set model | Which AI | a model name | the provider’s usual model | Set it together with `service`.
@set llm_options | Model settings | names with values | `{}` | Fine settings such as how long an answer may be. See [AI models](ai-models#settings).
@set history_key | Where it keeps the talk | a name | empty, so it remembers nothing | Name the variable that holds the conversation, usually `conversation_history`.
Without it, the agent forgets each turn as soon as it is over. See [Remember and shorten the talk](steps-ai-memory).
@set summariser | Shorten long talks | `true` or `false` | `true` | Keeps long calls quick. See [Remember and shorten the talk](steps-ai-memory).
@set summariser_config | How to shorten | names with values | sensible values | See [Remember and shorten the talk](steps-ai-memory).
@set stream_timeout | Drop a late answer | seconds | never dropped | Only matters when two AI steps start together.
One speaks first and the other waits. If the waiting one is still waiting after this long, it is dropped, so the caller never hears an answer that no longer fits.
@set interruption_type | If the caller talks over it | one of six ways | `full` | Stop and listen, or finish the sentence. See [Interruptions](turn-taking-interruptions).
@set interruption_metadata | Details of that rule | names with values | `{}` | The seconds or words some rules need.
@set interruption_type_key | Take the rule from a variable | a variable’s name | not used | Let an earlier step decide if this reply can be interrupted.
@set interruption_metadata_key | Take its details from a variable | a variable’s name | not used | The same, for the seconds or words.
@set emotion | Add emotion | `true` or `false` | `false` | Works in [AI thinks](steps-ai-decision), not here. See [Emotion in the voice](voice-emotion).
@set emotion_tts | Which voice performs it | `eleven_v3` or `soniox_rt_v2` | `eleven_v3` | See [Emotion in the voice](voice-emotion).

## Common mistakes

- **It invents prices or times.** They are missing from the instructions. Write the real ones, and say what to do when it doesn’t know.
- **It forgets what was said a moment ago.** `history_key` is empty.
- **Its answers are too long.** Add “Answer in one or two short sentences.”
- **It repeats the caller’s words back.** Add the `zero_echoing` [ready-made prompt](prompt-templates).
