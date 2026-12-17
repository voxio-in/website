The visitor talks, and the agent opens pages, points at things and fills in forms on your site. You need a [widget on that site](quickstart) for this to work, so it is not for phone calls.

## What it looks like

@talk
Visitor: I want to book a cleaning for Monday.
Agent: Sure, I’ll open the booking page.
Note: The page opens, and the cursor moves to “Service”
Agent: I’ve chosen Cleaning and Monday. What is your name?

@path Listen > *Use the website* > Listen

## Set it up

1. Add a **Guide on website** step in place of AI answers.
2. In the instructions, say what your business does and what visitors usually want.
3. Put the widget on your site, and talk to it there.

```json
"guide": {
  "type": "llm_webnavigation",
  "parameters": {
    "system_prompt": "You help visitors of sunrisedental.in book a visit.",
    "input_variables": { "user_input": { "type": "str", "description": "What the visitor said" } },
    "history_key": "conversation_history"
  },
  "next": "listen"
}
```

You don’t need to list your buttons and pages. The agent sees the names of what is on the page. See [What it can see](web-actions-sees).

## Settings

@set action_style | How it works through several things | `step`, `batch`, `parallel` or empty | empty, so the agent chooses each time | A preference for how it fills in a form.

| Value | What the visitor sees | Good for |
|---|---|---|
| empty | Whatever fits best | Most sites |
| `step` | One thing at a time, with words in between | Showing someone how to do something |
| `batch` | Several things in a row, then it speaks | A short form |
| `parallel` | Several fields filled at once | A long form |
@set prompt_template | Ready-made prompt | a template name | `web_navigation` | Knows how to guide someone through a site. Keep it, and add others with a plus sign.
`"web_navigation+hinglish"` guides in Hinglish. See [Ready-made prompts](prompt-templates).
@set system_prompt | Instructions | text | empty | Your business, and what visitors come for.

It also takes the settings of [AI answers](steps-ai-reply#settings): the model, what it reads, the memory and interruptions.

## What it gives back

This step fills in three fields by itself: `speak` (what it says), `actions` (what it does on the page) and `then` (what it plans to do next). You don’t need to list them.

## What next

[Let it use your website](web-actions) covers everything on the page’s side: safety, the cursor, your own actions and what it can see.
