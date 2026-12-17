Every word on a widget can be changed: to your own style, or to another language. This is about the buttons. What the agent speaks is set in [Listening](voice-listening) and [Speaking](voice-speaking).

## Switch to Hindi

```js
mountVoiceButton({ flowKey: "YOUR_FLOW_KEY", locale: "hi" });
```

## Change some words

```js
strings: {
  start: "Talk to the clinic",
  listening: "Go ahead, I’m listening",
  stop: "Hang up",
}
```

Anything you leave out keeps its usual text. For a language we don’t have, write all of them.

## Settings

@set locale | Language | `"en"` or `"hi"` | the page’s language, else English | The language of the buttons.
@set strings | Your own words | names with texts | the language’s own | Any of the names below.

| Name | Where you see it |
|---|---|
| `start`, `stop`, `retry` | Begin, end and try again |
| `connecting`, `reconnecting`, `listening`, `speaking`, `muted`, `ended` | What is happening |
| `mute`, `unmute` | The mute button |
| `holdToTalk`, `tapToTalk`, `talking`, `sending` | [Hold to talk](push-to-talk) |
| `consent`, `consentAccept`, `consentCancel` | The [notice](customising-consent) before a call |
| `typeMessage`, `send` | The box to type in |
| `pictureInPicture` | The button that pops out the face |
| `present`, `guiding`, `finding`, `waiting`, `yes`, `confirmStep`, `stopActions`, `carryOn` | When the agent [uses the page](web-actions) |
| `errors` | One text for each [error](errors-browser), under its code |

From code, `locales` from `voxioagent/widget` holds our texts in both languages, and `resolveStrings("hi", { start: "…" })` gives you all of them with yours put in.

```js
strings: { errors: { "mic-denied": "Please allow the microphone, then try again." } }
```
