One caller wants to book, another wants to cancel. A Branch sends each down the right path.

@path AI thinks > *Branch* > Booking

## An example

An [AI thinks](steps-ai-decision) step saved `intent`. The Branch reads it:

```json
"choose": {
  "type": "conditional",
  "parameters": {
    "input_variables": { "intent": "str" },
    "mappings": {
      "book": "ask_day",
      "cancel": ["cancel_visit", "tell_clinic"],
      "default": "listen"
    }
  }
}
```

If `intent` is “book”, the call goes to `ask_day`. If it is “cancel”, two steps start together. Anything else goes to `listen`.

In the dashboard, each path is a dot on the Branch. Drag from the dot to the step it should lead to.

## Settings

@set input_variables | What to decide on | one name and its type | required | The variable to look at. Only the first name counts.
@set mappings | The paths | values with a step each | `{}` | For each value, which step runs.
Capital letters and spaces around the value don’t matter. For a yes or no variable, use `"true"` and `"false"`:

```json
"input_variables": { "hangup": "bool" },
"mappings": { "true": "goodbye", "false": "listen" }
```

Add a path called `default` for everything else. If nothing matches and there is no `default`, the step’s `next` is used. If that is missing too, the path stops there.

## Common mistakes

- **No default path.** One day the value will be something you didn’t expect, and the agent goes silent. Always add one.
- **Branching on what the caller said.** `user_input` is a full sentence, so it never equals “yes”. Let an AI thinks step turn it into one word first.
