A visitor clicks, allows the microphone and talks. While they talk, the button shows what is happening.

## Try it

Pick a state to see what visitors see during a call:

@preview looks

| State | What it tells the visitor |
|---|---|
| Waiting | Click me |
| Connecting | It is starting |
| Listening | Your turn to speak |
| Speaking | The agent is talking |
| Muted | The agent can’t hear you |
| Error | Something went wrong. Click to try again |

## Put it on your site

```html tab:Any_website index.html
<script src="https://cdn.jsdelivr.net/npm/voxioagent@{version}/dist/voxio.js" defer></script>
<script>
  window.addEventListener("load", () => {
    window.Voxio.mountVoiceButton({
      flowKey: "YOUR_FLOW_KEY",
      launcher: "button",
      shape: "pill",
      label: "Talk to us",
    });
  });
</script>
```
```js tab:JavaScript main.js
import { mountVoiceButton } from "voxioagent/widget";

mountVoiceButton({
  flowKey: "YOUR_FLOW_KEY",
  launcher: "button",
  shape: "pill",
  label: "Talk to us",
});
```
```jsx tab:React Help.jsx
import { VoxioVoiceButton } from "voxioagent/react";

export function Help() {
  return <VoxioVoiceButton flowKey="YOUR_FLOW_KEY" launcher="button" shape="pill" label="Talk to us" />;
}
```

## Bar or button

There are two ways for people to start:

| `launcher` | What visitors see first | Good for |
|---|---|---|
| `"indicator"` | A slim [bar](island) resting at the bottom. This is what you get if you choose nothing | Agents that [use your website](web-actions) |
| `"button"` | A button you can shape | Everything else |

`shape`, `size` and the words on the button only count when `launcher` is `"button"`.

## Settings

@set launcher | Bar or button | `"indicator"` or `"button"` | `"indicator"` | What people click to start.
@set shape | Shape | `"circle"`, `"rounded"`, `"square"` or `"pill"` | `"circle"` | A pill has room for words. The others show a picture.
@set size | Size | pixels | `64` | Height of the button. Don’t go under `48`, or it is hard to hit with a thumb.
@set mobileSize | Size on phones | pixels | `56` | Used on screens up to 640 pixels wide.
@set label | Words on it | text, or `false` | none | Beside the button, or inside it when the shape is a pill. “Talk to us” gets more clicks than a picture alone, because people know what will happen.
@set hideLabelOnMobile | Hide the words on phones | `true` or `false` | `false` | Saves room on small screens.
@set tooltip | Words when you point at it | text | none | A short hint for people with a mouse.
@set motion | Movement | `true`, `false` or `{ pulse, glow }` | `true` | `pulse` follows the voice. `glow` adds a soft light.
```js
motion: { pulse: true, glow: false }
```
Visitors who ask their device for less movement never see it.
@set showMute | Mute button | `true` or `false` | `true` | A small button beside the main one, during a call.
@set looks | Pictures | a picture for each state | a moving circle | See [Pictures for each state](voice-button-looks).

It also takes every setting in [Settings all widgets share](customising#settings): colours, place, language and permission.

## Control it from your code

`mountVoiceButton` gives back the button. Keep it, and you can use it later:

```js
const button = mountVoiceButton({ flowKey: "YOUR_FLOW_KEY" });

document.querySelector("#call-us").onclick = () => button.start();
```

| Write | To |
|---|---|
| `button.start()` and `button.stop()` | Begin or end the call |
| `button.toggle()` | Do the opposite of now |
| `button.mute(true)` | Mute the visitor. `mute(false)` turns it back on |
| `button.talkStart()` and `button.talkEnd()` | Press and let go, for [hold to talk](push-to-talk) |
| `button.attach(element)` | Make your own element start the call. It gives back a function that undoes it |
| `button.configure({ … })` | Change settings later |
| `button.open()` and `button.close()` | Show or hide it |
| `button.destroy()` | Remove it and end the call |

## Know what is happening

```js
button.addEventListener("voxio-state", (e) => console.log(e.detail.state));
```

| Event | When |
|---|---|
| `voxio-state` | The state changed. `e.detail` has `state` and `muted` |
| `voxio-error` | Something went wrong. `e.detail` has a `code`, see [Errors in the browser](errors-browser) |
| `voxio-ended` | The call is over. `e.detail` has the reason and the length |
| `voxio-talk` | The talk button was pressed or let go |
| `voxio-web-action` | The agent did something on the page |

## Common mistakes

- **I set a shape but see a bar.** Add `launcher: "button"`.
- **Two buttons.** The script tag has a `data-flow-key` and your code also adds one. Keep one of them.
- **It stays on after I change page in my app.** Call `button.destroy()` when you leave. In React this happens by itself.
