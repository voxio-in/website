Does a voice agent really help your visitors? Show it to half of them, and compare that half with the other.

## Set it up

```html
<script src="https://cdn.jsdelivr.net/npm/voxioagent@{version}/dist/voxio.js"
        data-flow-key="YOUR_FLOW_KEY"
        data-split="50"
        defer></script>
```

@set split | How many see it | `0` to `100` | everyone | The share of visitors who get the widget, in percent.

Each visitor is put in a group on their first visit, and stays in it:

| Group | What they see |
|---|---|
| `guide` | Your page with the widget |
| `control` | Your page without it |

## Compare the two

The group is passed to whatever you already use:

| Where | How |
|---|---|
| Google Analytics or Tag Manager | An event called `voxio_group` in the `dataLayer` |
| Your forms | A hidden field named `voxio_group` is filled in for you |
| Your own code | `window.VoxioAgents.group`, or the event `voxio:group` on the document |

```html
<form>
  <input type="hidden" name="voxio_group">
  …
</form>
```

Now every order or request says which group it came from.

## Read the result fairly

- Choose what you count before you start, such as finished bookings.
- Wait until each group has had a few hundred visitors. With fewer, chance decides.
- Don’t change the page in the meantime.
