A webhook sends you a message when something happens on a call. Use it to save a booking in your own system, or to write to a customer after the call.

## Set it up

1. Make an address on your server that accepts `POST` requests, such as `https://example.com/voxio`.
2. Put it on the agent’s **Webhook** tab, or set it from code:

```js
await voxio.flows.update("YOUR_FLOW_KEY", { webhookUrl: "https://example.com/voxio" });
```

3. Receive the messages:

```js server.js
app.post("/voxio", express.json({ limit: "5mb" }), (req, res) => {
  res.sendStatus(200);                       // answer first, then work

  const { status, responses = [] } = req.body;

  if (status === "completed") saveCall(req.body["session-data"]);

  for (const r of responses) {
    if (r.out?.outcome === "booked") addBooking(r.session_id, r.out);
  }
});
```

@set webhookUrl | Where to send messages | an address | no messages | It must be reachable from the internet.

## When you get a message

| `status` | When | What is in it |
|---|---|---|
| `start` | The call began | The greeting, and the session |
| `running` | After each turn | What the steps sent in this turn |
| `late` | A [background step](workflows-background) finished | Its result |
| `completed` | The call is over | The whole session |
| `interrupted` | The call broke off | The whole session, and `resumable`: it may still [go on](sessions-resume) |

A call can be `interrupted`, go on, and be `completed` later. Save under the session’s id, and let the last message win.

## What a message looks like

```json After a turn
{
  "status": "running",
  "responses": [
    {
      "session_id": "8b1f…",
      "waiting_for_input": false,
      "out": { "speak": "You are booked for Saturday.", "outcome": "booked" }
    }
  ]
}
```

```json At the end
{
  "status": "completed",
  "resumable": false,
  "session-data": {
    "state": {
      "session_id": "8b1f…",
      "customer_name": "Priya",
      "conversation_history": [
        { "role": "user", "content": "Are you open on Saturday?" },
        { "role": "assistant", "content": "Yes, from 10 to 2." }
      ]
    },
    "variables": { "customer_name": { "value": "Priya", "history": [] } }
  }
}
```

## Send your own data

Anything a step sends arrives here, not only `speak`. Add a field to the AI step’s [`llm_return_type`](steps-ai-reply#llm_return_type), such as `outcome`, and read it from `out`.

## Good to know

- **Answer within 5 seconds.** After that we stop waiting.
- **There is no second try.** If your server is down, the message is gone. Every call is also in [Past calls](session-history), so fetch what you missed from there.
- **Messages aren’t signed.** Put a long secret in the address, like `https://example.com/voxio?key=…`, and check it.

## Test it on your own computer

Your computer can’t be reached from outside. A tunnel program such as ngrok gives it a public address for a while. Put that address on the **Webhook** tab, talk to the agent, and watch the messages arrive.
