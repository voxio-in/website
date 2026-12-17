## See what is happening

```js
import { setDebug } from "voxioagent/client";

setDebug(true);
```

Every step is now written in the browser’s console: connecting, what is sent, what comes back. `debug: true` on a widget does the same.

## Automated tests

A test has no microphone and no visitor. Give the session your own versions of the browser’s parts with `env`:

```js
const session = createSession({
  flowKey: "test",
  env: {
    fetch: async () => new Response(JSON.stringify({ sdp: "", type: "answer" })),
    getUserMedia: async () => new MediaStream(),
  },
});
```

@set env.fetch | Requests | a function | the browser’s | Answer them yourself, so nothing leaves your computer.
@set env.getUserMedia | The microphone | a function | the browser’s | Return an empty stream, or one made from a file.
@set env.getDisplayMedia | The screen | a function | the browser’s | For tests of screen sharing.
@set env.RTCPeerConnection | The connection | a class | the browser’s | Use a stand-in to test without a network.
@set env.createAudioContext | Sound level | a function | the browser’s | Return `null` to leave it out.
@set env.createAudioElement | The loudspeaker | a function | the browser’s | Return a silent one.
@set env.createBlankVideoTrack | A black picture | a function | the browser’s | Sent before the camera is on.

## Test your screen without a call

Every widget takes a `session`. Give it an object of your own that only has the states you want to see. That’s how the preview on the [Voice button](voice-button) page works.

## Talk to the real agent

For the agent itself, the dashboard’s [Test tab](testing) is quicker. To check many conversations at once, use [text conversations](http-text).
