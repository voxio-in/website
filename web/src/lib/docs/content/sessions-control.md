Everything you can ask a call to do.

```js
const session = createSession({ flowKey: "YOUR_FLOW_KEY" });

await session.start();
session.mute(true);
session.stop();
```

## Start and end

| Write | What happens |
|---|---|
| `await session.start()` | Asks for the microphone and connects. It fails with an [error](errors-browser) if that isn’t possible |
| `session.stop()` | Ends the call. You can start again later |
| `session.destroy()` | Ends it for good and cleans up. Use it when your screen goes away |

## Listen or not

| Write | What happens |
|---|---|
| `session.mute(true)` | The agent no longer hears the visitor. `mute(false)` turns it back on |
| `session.talkStart()`, `session.talkEnd()` | Press and let go, with [hold to talk](push-to-talk) |
| `session.pushToTalk` | Is hold to talk on for this call? |
| `session.talk` | Where the talk button is now: `idle`, `open` (held), `closing` (the last words are being taken) or `off` (not used in this call) |

## Type instead of talking

```js
session.sendText("Do you have parking?");
```

The agent answers out loud, as if the visitor had said it.

## Send data to the agent

When the workflow waits for something other than speech, send it under the name it waits for:

```js
session.on("inputRequest", ({ key }) => console.log("The agent waits for", key));

session.sendAgentInput({ chosen_slot: "Saturday 11:00" });
```

Use this when visitors can click something, such as a calendar, as well as talk. `session.requiredInput` tells you what it waits for now.

## Look at it

| Read | What it is |
|---|---|
| `session.state` | What is happening. See [the life of a call](sessions#the-life-of-a-call) |
| `session.muted` | Is the visitor muted? |
| `session.sessionId` | The id, to [find the call later](session-history) |
| `session.localStream` | The visitor’s own sound and picture |

## Undo what the agent typed

`session.undoLastFill()` puts back the last field the agent filled in. You can go back ten steps.

## Share a screen

See [Microphone, camera and screen](sessions-media) for `shareScreen()`, `stopScreen()` and `setMicrophone()`.
