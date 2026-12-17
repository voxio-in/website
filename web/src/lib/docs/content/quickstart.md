You will put a button on a web page. People click it and talk to your agent.

## What you need

- An agent. If you don’t have one, [make one first](quickstart-phone). It takes a few steps.
- A web page you can edit. It must open with `https://`, or from `localhost` on your own computer, because browsers only allow the microphone on safe pages.

## 1. Copy the agent’s key

Open your agent in the dashboard. On **Overview**, copy the **API key**. This is the **flow key**. It tells the button which agent to call.

It is safe to put the flow key in a page. People who read your page’s code can start a conversation with this agent, but they can’t change it. Your other key, the account key, must never be in a page. [Your keys](authentication) explains both.

## 2. Paste the code

```html tab:Any_website index.html
<!-- Put this just before </body> -->
<script src="https://cdn.jsdelivr.net/npm/voxioagent@{version}/dist/voxio.js"
        data-flow-key="YOUR_FLOW_KEY"
        data-label="Talk to us"
        defer></script>
```
```js tab:JavaScript main.js
// First run: npm install voxioagent
import { mountVoiceButton } from "voxioagent/widget";

mountVoiceButton({ flowKey: "YOUR_FLOW_KEY", label: "Talk to us" });
```
```jsx tab:React Help.jsx
// First run: npm install voxioagent
import { VoxioVoiceButton } from "voxioagent/react";

export function Help() {
  return <VoxioVoiceButton flowKey="YOUR_FLOW_KEY" label="Talk to us" />;
}
```

Replace `YOUR_FLOW_KEY` with the key you copied.

Not sure which to use? Choose **Any website**. It works on WordPress, Shopify, Wix and plain HTML, wherever you can add a script.

## 3. Try it

1. Open your page.
2. Click the small bar at the bottom of the page.
3. Allow the microphone and say hello.

The bar shows **Listening** while you speak and the agent’s words while it answers.

> Want a round button in the corner instead of the bar? Add `launcher: "button"`, as shown in [Voice button](voice-button).

## If it doesn’t work

| What you see | Why | What to do |
|---|---|---|
| “Voice only works on a secure (https) page” | The page opened with `http://` or as a file | Open it through `https://` or `localhost` |
| “Allow microphone access to talk” | The microphone was refused | Click the lock beside the address and allow it |
| “This assistant isn’t available right now” | The key is wrong or was changed | Copy the key again from **Overview** |
| Nothing appears on the page | The script did not load | Check it is inside the page and that nothing blocks `cdn.jsdelivr.net` |

## What next

- [Voice button](voice-button): change its shape, words and colours.
- [Let it use your website](web-actions): the agent can fill in forms while it talks.
- [Face window](avatar): show a face instead of a button.
