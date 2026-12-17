Visitors see a face that talks with them. The window can sit in a corner, or inside your page.

## What visitors see

1. A small window with the face, and a button to start.
2. They click and allow the microphone.
3. The face greets them, listens and answers. Its mouth follows the words.

They can mute, end the call, or move the face into its own little window and keep talking while they look at something else.

## Before you start

Your agent needs a [face](avatar-setup). Without one, the window shows the picture you give as `poster`, and people only hear the voice.

## Put it on your site

```html tab:Any_website index.html
<script src="https://cdn.jsdelivr.net/npm/voxioagent@{version}/dist/voxio.js"
        data-flow-key="YOUR_FLOW_KEY"
        data-widget="avatar"
        data-title="Asha from Sunrise Dental"
        defer></script>
```
```js tab:JavaScript main.js
import { mountAvatar } from "voxioagent/widget";

mountAvatar({
  flowKey: "YOUR_FLOW_KEY",
  title: "Asha from Sunrise Dental",
  poster: "/images/asha.webp",
});
```
```jsx tab:React Help.jsx
import { VoxioAvatar } from "voxioagent/react";

export function Help() {
  return <VoxioAvatar flowKey="YOUR_FLOW_KEY" title="Asha from Sunrise Dental" poster="/images/asha.webp" />;
}
```

## Inside your page instead of a corner

```js
mountAvatar({
  flowKey: "YOUR_FLOW_KEY",
  placement: "inline",
  container: document.querySelector("#reception"),
  size: 420,
});
```

## Settings

@set size | Size | pixels | `240`, or `160` on a phone | Width of the window.
@set shape | Shape | `"card"` or `"circle"` | `"card"` | A card shows more of the shoulders. A circle takes less room.
@set title | Title | text | none | A name people see above the face, and that screen readers say.
@set poster | Picture before the call | an image | none | Use a still from the same video, so nothing jumps when the call starts.
@set pictureInPicture | Let people pop it out | `true` or `false` | `true` | A button that puts the face in its own small window, on browsers that can.
@set showCamera | Show the visitor too | `true` or `false` | `false` | A small picture of their own camera. Only if you also ask for the [camera](sessions-media).
@set container | Where to put it | an element | the page | Use it with `placement: "inline"`.

It also takes every setting in [Settings all widgets share](customising#settings), and has the same methods and events as the [voice button](voice-button#control-it-from-your-code).

## Common mistakes

- **I hear the agent but see no face.** The agent has no face yet. Add one on its **Avatar** tab.
- **The picture is stuck on the first frame.** Some browsers stop video until the visitor clicks. Start the call from a click.
