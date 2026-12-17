Replace the moving circle with your logo, a photo or your own drawing. You can use one picture for everything, or a different one for each state.

## One picture for every state

```js
mountVoiceButton({
  flowKey: "YOUR_FLOW_KEY",
  launcher: "button",
  looks: { idle: "/images/asha.webp" },
});
```

## A picture for each state

```js
looks: {
  idle:      "/images/asha.webp",
  listening: "/images/asha-listening.webp",
  speaking:  { builtIn: "wave" },
  muted:     { svg: "<svg viewBox='0 0 24 24'>…</svg>" },
}
```

You don’t need all of them. If one is missing, the closest one is used: speaking falls back to listening, then to idle. Muted falls back to listening, then idle. Everything else falls back to idle, and then to the moving circle.

## What a picture can be

| Write | You get |
|---|---|
| `"/face.webp"` | An image file |
| `{ src: "/face.webp", alt: "Asha" }` | An image, with words for people who can’t see it |
| `{ svg: "<svg>…</svg>" }` | A drawing. Scripts inside it are removed |
| `{ builtIn: "orb" }` | One of ours: `orb`, `mic`, `wave` or `avatar` |
| `{ render: (canvas) => { … } }` | Anything you draw yourself |

## Settings

@set looks.idle | Waiting | a picture | a moving circle | Before a call, and for every state without its own picture.
@set looks.connecting | Connecting | a picture | the idle one | While the call starts.
@set looks.listening | Listening | a picture | the idle one | When the visitor can speak.
@set looks.speaking | Speaking | a picture | the listening one | While the agent talks.
@set looks.muted | Muted | a picture | the listening one | When the visitor has muted themselves.
@set looks.error | Something went wrong | a picture | the idle one | After a problem.

Building your own button, but want our pictures in it? `renderLook(element, look, state)` from `voxioagent/widget` draws one, `lookFor(looks, state)` picks the right one, and `sanitizeSvg(svg)` removes scripts from a drawing.

Square pictures of at least 200 × 200 pixels look sharp on every screen. Moving images, such as an animated WebP, work too.
