## Use your colour

One colour is enough. Everything else is chosen to fit:

```js
mountVoiceButton({ flowKey: "YOUR_FLOW_KEY", colors: { primary: "#072a31" } });
```

## Settings

@set theme | Light or dark | `"auto"`, `"light"` or `"dark"` | `"auto"` | `auto` follows the visitor’s device.
If your site is always light, choose `"light"`. Otherwise people with a dark phone get a dark widget on a light page.
@set colors | Colours | names with colours | the VoxioAgents defaults | Change one or all of these.

| Name | Where you see it |
|---|---|
| `primary` | The button and the ring |
| `onPrimary` | Words and pictures on top of `primary` |
| `surface` | The background of panels |
| `text` | Normal words |
| `danger` | The button to hang up, and errors |
@set radius | Corners | a CSS size, such as `"24px"` | `16px` | How round panels are.
@set fontFamily | Letters | a font’s name | the system’s own | Use the same as your site.

> Check that people can read `onPrimary` on `primary`. White words on yellow are hard to see. Dark ones are fine.

## Change it with CSS

The same values are CSS variables, so you can set them in your own stylesheet:

```css
voxio-voice-button, voxio-avatar {
  --voxio-primary: #072a31;
  --voxio-on-primary: #ffffff;
  --voxio-radius: 24px;
}
```

| Variable | What it is | Usual value |
|---|---|---|
| `--voxio-primary` | Main colour | `#4f46e5` |
| `--voxio-on-primary` | On top of it | white |
| `--voxio-surface` | Panels | depends on the theme |
| `--voxio-text` | Words | depends on the theme |
| `--voxio-muted` | Quieter words | depends on the theme |
| `--voxio-danger` | Hang up and errors | a red |
| `--voxio-radius` | Corners | `16px` |
| `--voxio-font` | Letters | the system’s own |
| `--voxio-size` | Size of the button | `64px` |
| `--voxio-level` | How loud the voice is now, from 0 to 1 | changes by itself |

`--voxio-level` lets you make something move with the voice.

## Style the parts

The widget keeps its inside apart from your page, so your CSS can’t break it. To reach a part on purpose, use its name:

```css
voxio-voice-button::part(button) { box-shadow: none; }
```

On the voice button they are `root`, `button`, `icon`, `label`, `mute`, `status` and `tooltip`. On the face window they are `panel`, `stage`, `video`, `self-video`, `title`, `controls`, `button`, `mute`, `pip` and `status`.
