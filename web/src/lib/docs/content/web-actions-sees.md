To help on a page, the agent has to know what is on it. After each change, the widget sends a short description. It is text, not a picture.

## What is sent

```json
{
  "url": "/book?service=cleaning",
  "title": "Book a visit",
  "items": [
    { "label": "Service", "role": "select", "within": "Your visit" },
    { "label": "Phone number", "role": "textbox", "within": "About you" },
    { "label": "Book", "role": "button" }
  ],
  "text": [{ "text": "Open Saturday 10 to 2", "within": "Opening hours" }]
}
```

| Part | What it holds |
|---|---|
| `url`, `origin`, `site` | The address of the page |
| `title`, `breadcrumbs`, `landmarks` | Where the visitor is, and the parts of the page |
| `items` | The names of buttons, links and fields |
| `text` | Lines of text that can be seen |
| `types` | What kind of page it is, if your page says so |
| `ready` | Has it finished loading? |
| `truncated` | Was something left out because the page is long? |

At most 150 things and about 6 KB are sent.

## What is never sent

- What people typed in a text field.
- Passwords and card numbers.
- Things that are hidden.
- Parts you marked as private.

## What you might not expect

Three things can hold something a visitor entered:

- **Boxes that open a calendar or a list.** If your site draws its own, the agent is told what the box shows, such as “Sat 9 Jan”. It needs this to know what is already chosen.
- **The address.** A search such as `/doctors?q=knee` is sent with its search word. Names like `token`, `session` and `password`, and anything that looks like a key, are removed.
- **A summary your site shows.** If your page prints “Name: Priya” before the last step, that is text on the page like any other.

If one of these is private, hide that part.

## Hide a part

```html
<aside data-voxio-ignore>
  Balance: ₹12,430
</aside>
```

The agent doesn’t know this part exists. It can’t read it or click in it.

To hide the whole page, set `webActions: { snapshot: false }`. The agent can still talk, but it can’t help on the page.

## See it for yourself

```js
import { takeSnapshot } from "voxioagent/client";

console.log(takeSnapshot(document.body));
```

Run this on your most private page before you go live, and check that you are happy with every line.
