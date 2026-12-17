## Choose the place

```js
mountVoiceButton({
  flowKey: "YOUR_FLOW_KEY",
  placement: "bottom-left",
  offset: { x: 24, y: 80 },
});
```

## Show it later

A widget that appears when people need it is less of a bother. This one waits until someone has read half of the pricing page:

```js
showWhen: { urlMatch: "/pricing", scrollDepth: 0.5 }
```

## Settings

@set placement | Where it sits | a place’s name | `"bottom-right"` | `bottom-right`, `bottom-left`, `top-right`, `top-left`, `bottom-center` or `inline`.
`inline` puts it where its element is in your page, not over it.
@set offset | Distance from the edge | `{ x, y }` in pixels | `20` each, `16` on phones | Raise `y` if it covers a cookie notice or a bar at the bottom.
@set zIndex | What it is on top of | a number | `2147483000` | Lower it if something of yours should cover the widget.
@set mobile | Different on phones | `{ placement, offset }` | the same as on a computer | Used on screens up to 640 pixels wide.
@set showWhen | Show it later | one or more rules | straight away | All the rules you give must be true.

| Rule | Shows it when |
|---|---|
| `scrollDepth` | The visitor has gone this far down. `0.5` is halfway |
| `afterSeconds` | This many seconds have passed |
| `urlMatch` | The address contains this text. It can also be a regular expression, or a function that says yes or no |
@set draggable | Let people move it | `true`, or `{ snap, remember }` | `false` | Visitors can drag it out of the way.
`snap` moves it to the nearest side. `remember` puts it in the same place on their next visit. Both are on when you write `true`.
