You call someone, they miss it, and ring back an hour later. Without help, the agent would ask “How can I help?”, and they would say “You called me”. This lets it remember.

@talk
Note: Priya missed the call at 10, and rings back at 11
Agent: Hello Priya, thanks for calling back. It’s about your visit on Saturday at 11.

## Set it up

Add `callback` when you place the call. The SDK doesn’t have this yet, so use plain HTTP:

```bash
curl -X POST https://gpu.call.voxio.in/plivo/outbound \
  -H "flow_api_key: $VOXIO_FLOW_KEY" \
  -H "content-type: application/json" \
  -d '{
    "from-number": "+911234567890",
    "to-number": "+919876543210",
    "callback": {
      "context": { "reason": "Visit on Saturday at 11" },
      "ttl": "24h"
    }
  }'
```

In the workflow, declare `callback` and give it to the AI step:

```json
"variables": { "callback": { "type": "dict", "default": {} } }
```

The agent then finds your `context` in it, and two more values: `outcome` (how the first call ended) and `called_at` (when it was).

## Settings

These go in `callback`.

@set context | What to remember | names with values | empty | Whatever the agent needs to carry on.
@set ttl | For how long | seconds, or `30m`, `12h`, `3d` | `3d` | After this, a call from that person is a normal one. At most 30 days.
@set callback.flow_api_key | Another agent | a flow key | the one that called | Use it if a different agent should take these calls.
@set callback.customs | Other changes | names with values | the same as for the first call | If you name another agent, nothing is carried over unless you write it here.
