All of these are at `https://gpu.data.voxio.in`. **Account** means the header `user_api_key`, **flow** means `flow_api_key`.

## Agents

| Request | What it does | Keys |
|---|---|---|
| `POST /flow` | Make an agent | account |
| `GET /flow` | Read one. `?keys=flow_name` reads only a part | flow |
| `PUT /flow` | Change one | both |
| `DELETE /flow` | Delete one, with its calls | both |
| `GET /flow/list` | All your agents. Takes `limit` and `offset` | account |

```bash
curl -X PUT https://gpu.data.voxio.in/flow \
  -H "user_api_key: $VOXIO_SECRET_KEY" \
  -H "flow_api_key: $VOXIO_FLOW_KEY" \
  -H "content-type: application/json" \
  -d '{ "pre-fire": true, "process-type": "speech-native" }'
```

Behaviour settings go straight into the body. You don’t need `runtime`, which is only a name in our SDK.

## One part of an agent

| Request | What it does |
|---|---|
| `GET /agent`, `PUT /agent` | The workflow and the webhook address |
| `GET /stt`, `PUT /stt` | Listening |
| `GET /tts`, `PUT /tts` | Speaking |

## Keys

| Request | What it does | Keys |
|---|---|---|
| `POST /keys/flow/rotate` | A new flow key | both |
| `POST /keys/user/rotate` | A new account key | account |

The old key stops at once. Save the new one from the answer. You can’t ask for it again.

## Phone numbers

| Request | What it does |
|---|---|
| `POST /number` | Connect a number |
| `PUT /number` | Move it to another agent |
| `GET /number` | Read one |
| `GET /number/own` | All your numbers |
| `PUT /number/routing` | [Menus and routing](phone-routing) |
| `DELETE /number` | Disconnect it |

## Past calls

| Request | What it does |
|---|---|
| `GET /session?session-id=…` | One call |
| `GET /session/list` | Many. Takes `since`, `until`, `limit` and `offset` |
| `GET /session/usage` | [Usage](sessions-usage). Takes `from`, `to` and `bucket` |

## Documents

| Request | What it does |
|---|---|
| `POST /kb`, `GET /kb`, `PUT /kb`, `DELETE /kb` | Knowledge bases |
| `POST /kb/documents` | Add a PDF, as a form |
| `GET /kb/documents` | The files in one |
| `PUT /kb/documents` | Replace a file |
| `POST /kb/documents/retry` | Try a failed file again |
| `DELETE /kb/documents` | Delete a file |

## Faces

| Request | What it does |
|---|---|
| `POST /faces` without `box_index` | A picture with numbers on the faces it found |
| `POST /faces` with `box_index` | Upload the face you chose |
| `PUT /faces` | Replace the clip of a face |
| `GET /faces`, `GET /faces/list` | Read one, or all |
| `DELETE /faces` | Delete one |

The first picture comes back as a PNG. The header `X-Face-Count` says how many faces there are.
