```js
import { VoxioServerError } from "voxioagent/server";

try {
  await voxio.flows.get(flowKey);
} catch (e) {
  if (e instanceof VoxioServerError && e.code === "not-found") return null;
  throw e;
}
```

## Codes from the SDK

| Code | What happened | What to do |
|---|---|---|
| `invalid-request` | Something you sent is wrong | The message names it |
| `unauthorized` | The key is missing or wrong | Check it, and the [environment](environments) |
| `forbidden` | The key is right, but this isn’t yours | Use the account it belongs to |
| `not-found` | It doesn’t exist, or was deleted | Check the id |
| `conflict` | It is already there, or busy | For example a call planned twice |
| `rate-limited` | Too many requests | Wait a moment. Reading is tried again by itself |
| `server-error` | A problem on our side | Try again. If it stays, send us the request id |
| `network` | No connection | Check the connection and the address |

## Codes in plain HTTP

These are in `error.code`. They say more than the status.

| Code | Status | What happened |
|---|---|---|
| `bad-request` | 400 | The request couldn’t be read |
| `auth` | 401 | The key is missing or wrong |
| `resume-token` | 401 | The token to go on with a call was already used |
| `resume-key` | 401 | That talk belongs to another agent |
| `no-credits` | 402 | Your account has no credit left |
| `forbidden` | 403 | Not yours |
| `not-found` | 404 | It doesn’t exist |
| `resume-ended` | 404 | That call can’t be continued any more. Start a new one |
| `conflict` | 409 | It is already there, or busy |
| `on-hold` | 409 | A [colleague has the call](takeover) |
| `invalid`, `invalid-config` | 422 | A setting is wrong. The message names it |
| `unsupported` | 422 | Your choice doesn’t exist, such as an unknown model |
| `invalid-call` | 422 | The phone call can’t be placed. Check both numbers |
| `invalid-routing` | 422 | A mistake in the [routing](phone-routing). The message says where |
| `rate-limited` | 429 | Too many requests |
| `internal` | 500 | A problem on our side |
| `upstream` | 502 | A provider, such as the voice, didn’t answer |
| `at-capacity`, `busy` | 503 | All places are taken. Try again in a moment |

[Join a live call](takeover#when-it-doesnt-work) has a few of its own.
