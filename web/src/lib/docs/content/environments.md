VoxioAgents runs in more than one place. Each place is an **environment** with its own addresses. Your agents live in one of them, and your code has to know which.

## Which one is mine?

Use `gpu` unless our team told you something else. The dashboard works with it.

```js
createSession({ flowKey: "YOUR_FLOW_KEY", environment: "gpu" });

new Voxio({ secretKey: process.env.VOXIO_SECRET_KEY, environment: "gpu" });
```

In a script tag: `data-environment="gpu"`.

## The addresses

| Service | `gpu` | `standard` |
|---|---|---|
| Voice calls on websites | `https://gpu.voice.voxio.in` | `https://voice.voxio.in` |
| Chat and text | `https://gpu.agent.voxio.in` | `https://chat.voxio.in` |
| Agents, calls, documents | `https://gpu.data.voxio.in` | not public |
| Phone calls | `https://gpu.call.voxio.in` | `https://call.voxio.in` |

## An address of your own

If we run VoxioAgents for you at a separate address, set it for each service:

```js
endpoints: { voice: "https://clinic.voice.voxio.in" }
```

The names are `voice`, `chat`, `data` and `call`. Addresses must begin with `https://` and end in `voxio.in`, so nobody can trick your page into sending calls somewhere else. `ENVIRONMENTS` from `voxioagent/client` holds the table above. `DEFAULT_BASE_URL` and `DEFAULT_CHAT_URL` are the two addresses used when you choose nothing.

## Common mistakes

- **“This assistant isn’t available right now”, although the key is right.** The key belongs to the other environment. Add `environment: "gpu"`.
