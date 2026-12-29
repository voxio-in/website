Every request to VoxioAgents carries a key. The key says who is asking, so strangers can’t use your agents.

## The two keys

| | Flow key | Account key |
|---|---|---|
| Belongs to | One agent | Your whole account |
| Where to find it | The agent’s **Overview** | **Developers** in the dashboard |
| What it can do | Start conversations with that agent, and read that agent’s sessions | Create, change and delete every agent, number and document you own |
| May it be in a web page? | Yes | **Never** |

Think of who can read it. Everyone who opens your page can read what is in it. With a flow key they can only talk to your agent, which is what you want. With an account key they could delete everything.

## Use the flow key in a page

```js
import { createSession } from "voxioagent/client";

const session = createSession({ flowKey: "YOUR_FLOW_KEY" });
```

## Use the account key on your server

Keep it in an environment variable, which is a setting on the server and not part of your code:

```bash tab:Mac_or_Linux
export VOXIO_SECRET_KEY="your account key"
```
```powershell tab:Windows
$env:VOXIO_SECRET_KEY = "your account key"
```

Then read it when your program starts:

```js server.js
import { Voxio } from "voxioagent/server";

const voxio = new Voxio({
  secretKey: process.env.VOXIO_SECRET_KEY,
  environment: "gpu",
});
```

The server SDK refuses to run in a browser, so the account key can’t end up in a page by mistake.

## If a key leaks

Change it. The old key stops working at once. Calls already running carry on until they end.

- **Flow key:** open the agent’s **Overview** and press **Rotate**.
- **Account key:** open **Developers** and press **Rotate**.

To change a flow key from code:

```js
const { flowKey } = await voxio.flows.rotateKey("OLD_FLOW_KEY");
```

Then put the new key everywhere the old one was. Phone numbers and past sessions stay with the agent, so you only need to update pages and servers.

## In plain HTTP

If you don’t use our SDK, send the keys as headers named `flow_api_key` and `user_api_key`. [Without the SDK](http) has examples. Keys are changed with `POST /keys/flow/rotate` and `POST /keys/user/rotate`.

>! Never send an account key by email or chat, and never put it in a public code repository. If it was in either place even once, change it.
