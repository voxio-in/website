During a call the agent keeps pieces of information under names, such as `user_input` or `customer_name`. They are called variables. One step writes a variable and a later step reads it.

## An example

The caller says their name. An [AI thinks](steps-ai-decision) step saves it as `customer_name`. Ten turns later, the goodbye step uses it.

@talk
Caller: It’s Priya, I’d like to come on Saturday.
Note: The agent saves customer_name = “Priya” and day = “Saturday”
Agent: Saturday works, Priya. Shall we say 11?

## Declare them

List every variable in the workflow with its type. Give it a starting value if it needs one:

```json
"variables": {
  "user_input": { "type": "str" },
  "conversation_history": { "type": "list", "default": [] },
  "customer_name": { "type": "str", "default": "" },
  "visits": { "type": "int", "default": 0 },
  "booked": { "type": "bool", "default": false }
}
```

| Type | What it holds | Example |
|---|---|---|
| `str` | Text | `"Priya"` |
| `int` | A whole number | `3` |
| `float` | A number with a decimal point | `4.5` |
| `bool` | Yes or no | `true` |
| `list` | Several values in order | `["Saturday", "Monday"]` |
| `dict` | Names with values | `{"day": "Saturday"}` |

## Which step writes and which reads

| Step | Writes | Reads |
|---|---|---|
| Listen | What the caller said | nothing |
| AI answers, AI thinks | Every field in its `llm_return_type`, and the talk so far | Its `input_variables` |
| Search your documents | The passages it found, as `rag_context` | What to search for |
| Say | nothing | The names in its `variables` |
| Branch | nothing | The first name in its `input_variables` |

## Names that do something by themselves

| Name | What happens when a step sends it |
|---|---|
| `speak` | The agent says it out loud |
| `hangup` | When it is `true`, the call ends after the sentence |
| `transfer` | The call moves to another agent. See [Pass the call on](phone-transfer) |
| `actions` | The web page moves. See [Let it use your website](web-actions) |
| `interruption_type` | Decides if this sentence can be interrupted |

Everything else you send is passed on to your [webhook](webhooks), so you can use your own names for a score, an order number or anything you need.

## Give a variable its value before the call

Send it with the call, and the agent knows it from the first word:

```js
createSession({
  flowKey: "YOUR_FLOW_KEY",
  customs: { variables: { customer_name: { default: "Priya" } } },
});
```

The variable must be declared in the workflow. See [Change the agent for one call](customs).

## How a variable changed during a call

A finished session keeps the history of each declared variable: its values, when each was set and in which turn. Read it in `variables` on the [session record](session-history). It keeps up to 40 variables and 50 changes of each, and shortens values over 2 KB. Anything left out is listed in `variables_skipped`.

## Common mistakes

- **The AI doesn’t know the caller’s name.** The step that speaks doesn’t read it. Add `customer_name` to that step’s `input_variables`.
- **A value is always empty.** The step that writes it runs after the step that reads it, or the two names are spelled differently.
- **“This variable does not exist.”** It is sent with the call but missing from `variables` in the workflow.
