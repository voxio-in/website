Talk to an agent in writing, from any program. Use it for a chat in your own app, for WhatsApp through your own server, or to test an agent automatically.

All of these are at `https://gpu.agent.voxio.in`.

## 1. Start

```bash
curl -N -X POST https://gpu.agent.voxio.in/agents/start_session \
  -H "flow_api_key: $VOXIO_FLOW_KEY" \
  -H "content-type: application/json" \
  -d '{ "session_id": "chat-1042" }'
```

@set session_id | Your own id | text | made for you | You need it in every next request.
@set customs | Changes for this talk | names with values | none | See [Change the agent for one call](customs).
@set resume | Go on with an old one | `true` or `false` | `false` | Needs `session_id`. Nothing is said again. You get the state it is in.

## 2. Send a message

```bash
curl -N -X POST https://gpu.agent.voxio.in/agents/process_input \
  -H "content-type: application/json" \
  -d '{ "session_id": "chat-1042", "user_input": "Are you open on Saturday?" }'
```

## 3. Read the answer

It comes in pieces, one JSON object on each line, while the agent is still writing:

```json
{"session_id":"chat-1042","streaming":true,"node":"answer","chunk":"Yes, from ","is_last":false}
{"session_id":"chat-1042","streaming":true,"node":"answer","chunk":"10 to 2.","is_last":true}
{"session_id":"chat-1042","waiting_for_input":true,"required_variable":"user_input"}
```

| Line | What to do |
|---|---|
| `streaming: true` | Add `chunk` to what you show |
| `out` | A finished message from a step. Show `out.speak` |
| `waiting_for_input: true` | It is your turn. Send `required_variable` next |
| `late: true` | A result from [the background](workflows-background) |
| `error` | Something failed. See [errors](errors-server) |

A full example in Python:

```python chat.py
import json, os, requests

URL = "https://gpu.agent.voxio.in/agents"
KEY = {"flow_api_key": os.environ["VOXIO_FLOW_KEY"]}

def read(response):
    for line in response.iter_lines():
        data = json.loads(line)
        if data.get("streaming"):
            print(data["chunk"], end="", flush=True)
        elif data.get("out", {}).get("speak"):
            print(data["out"]["speak"])
    print()

read(requests.post(f"{URL}/start_session", headers=KEY, json={"session_id": "chat-1042"}, stream=True))
while text := input("> "):
    read(requests.post(f"{URL}/process_input", headers=KEY, json={"session_id": "chat-1042", "user_input": text}, stream=True))
```

## More you can do

| Request | What it does |
|---|---|
| `POST /agents/rollback_session` | Take back the last turns, as if they weren’t said. Up to 20 |
| `GET /agents/session` | The state of a talk now |
| `GET /agents/session/{id}/events` | Keep listening for [background results](workflows-background). Needs engine `2` |
| `DELETE /agents/session/{id}` | End it and save it to past calls |
| `POST /agents/session/{id}/end` | The same without a key, for a page that is closing |
| `GET /agents/node-types` | Every kind of step, with its settings |
| `GET /agents/llm-models/bedrock` | [Claude models](ai-bedrock) you can use |

A talk stays open for 24 hours. After 30 minutes without a message, it is saved to [past calls](session-history), and you can still go on with it.
