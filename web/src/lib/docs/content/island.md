A slim bar at the edge of the page. It shows when the agent is listening, what it is doing on the page, and asks for a yes when it needs one. It opens when there is something to say and closes again.

## When you get it

- On every voice button where you didn’t ask for `launcher: "button"`.
- Whenever the agent [uses your website](web-actions), so visitors can always see and stop what it does.

## What it shows

| Form | When |
|---|---|
| Listening | The visitor can speak |
| Heard | For a moment, what the visitor said |
| Thinking | The agent is working out an answer |
| Speaking | The agent talks |
| Working | It is doing something on the page, with the name of the step |
| Asking | It needs a yes or a no |
| Done | The step is finished |
| Open | The visitor clicked it: the steps, the talk and a box to type in |

## Change it

Its settings go in `webActions.island`:

```js
mountVoiceButton({
  flowKey: "YOUR_FLOW_KEY",
  webActions: {
    island: {
      anchor: "bottom-right",
      suggestions: ["What does a check-up cost?", "Book a visit"],
    },
  },
});
```

## Settings

@set anchor | Where it rests | one of eight places | `"bottom"` | `bottom`, `bottom-right`, `right`, `top-right`, `top`, `top-left`, `left` or `bottom-left`.
@set island.draggable | Let people move it | `true` or `false` | `true` | It snaps to the nearest of the eight places.
@set island.captions | Show the words | `true` or `false` | `true` | Writes what is said inside the bar.
@set suggestions | Things to ask | a list of sentences | none | Shown when the visitor has been quiet for a while. They can click one to ask it. Three short ones work best.
@set typing | Let people type | `true` or `false` | `true` | A box to write in when the bar is open.
@set history | Keep the talk | `true` or `false` | `true` | Shows what was said and done so far, also after moving to another page.
@set quiet | Show less | `true` or `false` | `false` | Shows it only while the agent works, asks something, or has just finished.
@set docked | Hang from the top | `true` or `false` | `false` | A small tab at the top edge of the window, until the visitor drags it away.
@set variant | Its form | `"island"` or `"pill"` | `"island"` | `"pill"` is quieter: white, one row, and it only grows for a question.
@set island.theme | Light or dark | `"dark"`, `"light"` or `"auto"` | `"dark"` | `auto` follows the visitor’s device.
@set island.labels | Its words | names with texts | English or Hindi | Change any word it shows. The names are below.

Its words are: `listening`, `speaking`, `thinking`, `working`, `connecting`, `waiting`, `muted`, `done`, `failed`, `mute`, `unmute`, `stop`, `yes`, `expand`, `collapse`, `tucked`, `move`, `region`, `steps`, `history`, `clear`, `copy`, `copied`, `you`, `agent`, `asked`, `declined`, `reconnecting`, `resuming`, `reading`, `type`, `typePlaceholder`, `send`, `tryAsking`, `learning`, `learningPages`, `learningLeft`, `learned` and `start`.

```js
island: { labels: { waiting: "Is this okay?", agent: "Asha" } }
```
