The agent works in front of the visitor, on their own screen. These rules protect them.

## What always stays with the visitor

Logging in, passwords, one-time codes, PINs, card numbers and “I am not a robot” checks. The agent says what is needed and waits while the visitor does it. No setting changes this.

## What it asks about first

Buttons that cost money, send something or can’t be undone, such as “Pay”, “Submit” or “Delete”. Nothing happens before a yes.

@talk
Agent: That’s a cleaning on Monday at 3, for 1,200 rupees. Shall I place the order?
Visitor: Yes, go ahead.
Note: Only now the agent presses “Place order”

## What it refuses

Things that are hidden, covered by something else, or that say one thing and do another. These can be tricks. The agent leaves them alone and tells the visitor.

## Settings

These go in `webActions.gate`.

@set gate.mode | How careful | `"native"` or `"helper"` | `"native"` | `helper` is stricter. Payments are left to the visitor, and everything else that can’t be undone needs a press of Yes.
Use `helper` if you put the agent on a site that isn’t yours.
@set gate.confirm | How people say yes | `"voice"` or `"tap"` | `"voice"` | With `voice`, the agent asks and the visitor answers. With `tap`, the bar shows a Yes button and they must press it.
Choose `tap` for larger amounts of money.
@set gate.off | Ask about nothing | `true` or `false` | `false` | Only for a test page. Passwords still stay with the visitor.

```js
webActions: { gate: { mode: "native", confirm: "tap" } }
```

## Keep a part of the page out

Put `data-voxio-ignore` on anything the agent should neither see nor touch:

```html
<section data-voxio-ignore> … </section>
```

More about this in [What it can see](web-actions-sees).
