One agent can give a phone call to another agent, or to a person, in the middle of a talk. The receptionist passes a billing question to the billing agent, together with what it already knows.

@talk
Caller: I was charged twice last month.
Agent: I’ll pass you to our billing colleague.
Note: The billing agent takes over, and already knows about the double charge
Agent: Hello, I see this is about two charges last month. Which card was it?

## Set it up

1. Give the first agent a list of who it can pass to, with a short label for each.
2. Let its AI step return `transfer` with one of those labels.
3. In the second agent, read `transferred_info`.

```js
// 1. Who it can pass to
await voxio.flows.update("RECEPTION_KEY", {
  runtime: {
    handoffs: {
      billing: { do: "flow", flow: { flow_uuid: "BILLING_AGENT_ID" } },
      reception: { do: "transfer", transfer: { number: "+919876543210" } },
    },
  },
});
```

```json 2. The AI step of the first agent
"llm_return_type": {
  "speak":         { "type": "str", "description": "What to say" },
  "transfer":      { "type": "str", "description": "billing, reception, or empty if you can help yourself" },
  "transfer_info": { "type": "str", "description": "What the next agent needs to know" }
}
```

```json 3. The second agent
"variables": { "transferred_info": { "type": "str", "default": "" } }
```

Give `transferred_info` to its first AI step in `input_variables`, so it doesn’t ask everything again.

## Settings

@set handoffs | Who it can pass to | labels, each with an action | nobody | Goes in `runtime`. The labels are the words the AI uses.
Each action is written like one in [Menus and routing](phone-routing#the-four-things-it-can-do): another agent, a person’s phone, a menu or a message. A `fallback` works here too, for when the person doesn’t answer.
@set handoff_keys | Let callers press a key | keys, each with a label | none | Goes in `runtime`. Pressing the key passes the call at any moment.
```js
runtime: { handoff_keys: { "0": "reception" } }
```
Keys are `0` to `9`, `*` and `#`.
@set transfer | Pass the call now | a label, or `true` | no transfer | Returned by a step. `true` takes the first one in the list. The agent finishes its sentence before the call moves.
@set transfer_info | What to tell the next one | text | empty | Arrives there as `transferred_info`.

## Pass it to a person

Use a `transfer` action, like `reception` in the example. Their phone shows your number, not the caller’s. All of this is for phone calls. In a call on your website, a person can step in themselves. See [Join a live call](takeover).
