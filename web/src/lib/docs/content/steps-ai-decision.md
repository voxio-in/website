The caller doesn’t hear this step. Use it when the agent has to work something out before it speaks or before it chooses what to do.

## What it is good for

| Job | What it fills in |
|---|---|
| What does the caller want? | `intent`: book, cancel or question |
| Collect details | `customer_name`, `day`, `time` |
| Is the caller upset? | `mood`: calm or angry |
| Is the talk over? | `hangup`: yes or no |

@path Listen > *AI thinks* > Say > Branch

## An example

@talk
Caller: I need to move my Saturday visit to Monday.
Note: AI thinks fills in: intent = “reschedule”, day = “Monday”, speak = “Sure, Monday. What time suits you?”
Agent: Sure, Monday. What time suits you?

```json
"think": {
  "type": "llm",
  "parameters": {
    "system_prompt": "You are the receptionist at Sunrise Dental. Work out what the caller wants and answer them.",
    "input_variables": { "user_input": { "type": "str", "description": "What the caller said" } },
    "llm_return_type": {
      "speak":  { "type": "str",  "description": "What to say to the caller" },
      "intent": { "type": "str",  "description": "One of: book, reschedule, cancel, question" },
      "day":    { "type": "str",  "description": "The day they want, or empty" },
      "hangup": { "type": "bool", "description": "True once the caller has said goodbye" }
    },
    "history_key": "conversation_history"
  },
  "next": "reply"
},
"reply": { "type": "out", "parameters": { "variables": ["speak", "hangup"] }, "next": "choose" }
```

In the dashboard, turn on what it should decide in the step’s settings. Use **Everything it decides** to add your own fields.

## Describe each field well

The AI reads the descriptions. A vague one gives vague answers.

| Instead of | Write |
|---|---|
| “intent” | “One of: book, reschedule, cancel, question” |
| “date” | “The day they asked for, such as Monday. Empty if they didn’t say” |
| “done” | “True only after the caller has said goodbye” |

## Settings

@set system_prompt | Instructions | text | empty | What to work out, and from what.
@set prompt_template | Ready-made prompt | a template name | `base_llm` | [Instructions we wrote](prompt-templates) that go before yours.
@set input_variables | What it reads | names with a type and description | `{}` | Usually `user_input`, plus anything earlier steps found.
@set llm_return_type | What it fills in | names with a type and description | plain text, saved as `llm_response` | The answers you want back.
Types are `str`, `bool`, `int`, `float` and `list`. Each one is saved under its name, for later steps to use. If you leave the setting out, the whole answer is saved as `llm_response`.
@set output_variables | Other names to save | a list of names | `[]` | Rarely needed, because `llm_return_type` already saves its fields.
@set service | Who runs the model | `groq`, `openrouter`, `sarvam` or `bedrock` | `groq` | See [AI models](ai-models).
@set model | Which AI | a model name | the provider’s usual model | A small model is often enough for a yes or no.
@set llm_options | Model settings | names with values | `{}` | See [AI models](ai-models#settings).
@set history_key | Where it keeps the talk | a variable’s name | empty | See [Remember and shorten the talk](steps-ai-memory).
@set emotion | Add emotion to the reply | `true` or `false` | `false` | See [Emotion in the voice](voice-emotion).

It also takes `summariser`, `summariser_config` and the interruption settings, which work as they do in [AI answers](steps-ai-reply#settings).

## Common mistakes

- **There is a pause before the agent speaks.** The whole answer must be ready first. If you don’t need the extra fields, use [AI answers](steps-ai-reply).
- **The caller hears nothing.** There is no Say step after it, or `speak` is missing from the Say step’s `variables`.
- **A Branch never matches.** The AI used its own word, such as “booking” instead of “book”. List the allowed words in the description.
