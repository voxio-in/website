Every conversation is kept: who said what, when, for how long, and what the agent decided.

## In the dashboard

Open **Home**. Under **Recent sessions** you see calls, web talks and chats from all agents. Filter by channel or status, and click one to read it and play the recording.

## From your server

```js
const { items, total } = await voxio.sessions.list({
  flowKey: "YOUR_FLOW_KEY",
  since: "2027-01-01",
  limit: 50,
});

const call = await voxio.sessions.get(items[0].sessionId);
for (const turn of call.transcription) console.log(turn.role, turn.content);
```

`list` is short: times and counts. `get` gives you everything, including the words.

## Settings

@set since | From when | a date | the beginning | Sessions that started at or after this.
@set until | Until when | a date | now | Sessions that started before this.
@set limit | How many | a number, up to `200` | `50` | How many to give back at once.
@set offset | How many to skip | a number | `0` | For the next page, add `limit` to it.
@set flowKey | Which agent | a flow key | all your agents | Leave it out to get all of them, with your account key.

## What a session holds

| Field | What it is |
|---|---|
| `sessionId` | Its id |
| `type` | `phone`, `web` or `chat` |
| `direction` | `inbound` (they called) or `outbound` (you called) |
| `status` | `completed`, or `interrupted` if it broke off |
| `startTime`, `endTime`, `totalConnectedTime` | When and how long |
| `transcription` | Everything that was said, turn by turn |
| `recordingUrl`, `recording_segments`, `recording_parts` | See [Recordings](recordings) |
| `variables`, `variables_skipped` | [What it remembered](workflows-values#how-a-variable-changed-during-a-call), and how that changed |
| `humanTokens`, `aiTokens` | How much the AI read and wrote |
| `web_actions` | What it did on the page, and how that went |
| `background_failures` | [Background steps](workflows-background) that didn’t finish |
| `whispers`, `takeover_events` | What a colleague did when they [joined](takeover) |

A turn can have extra marks. `by: "person"` means a colleague said it, `cut` that it was interrupted, and `resumed` that the call was continued here.

## Read the bad ones

Look for `interrupted`, and for calls under thirty seconds. They show you what to fix faster than the good ones.
