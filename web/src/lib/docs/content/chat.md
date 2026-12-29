A chat window for people who prefer to type, or who can’t talk right now. The agent is the same, so it knows the same things.

## What visitors see

A round button in the corner opens a window. The agent says hello, the visitor types, and the answer appears while it is being written. Links, pictures and videos in an answer are shown as such.

## Put it on your site

```html tab:Any_website index.html
<script src="https://cdn.jsdelivr.net/npm/voxioagent@{version}/dist/voxio.js"
        data-flow-key="YOUR_FLOW_KEY"
        data-widget="chat"
        defer></script>
```
```js tab:JavaScript main.js
import { mountChat } from "voxioagent/widget";

const chat = mountChat({
  flowKey: "YOUR_FLOW_KEY",
  config: {
    botName: "Asha",
    welcomeMessage: "Hi! Ask me about visits and prices.",
    primaryColor: "#072a31",
    secondaryColor: "#0f4a55",
  },
});
```
```jsx tab:React Help.jsx
import { VoxioChat } from "voxioagent/react";

export function Help() {
  return <VoxioChat flowKey="YOUR_FLOW_KEY" config={{ botName: "Asha", primaryColor: "#072a31" }} />;
}
```

A chat can go on after the visitor closes the window. It is saved to your [past calls](session-history) after half an hour without a message.

## Settings of the window

These go in `config`.

### Words

@set botName | Name | text | “AI Chat Helper” | Shown at the top. Use your agent’s name.
@set botStatus | Line under the name | text | “Online” | Such as “Answers in seconds”.
@set welcomeMessage | First message | text | “Hi there! 👋 How can I help you today?” | Shown before the visitor types anything.
@set placeholder | Hint in the box | text | “Type your message...” | Shown where the visitor types.
@set errorMessage | If an answer fails | text | a short apology | Shown instead of the answer.
@set connectionErrorMessage | If there is no connection | text | a short apology | Shown when VoxioAgents can’t be reached.

### Colours

@set primaryColor | Main colour | a colour | `#667eea` | The button, and the start of the fade at the top.
@set secondaryColor | Second colour | a colour | `#764ba2` | The end of the fade. Use the same colour twice for no fade.
@set backgroundColor | Behind the messages | a colour | `#f9fafb` | The background of the talk.
@set botMessageBg | Agent’s bubble | a colour | `#ffffff` | The background of its messages.
@set botMessageText | Agent’s words | a colour | `#1f2937` | Keep it easy to read on the bubble.
@set userMessageBg | Visitor’s bubble | a colour | a fade of the two main colours | The background of their messages.
@set userMessageText | Visitor’s words | a colour | `#ffffff` | Keep it easy to read on the bubble.

### Size and place

@set chatWidth | Width | a CSS size | `380px` | On a phone it fills the screen.
@set chatHeight | Height | a CSS size | `550px` | Height of the window.
@set expandedMaxWidth | Width when enlarged | a CSS size | `1024px` | After the visitor presses the enlarge button.
@set expandedHeight | Height when enlarged | a CSS size | `90vh` | `90vh` is nine tenths of the screen.
@set position | Distance from the corner | `bottom` and `right` sizes | `1.5rem` each | Move it up if it covers something.
@set maxImageWidth | Widest picture | a CSS size | `100%` | Pictures inside messages.
@set maxVideoWidth | Widest video | a CSS size | `100%` | Videos inside messages.

### Shape and letters

@set iconShape | Shape of the button | `circle`, `square` or `rounded-square` | `circle` | The button that opens the chat.
@set iconSize | Size of the button | a CSS size | `60px` | Don’t go under `48px`.
@set borderRadius | Corners of the window | a CSS size | `24px` | `0` for sharp corners.
@set messageBorderRadius | Corners of the bubbles | a CSS size | `18px` | Roundness of each message.
@set shadow | Shadow | a CSS shadow | a soft one | `none` removes it.
@set fontFamily | Letters | a font’s name | the system’s own | Use the font of your site.
@set fontSize | Size of the letters | a CSS size | `14px` | `16px` is easier to read.

### What to show

@set botAvatar | Picture of the agent | an image | a small icon | Shown beside its messages.
@set showAvatar | Show that picture | `true` or `false` | `true` | Turn it off for a simpler look.
@set showStatus | Show the line under the name | `true` or `false` | `true` | Hides `botStatus`.
@set showExpandButton | Let people enlarge it | `true` or `false` | `true` | A button at the top.
@set enableRichMedia | Show pictures and links | `true` or `false` | `true` | When off, answers are plain text.

## Settings of the chat itself

@set flowKey | Which agent | your flow key | required | See [Your keys](authentication).
@set draggable | Let people move it | `true` or `false` | `false` | They can drag the button to another place.
@set connectionEndpoint | Where to start a chat | an address | VoxioAgents | Only if you send messages through your own server.
@set messageEndpoint | Where to send messages | an address | VoxioAgents | Only if you send messages through your own server.
@set debug | Show what is happening | `true` or `false` | `false` | Writes details in the browser’s console.

## Use it from your code

| Write | To |
|---|---|
| `chat.configureChat({ … })` | Change any `config` value later |
| `chat.getMessages()` | Read what was said |
| `chat.clearMessages()` | Empty the window |
| `chat.onMessage((m) => …)` | Know about each new message |
| `chat.sessionId` | The id of the talk, to [find it later](session-history) or carry on by voice |

### From typing to talking

Give a voice button the same `sessionId`, and the agent remembers the chat:

```js
mountVoiceButton({ flowKey: "YOUR_FLOW_KEY", sessionId: chat.sessionId });
```

## Build your own chat

`ChatbotLogic` sends and receives messages without any window, so you can draw your own:

```js
import { ChatbotLogic } from "voxioagent/widget";

const logic = new ChatbotLogic({ flowKey: "YOUR_FLOW_KEY", environment: "gpu" });
await logic.initSession();

const answer = await logic.sendMessage("Do you have parking?");
if (answer.success) show(answer.text);
```

| Write | To |
|---|---|
| `logic.initSession()` | Start, or go on with the saved talk |
| `logic.sendMessage(text)` | Send a message. You get `success`, `text` and `error` |
| `logic.saveMessages(list)`, `logic.loadMessages()` | Keep the talk when the page reloads. Each message has `text`, `isUser` and `timestamp` |
| `logic.clearStorage()` | Forget the saved talk |
| `logic.deleteSession()` | End the talk and save it to past calls |
| `logic.setApiKey(key)` | Use another agent |
| `logic.dispose()` | Clean up when your chat goes away |

`MessageQueue` is a small list of messages that tells you about new ones. `enqueue(message)` adds one, `getAll()` reads them and `subscribe(fn)` tells you about each new one. If you’d rather not use our code at all, see [Text conversations](http-text).
