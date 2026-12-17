A visitor reloads the page, or their train goes through a tunnel. They should not have to start again. The call continues where it was, and the agent remembers everything.

@talk
Agent: And what is your date of birth?
Note: The connection drops, and comes back after 12 seconds
Caller: Sorry, I lost you. Third of May, 1990.
Agent: No problem. Third of May, 1990.

## Short breaks

This works without doing anything. For 30 seconds after a drop, the same browser picks up the same call. There is no new greeting.

## Longer breaks

Give people more time, up to a day:

```js
createSession({ flowKey: "YOUR_FLOW_KEY", resumeTimeout: 3600 });
```

Now someone can close the page, come back within an hour and go on. Show them that they can:

```js
import { VoxioSession } from "voxioagent/client";

if (VoxioSession.canContinue({ flowKey: "YOUR_FLOW_KEY" })) button.textContent = "Continue our talk";

newTalk.onclick = () => VoxioSession.forgetConversation();
```

`canContinue` is about a conversation that ended. `VoxioSession.pendingResume({ flowKey })` is about a call that was cut off by a reload or a lost connection and can still be picked up.

## Settings

@set resume | Continue at all | `true` or `false` | `true` | With `false`, every start is a new call.
@set resumeTimeout | For how long | seconds, `0` to `86400` | the agent’s own, else `30` | `0` means never. `86400` is one day.
@set resume-timeout | The same, for the whole agent | seconds, `0` to `86400` | `30` | Goes in `runtime`. A page can still ask for another time.

## What you may notice

- The webhook for a call that can still be continued says `"resumable": true`. When it is really over, you get the final one. See [Webhooks](webhooks).
- A continued call has one record in [Past calls](session-history). Its recording may come in parts. See [Recordings](recordings).

## For developers

The browser keeps a small note about the call under `RESUME_KEY` in its storage. It holds no words from the talk. `loadResume`, `saveResume`, `updateResume` and `clearResume` read and change it, if you want to handle this yourself. `RESUME_TIMEOUT_DEFAULT_S` and `RESUME_TIMEOUT_MAX_S` are the two limits above. `RESUME_LIVE_HOLD_S` is how long the server keeps a dropped call ready.
