The agent finds and uses things on a page with these small functions. You can use them too, for a test or for [your own actions](web-actions-custom). All of them come from `voxioagent/client`.

```js
import { builtInHandlers, find, performAction } from "voxioagent/client";

const hit = await find(document.body, { target: "Book a visit" }, "click");
await performAction({ action: "click", target: "Book a visit" }, { root: document.body }, builtInHandlers);
```

## Find something

| Function | What it does |
|---|---|
| `find(root, { target, within }, kind, options)` | Finds the best match by its words, and waits for it if it isn’t there yet |
| `locate(root, query, kind, waitMs)` | The same, but only gives back the element |
| `nearest(root, target, kind, n)` | The closest names, for “did you mean…?” |
| `nameOf(element)` | The name the agent uses for something |
| `score(name, target)` | How well two names fit. Higher is better |
| `deepQueryAll(root, selector)` | Like `querySelectorAll`, and also looks inside web components |
| `crossOriginFrame(root, target)` | Is it in a part that belongs to another site? |

`kind` is `"click"` for things to press, `"control"` for fields, and `"look"` for anything that can be pointed at.

@set waitMs | How long to wait | milliseconds | `4000` | For things that appear after a moment.
@set onSlow | It is taking long | a function | none | Called once after a second and a half. For example, to show a message.
@set slowWaitMs | How long to wait after that | milliseconds | the same as `waitMs` | Give a slow page more time once you know it is slow.

## Do something

| Function | What it does |
|---|---|
| `runAction(action, ctx, handlers)` | Does one [action](web-actions-list) and tells you how it went, with the reason if it failed |
| `performAction(action, ctx, handlers)` | The same, but only says `"ok"` or `"error"` |
| `builtInHandlers` | Our actions by name, to use inside your own |
| `undoLastFill()` | Puts back the last field that was filled in |
| `WebActionRunner` | Does the actions of a whole call, one by one |

## Check if it is safe

| Function | What it does |
|---|---|
| `classify(element, "click")` | What kind of thing is it: a payment, a password, something that can’t be undone? |
| `decide(element, "click", gate)` | May it be done, must the visitor be asked, or must they do it? |
| `suspicious(element)` | Is it hidden, covered, or not what it says? |
| `isRisky(name)` | Does the name sound risky, like “Pay now”? |
| `RISKY_PHRASES` | The words it looks for |

## Show something

| Name | What it does |
|---|---|
| `WebActionOverlay` | The cursor and the ring |
| `Island` | The [bar](island) |
| `forgetCursor()` | Forgets where the cursor was on the last page |
| `DEFAULT_OVERLAY_LABELS`, `DEFAULT_ISLAND_LABELS` | The usual words |
| `ISLAND_ANCHORS` | The eight places for the bar |

## Other small things

| Name | What it does |
|---|---|
| `takeSnapshot(root)` | The [description](web-actions-sees) of the page |
| `pageUrl(location)` | The page’s address, as it is sent |
| `cleanAgentText(text)` | Takes voice cues and marks out of a reply |
| `logger`, `setDebug(true)` | Writes what happens to the console |
| `Emitter` | The small class behind `on` and `off` |
| `authHeaders(…)` | The headers with your flow key |
| `checkEndpoint(url)`, `resolveEndpoint(service, options)` | Check and work out [addresses](environments) |
