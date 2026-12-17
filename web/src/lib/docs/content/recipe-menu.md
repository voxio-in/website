One phone number for the whole business. A short menu sends callers to the right agent, and nobody ends up with no answer.

## What it sounds like

@talk
Agent: Welcome to Sunrise Dental. For appointments, press 1. For bills, press 2. To speak to reception, press 3.
Note: The caller presses 3, and reception doesn’t answer
Agent: Reception is busy right now. I can take a message or book a visit. What would you like?

## What you need

1. Two agents: one for appointments, one for bills. The [clinic receptionist](recipe-clinic) is a good start.
2. A [phone number](phone-numbers) connected to the first.
3. The ids of both agents.

## The routing

```bash
curl -X PUT https://gpu.data.voxio.in/number/routing \
  -H "user_api_key: $VOXIO_SECRET_KEY" \
  -H "content-type: application/json" \
  -d '{
    "phone_number": "+911234567890",
    "routing": {
      "inbound": {
        "do": "menu",
        "menu": {
          "prompt": "Welcome to Sunrise Dental. For appointments, press 1. For bills, press 2. To speak to reception, press 3.",
          "voice": "Polly.Aditi",
          "language": "en-IN",
          "wait_seconds": 6,
          "keys": {
            "1": { "do": "flow", "flow": { "flow_uuid": "APPOINTMENTS_ID" } },
            "2": { "do": "flow", "flow": { "flow_uuid": "BILLS_ID" } },
            "3": {
              "do": "transfer",
              "transfer": { "number": "+919876543210", "ring_seconds": 20 },
              "fallback": { "do": "flow", "flow": { "flow_uuid": "APPOINTMENTS_ID" } }
            }
          }
        },
        "fallback": { "max_loops": { "do": "flow", "flow": { "flow_uuid": "APPOINTMENTS_ID" } } }
      }
    }
  }'
```

Two parts make sure that nobody is left alone. If reception doesn’t answer, the agent takes the call. If the caller presses nothing, the agent takes the call as well.

Each setting is explained in [Menus and routing](phone-routing).

## Do you need a menu at all?

Often an agent can simply ask “How can I help?” and [pass the call on](phone-transfer) itself. A menu is better when people call for very different things, or when some callers must reach a person straight away.
