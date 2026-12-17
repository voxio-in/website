Before the microphone opens, the widget can show a short notice with two buttons. It is off until you turn it on, so decide this before you go live.

```js
mountVoiceButton({ flowKey: "YOUR_FLOW_KEY", consent: true });
```

@talk
Note: The notice: “This call may be recorded to improve our service.” with the buttons Accept and Cancel
Note: The visitor accepts, and the browser asks for the microphone
Agent: Good morning, Sunrise Dental!

## Settings

@set consent | The notice | `true`, `false` or your own text | `false` | `true` shows our text. Your own text says exactly what people agree to.
```js
consent: "This call is recorded and kept for 30 days. See our privacy page."
```
Without a notice, the browser still asks for the microphone, because no website can skip that.

The visitor is asked once. If the call [continues on the next page](sessions-pages), they aren’t asked again.

>! Many countries require you to tell people before you record them. If you don’t use the notice, tell them in another way, for example in the agent’s first sentence. Ask a lawyer what applies to you.

To not record at all, see [Recordings](recordings).
