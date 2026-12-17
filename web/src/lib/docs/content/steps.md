Each step does one thing. You join them with arrows, and the agent follows the arrows on every call. You only need three to start: **Say**, **Listen** and **AI answers**.

@path Say > Listen > *AI answers* > Listen

## Every kind of step

| Step | In code | What it does |
|---|---|---|
| [Say](steps-say) | `out` | Speaks words you wrote |
| [Listen](steps-listen) | `input` | Waits for the caller |
| [AI answers](steps-ai-reply) | `llm-streaming` | Thinks of a reply and says it |
| [AI thinks](steps-ai-decision) | `llm` | Works something out silently |
| [Branch](steps-branch) | `conditional` | Chooses a path |
| [Say something while thinking](steps-filler) | `random-speak-out` | Fills a pause with a short line |
| [Search your documents](steps-search) | `rag` | Finds answers in your PDFs |
| [Use the website](steps-guide-on-website) | `llm_webnavigation` | Talks and works the visitor’s page |

## Which AI step should I use?

| | AI answers | AI thinks |
|---|---|---|
| Does the caller hear it? | Yes, while it is still thinking | No |
| How soon? | Fastest | Only after the whole answer is ready |
| Use it for | Normal talking | Decisions, and filling in details |

If you are not sure, use **AI answers**. Most agents need nothing else.

## What every step has

```json
"answer": {
  "type": "llm-streaming",
  "parameters": { "system_prompt": "You are the receptionist…" },
  "next": "listen"
}
```

`answer` is the name you gave it. `type` is the kind of step. `parameters` are its settings. `next` is what runs after it.

If you write a setting that a step doesn’t know, saving is refused and the message names it. So a spelling mistake never reaches a caller.

## In this section

@pages
