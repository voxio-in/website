See how much your agents are used, to plan ahead or to send a bill to your own customers.

```js
const usage = await voxio.sessions.usage({
  flowKey: "YOUR_FLOW_KEY",
  from: "2027-01-01",
  to: "2027-02-01",
  bucket: "day",
});

console.log(usage.totals["connected-minutes"]);
for (const day of usage.buckets) console.log(day["bucket-start"], day.sessions);
```

## Settings

@set from | From when | a date | the beginning | Counted by when a call started. UTC, unless you write a time zone.
@set to | Until when | a date | now | Not included: `to: "2027-02-01"` ends with the last of January.
@set bucket | Group by | `"hour"`, `"day"`, `"week"` or `"month"` | `"day"` | You get one row for each.
@set flowKey | Which agent | a flow key | the key you gave `new Voxio()` | Usage is for one agent at a time.

## What the numbers mean

| Name | What it is |
|---|---|
| `sessions` | How many conversations |
| `connected-seconds`, `connected-minutes` | How long people were connected |
| `human-seconds`, `ai-seconds` | How long each side spoke |
| `time-ratio` | How much the agent spoke compared with the caller |
| `human-tokens` | What the AI read. A token is a piece of a word |
| `ai-tokens` | What the AI wrote |
| `total-tokens`, `token-ratio` | Both together, and one compared with the other |

> Look at `time-ratio`. If the agent talks three times as much as the callers, its answers are probably too long.
