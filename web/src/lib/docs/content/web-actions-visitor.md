The visitor and the agent share one page. What if the visitor clicks or types while the agent is working? Usually the visitor should win. You can choose how.

```js
webActions: { onUserInput: "wait" }
```

## Settings

@set onUserInput | When the visitor acts too | a mode, or details | `"wait"` | What the agent does.

| Mode | What happens |
|---|---|
| `wait` | It pauses, and goes on when the visitor is still |
| `ask` | It pauses and asks “Carry on?” |
| `stop` | It stops, as if the visitor had pressed stop |
| `ignore` | It goes on as if nothing happened |
| `focused` | Visitors can scroll and click elsewhere. If they touch the thing it is using, it asks. If they scroll that thing out of view, it waits |
| `hard-focused` | Like `focused`, but it doesn’t wait when they scroll away |
| `isolated` | Visitors can use the page, but not the thing it is using. With `fullControl`, the whole page is locked until it is finished |

Start with `wait`. The last three suit long jobs and guided tours. The stop button and the Esc key always work.

For more control, give details:

```js
onUserInput: { mode: "wait", waitMs: 2500, events: ["click", "key"] }
```

@set onUserInput.mode | Which of the modes | a mode | `"wait"` | One from the table.
@set waitMs | How long to wait | milliseconds | `1500` | After the visitor’s last click or key.
@set maxWaitMs | But not longer than | milliseconds | no limit | For visitors who keep moving around the page.
@set onUserInput.events | What counts | `click`, `scroll`, `key`, `touch` | all of them | Leave out `scroll` if people like to read while it works.
@set ignoreInside | Where it doesn’t count | a CSS selector | none | For example `"#basket"`, if visitors should be able to use the basket meanwhile.
@set fullControl | Lock the whole page | `true` or `false` | `false` | Only with `isolated`. The visitor can’t click, type or scroll while the agent works. Stop and Esc still work.
@set decide | Decide yourself | a function | not used | Called for each click or key, with what the visitor did and what the agent is doing. Return a mode, or nothing to use the normal one.
