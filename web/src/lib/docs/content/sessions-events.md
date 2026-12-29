Events tell your page what is happening, so you can draw it.

```js
session.on("state", (state) => { document.body.dataset.call = state; });
session.on("ended", ({ reason, seconds }) => console.log(reason, seconds));
```

`on` gives back a function. Call it to stop listening.

## The call

@set state | What is happening | gives you the state | – | See [the life of a call](sessions#the-life-of-a-call).
@set error | Something went wrong | gives you an error | – | It has a `code` and a `message`. See [Errors in the browser](errors-browser).
@set ended | The call is over | gives you `reason`, `seconds` and `sessionId` | – | `reason` is `user` (the visitor), `remote` (the agent) or `error`.
@set connectTiming | How long connecting took | gives you `steps`, `path` and `resumed` | – | Useful for finding out why a start feels slow. `path` is `direct` or `relay`.
@set mute | Muted or not | gives you `true` or `false` | – | Also when the widget’s own button was used.
@set talk | The talk button | gives you `idle`, `open`, `closing` or `off` | – | `open` while it is held, `closing` while the last words are taken. See [Hold to talk](push-to-talk).
@set resumed | The call was continued | gives you the `sessionId` | – | After a reload or a lost connection. Don’t greet the visitor again.
@set resumeFailed | It couldn’t be continued | – | – | Usually too much time has passed. A new call has started instead.

## What is said

@set reply | What the agent is saying | gives you `text`, `final` and `interrupted` | – | Use it for captions. It comes again and again while the sentence grows. `final` means the reply is finished, `interrupted` that the visitor cut it off.
@set transcript | What the visitor said | gives you `text` | – | Only if the workflow sends it.
Add a [Say](steps-say) step with `"variables": ["user_input"]` beside the AI step. It is not spoken, because it isn’t called `speak`.
@set agent | Everything the agent sends | gives you the values | – | Also your own names, such as a score or a stage.
```js
session.on("agent", (data) => { if (data.stage === "booked") showConfetti(); });
```
@set inputRequest | It waits for something | gives you a `key` | – | The name to use in [sendAgentInput](sessions-control#send-data-to-the-agent).
@set usage | How much AI was used | gives you numbers | – | VoxioAgents now keeps these on the server, so you will rarely see this event. Use [Minutes and tokens used](sessions-usage).
@set message | Any message at all | gives you the raw message | – | For things we haven’t made an event for.

## Sound and picture

@set level | How loud it is | gives you `user` and `agent` | – | Each from 0 to 1, about 20 times a second. Use it only to draw.
@set agentAudio | The agent’s sound is here | gives you a stream | – | It already plays. You only need this to change the sound.
@set agentVideo | The agent’s picture is here | gives you a stream | – | Put it in a `<video>`.
@set agentVideoReady | The picture is showing | gives you `ms` and `smooth` | – | Hide your still picture now.
@set screenShare | The screen is shared or not | gives you `true` or `false` | – | Also when the visitor stops it in the browser’s own bar.

## The page

@set webAction | The agent wants to do something | gives you the action and a reply function | – | See [Your own actions](web-actions-custom).
@set webActionResult | It did it, or not | gives you the result | – | With the reason if it failed. See [What it can do](web-actions-list).
@set webActionsStopped | The visitor stopped it | – | – | They pressed stop on the bar.
