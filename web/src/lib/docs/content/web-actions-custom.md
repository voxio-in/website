Some things only your site can do: add to the basket, open the calendar, change the size of a shirt. Give the action a name and write what it does.

## Add one

```js
mountVoiceButton({
  flowKey: "YOUR_FLOW_KEY",
  webActions: {
    handlers: {
      add_to_cart: async (action) => {
        await cart.add(action.value);
        return "ok";
      },
    },
  },
});
```

Then tell the agent about it, in the instructions of its [Use the website](steps-guide-on-website) step:

```text Instructions
You can use the action add_to_cart. Put the product's code in value.
```

@talk
Visitor: I’ll take the blue one.
Note: The agent sends add_to_cart with value “TSHIRT-BLUE”
Agent: It’s in your basket.

## Say how it went

Whatever you return goes back to the agent:

| Return | The agent knows |
|---|---|
| `"ok"` | It worked |
| `"error"` | It didn’t |
| `{ status: "error", reason: "not_found" }` | It didn’t, and why. The reasons are in [this list](web-actions-list#when-it-cant) |

Always return something. If your function returns nothing, or throws an error, the agent thinks it failed.

## Settings

@set handlers | Your actions | names with functions | none | Use the name of one of [ours](web-actions-list) to replace it.

Your function gets two things: the action, and some helpers:

| Helper | What it does |
|---|---|
| `ctx.show(element, ms)` | Moves the cursor to it and rings it for that long |
| `ctx.ripple()` | Shows a press where the cursor is |
| `ctx.confirm(text)` | Asks the visitor, and waits for a yes or no |
| `ctx.gate` | Your [safety settings](web-actions-safety), to follow them in your action too |
| `ctx.untilQuiet()` | Waits until the agent has finished speaking |
| `ctx.expectPageLoad()` | Says that a new page is coming, so the call continues there |
| `ctx.root` | The part of the page the agent may use |
| `ctx.findTimeoutMs` | How long to look for things, usually `4000` |
| `ctx.onSlow` | Call it when looking takes longer than a moment |
| `ctx.slowFindTimeoutMs` | How long to go on looking after that |
| `ctx.actionId` | The id of this action |

`show`, `ripple` and `confirm` are missing when you turned the [overlay](web-actions-looks) off, so write `ctx.show?.(…)`.

```js
handlers: {
  cancel_visit: async (action, ctx) => {
    if (!(await ctx.confirm?.("Cancel your visit on Monday?"))) return { status: "error", reason: "declined" };
    await api.cancel(action.value);
    return "ok";
  },
}
```

## Do it all yourself

To handle every action in your own way, turn ours off and listen:

```js
const session = createSession({ flowKey: "YOUR_FLOW_KEY", webActions: false });

session.on("webAction", async (message, ack) => {
  await myRunner(message);
  ack("ok");
});
```

`message` holds the action, its `id` and `turn_id`, the turn it belongs to. Always call `ack`. The agent waits for it before it goes on.
