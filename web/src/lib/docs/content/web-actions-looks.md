Visitors should always see that the agent is doing something, and where. A cursor moves to each thing, a ring marks it, and a bar says what is happening.

```js
webActions: {
  cursorColor: "#f0b323",
  color: "#072a31",
  cursorHome: "widget",
}
```

## Settings

These go in `webActions`.

@set overlay | Show all of it | `true` or `false` | `true` | With `false`, things happen without a cursor, ring or bar. People find that strange, so we advise against it.
@set cursor | Show the cursor | `true` or `false` | `true` | The pointer that moves to each thing.
@set cursorColor | Colour of the cursor | a colour | the main colour | Choose one that stands out on your page.
@set color | Colour of the ring | a colour | the main colour | The line around the thing it works on.
@set cursorHome | Where it starts from | `"bar"`, `"widget"`, a point or an element | `"bar"` | `{ x, y }` is a point on the screen. `{ element, offsetX, offsetY }` is a place on something of yours.
@set cursorRest | Where it goes after | `"stay"` or `"home"` | `"stay"` | Stay at the last thing, or go back.
@set indicator | What says it is working | `"island"`, `"pill"`, `"glow"` or `"none"` | `"island"` | The [bar](island), a small label, a light around the page’s edge, or nothing.
@set webActions.position | Where that is | a place | the bottom | For the label. The bar has its own `anchor`.
@set webActions.island | The bar’s settings | names with values | – | See [The bar that shows what is happening](island).
@set stateColors | Colours for each moment | `{ present, guiding, asking }` | from the main colour | Here, working, and waiting for a yes.
@set webActions.labels | Its words | names with texts | English or Hindi | `guiding`, `present`, `finding`, `stop`, `carryOn`, `waiting`, `yes`, `confirm`, `thinking`, `muted`, `done`, `failed`, `mute` and `unmute`.
@set onTarget | Know what it works on | a function | none | Called with each thing before it is used. For example, to open a closed section of your page first.

Visitors who ask their device for less movement see the cursor appear at each place instead of travelling there.
