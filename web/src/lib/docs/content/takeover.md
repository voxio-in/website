A colleague can step into a live call on your website. They can listen, whisper to the agent, or talk to the visitor themselves and hand back later.

@talk
Visitor: This is the third time I’m explaining this!
Note: A colleague whispers: “Offer a refund”
Agent: I’m sorry about that. I can refund the full amount today. Would that help?

It works for calls on a website. Phone calls can’t be joined yet.

## How it works

@path Your server asks for a token > *Your colleague’s browser joins* > Whisper, talk or hand back

The token works once, for one call. It also has `expiresIn` and `expiresAt`, so use it straight away. Your keys stay on your server.

```js tab:Your_server server.js
app.post("/join/:sessionId", async (req, res) => {
  // First check that this person may join calls.
  res.json(await voxio.takeover.token(req.params.sessionId, { flowKey: "YOUR_FLOW_KEY" }));
});
```
```js tab:Your_colleague's_page join.js
import { SupervisorSession } from "voxioagent/client";

const t = await (await fetch(`/join/${sessionId}`, { method: "POST" })).json();
const call = new SupervisorSession({ token: t.token, iceServers: t.iceServers, environment: "gpu" });

call.on("audio", (stream) => { document.querySelector("audio").srcObject = stream; });
await call.connect();
```

Your colleague now hears both sides. The visitor doesn’t notice.

## What they can do

| Write | What happens |
|---|---|
| `call.whisper("Offer a refund")` | A hint for the agent’s next answer. The visitor doesn’t hear it |
| `call.adopt("Always mention the warranty")` | The same, but for the rest of the call. Up to ten |
| `call.say("One moment please")` | The agent says exactly this |
| `call.hold("relay")` | The agent stops thinking. What your colleague says is spoken in the agent’s voice |
| `call.hold("direct")` | The visitor hears your colleague’s own voice |
| `call.resume()` | The agent carries on, and knows what was said |
| `call.status()` | Who is speaking now |
| `call.mute(true)` | Mute your colleague |
| `call.close()` | Leave. The call goes on |
| `call.command(…)` | Send any command yourself |

Each gives back an answer with `ok`. If it isn’t `ok`, `error` says why.

## What they are told

| Event | When |
|---|---|
| `open` | Connected |
| `state` | `live`, `holding` or `resuming` changed |
| `audio` | The sound of the call is here |
| `timeoutWarning` | Nobody has spoken for a while. The agent takes over again in `seconds` |
| `message` | Anything else |
| `closed` | They left, or the call ended |
| `error` | Something went wrong |

## Settings

@set token | The way in | from your server | required | Works once, and only for a short time.
@set iceServers | How to connect | from your server | none | Pass on what came with the token.
@set microphone | Which microphone | a device’s id | the browser’s choice | For talking to the visitor.
@set commandTimeoutMs | How long to wait for an answer | milliseconds | `10000` | For each command.
@set takeover | What if your colleague goes quiet | names with values | the values below | Goes in the agent’s `runtime`.
```js
runtime: { takeover: { "silence-timeout-s": 20, "warning-s": 5 } }
```
@set silence-timeout-s | Give the call back after | seconds | `20` | When nobody speaks during a hold, the agent carries on, so the visitor isn’t left alone.
@set warning-s | Warn before that | seconds | `5` | How long before it, your colleague is told.

In plain HTTP, the token comes from `POST /v1/tokens/supervisor` with the flow key and a `session_id`.

`environment`, `endpoints` and `env` work as they do on a [session](sessions#settings).

## When it doesn’t work

| Code | What it means |
|---|---|
| `not-found` | The call isn’t live any more |
| `has-supervisor` | Somebody else has already joined |
| `no-supervisor` | Nobody has joined, so there is nothing to do |
| `bad-state` | Not possible now, for example `resume` without a hold |
| `direct-hold` | `say` doesn’t work while your colleague speaks with their own voice |
| `too-many-adopts` | Ten lasting hints are the limit |
| `on-hold` | The agent is paused, so it takes no new turns |
