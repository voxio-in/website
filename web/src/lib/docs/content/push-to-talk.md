The visitor holds a button, talks, and lets go. The agent never has to guess when they are finished. Background noise doesn’t matter, and they can think as long as they like while holding.

It works on websites only. A phone has no button to hold.

## When to use it

- Loud places: a shop floor, a workshop, a train.
- Long answers: a practice interview, a spoken essay.
- People who need time, such as someone speaking a new language.

## Turn it on

In the dashboard: **Behaviour**, then **Hold to talk**. The button on your site changes by itself. Visitors can hold it, or hold the space bar.

From a page, for this widget only:

```js
mountVoiceButton({ flowKey: "YOUR_FLOW_KEY", pushToTalk: true });
```

## Settings

The first five belong to the agent. In code they go in `runtime`.

@set push-to-talk | Hold to talk | `true` or `false` | `false` | Only listen while the button is held.
While it is on, [who speaks when](turn-taking-who) is always `stt-native`, and early replies are off.
@set ptt-pre-roll-ms | Keep words just before the press | milliseconds | `300` | People often start talking as they press. This keeps that first moment. `0` turns it off.
@set ptt-post-roll-ms | Keep listening after letting go | milliseconds | `250` | People let go during the last word. This catches its end. `0` turns it off.
@set ptt-release-grace-ms | Wait for the last words | milliseconds | `400` | Time for the last words to be written down before the agent answers. `0` turns it off.
@set ptt-max-hold-s | Longest hold | seconds | `120` | Lets go by itself after this long, in case a key gets stuck. `0` means no limit.

The next two belong to the widget:

@set talkKey | The key to hold | a key’s name, or `false` | `"Space"` | Which key works like the button. `false` means no key.
It is ignored while the visitor is typing in a box.
@set talkToggle | Press once instead of holding | `true` or `false` | `false` | Press to start, press again to stop. Easier for long answers, and for people who can’t hold a button down.

In a page, the same times can be sent as `pushToTalk: { preRollMs, postRollMs, releaseGraceMs, maxHoldS }`.

@set preRollMs | Same as `ptt-pre-roll-ms` | milliseconds | `300` | Inside the widget’s `pushToTalk`.
@set postRollMs | Same as `ptt-post-roll-ms` | milliseconds | `250` | Inside the widget’s `pushToTalk`.
@set releaseGraceMs | Same as `ptt-release-grace-ms` | milliseconds | `400` | Inside the widget’s `pushToTalk`.
@set maxHoldS | Same as `ptt-max-hold-s` | seconds | `120` | Inside the widget’s `pushToTalk`.

## Make your own button

With [your own screen](sessions-control), call `session.talkStart()` when it is pressed and `session.talkEnd()` when it is let go.
