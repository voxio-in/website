Colours, place, words and permission work the same on the button and the face window. Learn them once and use them on both. The chat has [its own settings](chat#settings-of-the-window).

## The four most used

```js
mountVoiceButton({
  flowKey: "YOUR_FLOW_KEY",
  colors: { primary: "#072a31" },      // your colour
  placement: "bottom-left",            // which corner
  locale: "hi",                        // words in Hindi
  consent: "This call is recorded.",   // what people agree to first
});
```

@pages

## Settings

@set flowKey | Which agent | your flow key | required | See [Your keys](authentication).
@set hidden | Start hidden | `true` or `false` | `false` | Nothing is shown until you call `open()`.
@set captions | Show the words | `true` or `false` | `false` | Writes what the agent says. It helps in a loud room, and people who don’t hear well.
@set chatInput | Let people type | `true` or `false` | `false` | A box to type in during a voice call.
@set customStyles | Your own CSS | CSS text | none | For anything the other settings can’t do. See [Colours and theme](customising-theme#style-the-parts).
@set session | Use a call you made | a session | it makes its own | Give it one from [createSession](sessions), and the widget and your code share one call.

Everything in [Your own screen](sessions#settings) works on a widget too, such as `customs`, `media`, `resume` and `webActions`.
