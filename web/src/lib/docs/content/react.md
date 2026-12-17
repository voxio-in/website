The same widgets, as React components. They start when they appear, and clean up when they go.

## Install

```bash
npm install voxioagent
```

## Use a widget

```jsx Help.jsx
import { VoxioVoiceButton } from "voxioagent/react";

export function Help() {
  return (
    <VoxioVoiceButton
      flowKey="YOUR_FLOW_KEY"
      launcher="button"
      label="Talk to us"
      onStateChange={(state) => console.log(state)}
      onError={(error) => console.log(error.code)}
      onEnded={(summary) => console.log(summary.seconds)}
    />
  );
}
```

`VoxioAvatar` and `VoxioChat` work the same way. Every setting from [Voice button](voice-button), [Face window](avatar) and [Chat window](chat) is a prop.

## Props only React has

@set onStateChange | The state changed | a function | none | Gets the new state, such as `"listening"`.
@set onError | Something went wrong | a function | none | Gets the error, with a `code`. See [Errors in the browser](errors-browser).
@set onEnded | The call is over | a function | none | Gets the reason, the length in seconds and the session’s id.
@set elementRef | The element itself | a ref | none | Use it to call methods such as `start()`.
```jsx
const button = useRef(null);
<VoxioVoiceButton flowKey="YOUR_FLOW_KEY" elementRef={button} />
<a onClick={() => button.current.start()}>Call the clinic</a>
```
@set className | CSS class | text | none | For your own styles. `style` and `id` work too.

## Build your own screen

`useVoxioSession` gives you a call without any design:

```jsx Call.jsx
import { useVoxioSession } from "voxioagent/react";

export function Call() {
  const { state, reply, muted, start, stop, mute, error } = useVoxioSession({ flowKey: "YOUR_FLOW_KEY" });

  if (state === "idle" || state === "ended") return <button onClick={start}>Talk to us</button>;

  return (
    <div>
      <p>{state === "speaking" ? reply : "I’m listening…"}</p>
      <button onClick={() => mute(!muted)}>{muted ? "Unmute" : "Mute"}</button>
      <button onClick={stop}>Hang up</button>
      {error && <p>{error.message}</p>}
    </div>
  );
}
```

| You get | What it is |
|---|---|
| `state` | What is happening now |
| `reply` | What the agent is saying |
| `level` | How loud each side is, to draw movement |
| `muted`, `error` | Is it muted, and the last problem |
| `agentStream` | The agent’s sound and picture. Give it to a `<video>` |
| `start`, `stop`, `mute`, `sendText`, `sendAgentInput` | What you can do. See [Start, stop, mute and type](sessions-control) |
| `session` | The whole [session](sessions), for everything else |

## With Next.js

Widgets need a browser. Put `"use client"` at the top of the file that uses one.
