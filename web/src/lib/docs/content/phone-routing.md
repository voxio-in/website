Decide what happens when someone calls: an agent answers, a menu plays, a person’s phone rings, or a message is read out.

@talk
Agent: For appointments, press 1. For reception, press 2.
Note: The caller presses 1
Agent: Good morning, Sunrise Dental! When would you like to come?

## Set it up

Routing is set with one request from your server. Our SDK doesn’t have a method for it yet, so this uses plain HTTP:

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
          "prompt": "For appointments, press 1. For reception, press 2.",
          "keys": {
            "1": { "do": "flow", "flow": { "flow_uuid": "APPOINTMENTS_AGENT_ID" } },
            "2": { "do": "transfer", "transfer": { "number": "+919876543210" } }
          }
        }
      }
    }
  }'
```

Send `"routing": null` to go back to the attached agent answering every call.

## The four things it can do

| `do` | What happens |
|---|---|
| `flow` | An agent answers |
| `menu` | A message plays and the caller presses a key |
| `transfer` | A person’s phone rings |
| `say` | A message is read out, then the call ends |

Each one has its own settings under its own name, as in the example. They can be put inside each other, up to six deep, so a menu can lead to another menu.

## Settings

@set inbound | When someone calls you | one action | the attached agent answers | What to do first.
@set outbound | When you call someone | a `flow` action | the agent you name in the call | Which agent speaks on calls from this number.
@set flow_uuid | Which agent | an agent’s id | required for `flow` | The agent must be on the same account as the number.
@set menu.prompt | What to say | text | needed, or `audio_url` | Keep it to three or four choices. People forget the rest.
@set audio_url | Play a recording instead | an address of a sound file | none | Used in place of `prompt`.
@set keys | What each key does | a key with an action | required for `menu` | Keys `1` to `9`, `*` and `#`.
`{ "do": "menu" }` alone goes back to the last menu. Use it for “press star to hear this again”.
@set wait_seconds | How long to wait for a key | seconds | `8` | Counted after the message ends.
@set max_loops | How often to repeat | `1` to `5` | `2` | If nobody presses a key, the menu plays again this many times.
@set menu.voice | Who reads it | a voice’s name | `Polly.Aditi` | The phone company’s voice, not your agent’s.
@set menu.language | Language of that voice | a language code | `hi-IN` | Change it together with `voice`.
@set transfer.number | Whose phone to ring | an Indian mobile number | required for `transfer` | Such as `+919876543210`. Numbers in other countries don’t work yet.
@set ring_seconds | How long to ring | seconds | `25` | After this it counts as no answer.
@set say.text | What to say | text | required for `say` | “We are closed. Please call again after nine.”
@set fallback | If it doesn’t work out | an action, or one for each reason | the call ends, or the menu repeats | What to do next.
```json
{
  "do": "transfer",
  "transfer": { "number": "+919876543210" },
  "fallback": {
    "busy": { "do": "say", "say": { "text": "Reception is on another call." } },
    "*": { "do": "flow", "flow": { "flow_uuid": "AGENT_ID" } }
  }
}
```

| Reason | When |
|---|---|
| `no_key`, `wrong_key` | Nothing, or a key that isn’t in the menu |
| `max_loops` | The menu was repeated as often as allowed |
| `no_answer`, `busy`, `failed` | The person couldn’t be reached |
| `flow_missing` | The agent was deleted |
| `*` | Anything else |

## Common mistakes

- **Nobody answers a transfer and the call ends.** Add a `fallback` that sends the caller to an agent.
- **“Unknown keys.”** A setting is in the wrong place. Settings of a menu go inside `"menu"`, not beside it.
