With the server SDK, your own program can do what the dashboard does: make agents, place calls, read results.

## Install it

You need [Node.js](https://nodejs.org) 18 or newer.

```bash
npm install voxioagent
```

## Your first request

```js server.mjs
import { Voxio } from "voxioagent/server";

const voxio = new Voxio({
  secretKey: process.env.VOXIO_SECRET_KEY,
  environment: "gpu",
});

const { items } = await voxio.flows.list();
console.log(items.map((agent) => agent.flow_name));
```

Run it with `node server.mjs`, and you see the names of your agents. Where to find the key is on [Your keys](authentication).

`environment: "gpu"` matters here. Without it, the SDK doesn’t know where your data is. See [Environments](environments).

## What you can do

| Write | To | Read |
|---|---|---|
| `voxio.flows` | Make and change agents | [Agents from code](flows) |
| `voxio.calls` | Call people | [Call someone](phone-calls) |
| `voxio.numbers` | Connect phone numbers | [Phone numbers](phone-numbers) |
| `voxio.sessions` | Read past calls and usage | [Past calls](session-history) |
| `voxio.knowledgeBases` | Manage documents | [Upload and connect](knowledge-upload) |
| `voxio.faces` | Manage faces | [Upload a face](avatar-setup-faces) |
| `voxio.takeover` | Join a live call | [Join a live call](takeover) |

## Settings

@set secretKey | Account key | text | needed for most things | Never in a web page. See [Your keys](authentication).
@set flowKey | The usual agent | a flow key | none | Used when you don’t name an agent in a request.
@set environment | Which VoxioAgents servers | `"gpu"` or `"standard"` | `"standard"` | Use `"gpu"`.
@set endpoints | Your own addresses | names with addresses | from the environment | See [Environments](environments).
@set timeoutMs | How long to wait | milliseconds | `15000` | For one request. Uploads have their own, longer limit.
@set maxRetries | Try again | a number | `2` | Only when reading. Something that changes data is never sent twice by itself.
@set fetch | Your own way to send | a function | the built-in one | For tests or a proxy.
@set dangerouslyAllowBrowser | Allow it in a browser | `true` or `false` | `false` | The SDK refuses to run in a browser, where everyone could read your key. Only for a tool inside your company.

## Long lists

Lists of agents, faces and sessions come in pages:

```js
let offset = 0;
for (;;) {
  const page = await voxio.flows.list({ limit: 200, offset });
  page.items.forEach(show);
  offset += page.items.length;
  if (!page.items.length || offset >= page.total) break;
}
```

`limit` is `50` unless you change it, and at most `200`.

## When something fails

Every method throws a `VoxioServerError` with a `code`. See [Errors on your server](errors-server).

## Another language

There is no SDK for Python, PHP or Go yet. Use [plain HTTP](http) there.
