Widgets show these to visitors in plain words. Your code gets a `code`, which never changes:

```js
session.on("error", (error) => {
  if (error.code === "mic-denied") showHowToAllowTheMicrophone();
  else console.log(error.code, error.detail, error.requestId);
});
```

## Every code

| Code | What happened | What to do |
|---|---|---|
| `mic-denied` | The visitor, or your site’s own rules, didn’t allow the microphone | Show how to allow it: the lock beside the address, then reload |
| `no-device` | There is no microphone | Offer a [chat](chat), or ask them to plug one in |
| `insecure-context` | The page doesn’t use `https://` | Open it through `https://` or `localhost` |
| `unsupported` | The browser is too old | Ask for a newer one. Offer a chat |
| `auth` | The flow key is wrong, or was changed | Copy it again. Check the [environment](environments) |
| `rejected` | VoxioAgents refused the call. `detail` says why | Often a wrong [custom](customs) or a missing setting |
| `network` | VoxioAgents couldn’t be reached | Check the connection, and that nothing blocks `voxio.in` |
| `connection-lost` | The call broke off and couldn’t be repaired | Let them start again. It [continues](sessions-resume) if they are quick |

## What an error has

Every error is a `VoxioError`, exported from `voxioagent/client`.

| Field | What it is |
|---|---|
| `code` | One from the table |
| `message` | An explanation in English, for you |
| `detail` | What the server said |
| `status` | The HTTP status, if there was one |
| `requestId` | Send it to us if you need help |
| `fatal` | `true` if trying again won’t help |

To change the words visitors see, use [`strings.errors`](customising-words#strings).
