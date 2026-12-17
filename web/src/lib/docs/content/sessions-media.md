Choose what the visitor sends and what they get back.

## The usual ways

```js
media: { audio: true }                  // talk. This is the usual one
media: { audio: true, video: true }     // and see the agent's face
media: { audio: true, camera: true }    // and the agent sees the visitor
media: { audio: true, screen: true }    // and they can share their screen
media: { audio: false }                 // only type, hear the answer
```

For the agent to understand what it sees, turn on [Seeing](vision).

## Settings

@set media.audio | Use the microphone | `true` or `false` | `true` | With `false`, the browser doesn’t ask for it. The visitor types.
@set media.video | Show the agent’s face | `true` or `false` | `false` | The [face window](avatar) turns this on by itself.
@set media.camera | Send the visitor’s camera | `true` or `false` | `false` | The browser asks for permission.
@set media.screen | Send the visitor’s screen | `true` or `false` | `false` | Makes sharing possible. It begins when you call `shareScreen()`, and the visitor picks a window or a tab.

## Show the agent’s face

```js
const session = createSession({ flowKey: "YOUR_FLOW_KEY", media: { video: true } });
const video = document.querySelector("video");

session.on("agentVideo", (stream) => { video.srcObject = stream; });
session.on("agentVideoReady", () => { video.style.opacity = 1; });
```

## Share the screen during a call

```js
if (session.canShareScreen) shareButton.onclick = () => session.shareScreen();
stopButton.onclick = () => session.stopScreen();
```

`session.sharingScreen` tells you if it is on. Phones can’t share their screen from a browser, so `canShareScreen` is `false` there.

## Choose a microphone

```js
const devices = await navigator.mediaDevices.enumerateDevices();
const mics = devices.filter((d) => d.kind === "audioinput");

await session.setMicrophone(mics[1].deviceId);
```

It can be changed during a call. To choose one before, use the `microphone` setting.

## Keep the face moving in a long silence

When nobody has spoken for a few minutes, Voxio stops sending new pictures. The [face window](avatar) then keeps the face moving by itself. On your own screen, `attachIdleLoop(video)` from `voxioagent/client` does the same. It needs a parent element around the video. `looping` tells you if it is doing that now, and `destroy()` stops it.
