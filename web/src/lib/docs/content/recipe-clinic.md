A receptionist that answers questions, books visits, and sends each booking to your server.

## What it sounds like

@talk
Agent: Good morning, Sunrise Dental! How can I help?
Caller: I’d like a check-up, maybe on Saturday.
Agent: Saturday we’re open from 10 to 2. What time suits you?
Caller: Eleven.
Agent: Eleven it is. What name should I put it under?
Caller: Priya Sharma.
Agent: You’re booked for Saturday at 11, Priya. Anything else?
Caller: No, that’s all.
Agent: See you on Saturday. Goodbye!

@path Say hello > Listen > *AI answers* > Listen again

## The workflow

```json clinic.json
{
  "engine": 2,
  "start_node": "greeting",
  "fallback_speech": "Sorry, I didn't get that. Could you say it again?",
  "variables": {
    "user_input": { "type": "str" },
    "conversation_history": { "type": "list", "default": [] },
    "speak": { "type": "str" },
    "hangup": { "type": "bool", "default": false },
    "customer_name": { "type": "str", "default": "" },
    "visit_time": { "type": "str", "default": "" },
    "outcome": { "type": "str", "default": "" }
  },
  "nodes": {
    "greeting": {
      "type": "out",
      "parameters": { "out_dict": { "speak": "Good morning, Sunrise Dental! How can I help?" } },
      "next": "listen"
    },
    "listen": {
      "type": "input",
      "parameters": { "input_variables": { "user_input": "str" } },
      "next": "answer"
    },
    "answer": {
      "type": "llm-streaming",
      "parameters": {
        "prompt_template": "slot_filling",
        "system_prompt": "You are the receptionist at Sunrise Dental. Open Monday to Friday 9 to 6, Saturday 10 to 2, closed on Sunday. A check-up is 500 rupees and takes half an hour. To book you need a day, a time and a name. Answer in one or two short sentences. If someone is in strong pain, tell them to come straight away. If you don't know something, say the clinic will call back.",
        "input_variables": { "user_input": { "type": "str", "description": "What the caller said" } },
        "history_key": "conversation_history",
        "service": "groq",
        "model": "openai/gpt-oss-120b",
        "llm_return_type": {
          "speak": { "type": "str", "description": "What to say to the caller" },
          "customer_name": { "type": "str", "description": "The caller's name, or empty" },
          "visit_time": { "type": "str", "description": "Day and time of the visit, or empty" },
          "outcome": { "type": "str", "description": "booked once day, time and name are all agreed, else empty" },
          "hangup": { "type": "bool", "description": "True once the caller has said goodbye" }
        }
      },
      "next": "listen"
    }
  }
}
```

## Receive the bookings

```js server.js
app.post("/voxio", express.json({ limit: "5mb" }), (req, res) => {
  res.sendStatus(200);
  if (req.body.status !== "completed") return;

  const { session_id, outcome, customer_name, visit_time } = req.body["session-data"].state;
  if (outcome === "booked") bookings.add({ id: session_id, customer_name, visit_time });
});
```

Put the address on the agent’s **Webhook** tab. See [Webhooks](webhooks).

## Make it better

- **People in India:** change the template to `hinglish+slot_filling`. See [Ready-made prompts](prompt-templates).
- **Remind people the day before:** [call them](phone-calls) with the name and time in `customs`.
- **Questions about treatments:** upload your leaflets and [search them](steps-search).
