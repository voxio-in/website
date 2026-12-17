A call doesn’t stop when the visitor opens another page of your site. The new page picks it up, and the agent goes on talking.

## What you need to do

Put the widget on every page. That is all. The script in your site’s footer does it.

## What happens

| The visitor… | The call… |
|---|---|
| Clicks a link on your site | Continues on the new page |
| Reloads | Continues |
| Opens a second tab of your site | Follows them to the tab they look at |
| Goes from `www.example.com` to `shop.example.com` | Continues, if the widget is there too |
| Goes to another website | Waits, and ends if they don’t come back in [time](sessions-resume) |

The call moves to another tab only after the visitor has stayed there for a moment, so a quick look at another tab doesn’t move it.

## While a page loads

When the agent opens a page for the visitor, it can say something instead of being silent. These belong to the agent. In code they go in `runtime`.

@set page-loading | While a page loads | names with values | “The page is loading.” after 3 seconds | What to say if a page is slow.
```js
"page-loading": { text: "One second, it's opening.", after: 2, repeat: 0, max: 10 }
```

| Value | What it means |
|---|---|
| `text` | What to say. Leave it empty to say nothing |
| `after` | Seconds to wait before saying it |
| `repeat` | Say it again every so many seconds. `0` is once |
| `max` | Stop waiting after this many seconds, and go on with what is there |
@set page-reading | When the page has loaded | `{ text }` | “Let me read the page.” | What to say while it looks at the new page. Leave it empty to say nothing.

## In an app that doesn’t reload

React, Vue and similar apps change the page without loading it again. The call isn’t touched, as long as the widget isn’t removed. Put it in your layout, not on a single page.
