If none of the widgets fit, build your own buttons and let us do the call. A **session** is one call. You start it, listen to what happens, and draw whatever you like.

## The smallest example

```html
<button id="talk">Talk to us</button>
<p id="words"></p>

<script type="module">
  import { createSession } from "https://cdn.jsdelivr.net/npm/voxioagent@{version}/dist/client.esm.js";

  const session = createSession({ flowKey: "YOUR_FLOW_KEY" });

  document.querySelector("#talk").onclick = () => session.start();

  session.on("state", (state) => console.log(state));
  session.on("reply", (reply) => { document.querySelector("#words").textContent = reply.text; });
</script>
```

The sound plays by itself. You only draw what people see.

> Start the call from a click. Browsers don’t let a page make sound or use the microphone before the visitor has done something.

## The life of a call

@path idle > connecting > *listening* > speaking > ended

| State | Meaning |
|---|---|
| `idle` | Not started |
| `connecting` | Starting |
| `listening` | The visitor can speak |
| `speaking` | The agent is talking |
| `ended` | Over |
| `error` | It failed. The `error` event says why |

## Settings

Give these to `createSession`. They also work on every widget.

@set flowKey | Which agent | your flow key | required | See [Your keys](authentication).
@set environment | Which VoxioAgents servers | `"gpu"` or `"standard"` | `"standard"` | See [Environments](environments).
@set endpoints | Your own addresses | names with addresses | from the environment | See [Environments](environments).
@set customs | Changes for this call | names with values | none | Give it the visitor’s name, or another voice. See [Change the agent for one call](customs).
@set sessionId | Carry on a conversation | a session’s id | a new one | For example one that started as a [chat](chat#from-typing-to-talking).
@set recording | Record the call | `true` or `false` | the agent’s own setting | See [Recordings](recordings).
@set media | What is sent and received | names with values | microphone only | See [Microphone, camera and screen](sessions-media).
@set microphone | Which microphone | a device’s id | the browser’s choice | See [Microphone, camera and screen](sessions-media).
@set participants | Who hears and sees whom | a list of people | worked out for you | See [Who sees and hears whom](sessions-participants).
@set pushToTalk | Hold to talk | `true`, or times | the agent’s own setting | See [Hold to talk](push-to-talk).
@set webActions | Use the page | `true`, `false` or settings | `true` | See [Let it use your website](web-actions).
@set resume | Continue after a reload | `true` or `false` | `true` | See [Continue a call later](sessions-resume).
@set resumeTimeout | For how long | seconds, up to `86400` | the agent’s own, else `30` | See [Continue a call later](sessions-resume).
@set keepCues | Keep voice cues | `true` or `false` | `false` | Leaves marks such as `[laughs]` in the text you get.
@set maxRetries | Try again after a drop | a number | `3` | How often it repairs a lost connection before giving up.
@set retryDelayMs | Wait before trying again | milliseconds | `1000` | Doubles each time: one second, two, four.
@set playoutBufferMs | Sound kept ready | milliseconds | the browser’s choice | A little more makes the voice smoother on a bad connection, and a bit later.
@set iceGatheringTimeoutMs | Time to find a connection | milliseconds | a sensible value | Only change it if our team asks you to.
@set debug | Show what is happening | `true` or `false` | `false` | Writes details in the browser’s console.
@set env | Replace parts of the browser | names with functions | the browser’s own | For tests. See [Testing your code](sessions-testing).

## In this section

@pages
