AI models can say things that sound right and aren’t. Checking the facts compares what the agent is about to say with what it was really given: your instructions, your documents and the web page in front of the visitor.

@talk
Caller: Do you do home visits?
Note: Nothing it was given mentions home visits
Agent: I’m not sure about home visits. Shall I have the clinic call you back?

## Settings

@set grounding | Check what it says | `off`, `log` or `enforce` | `log` | What to do with a claim that isn’t backed by anything it was given.

| Value | What happens |
|---|---|
| `off` | No checks |
| `log` | The agent says it anyway, and it is written down for you to look at |
| `enforce` | The claim is held back |

```js
runtime: { grounding: "enforce" }
```

Run with `log` for a few days and look at what would have been stopped. Then change to `enforce`.
@set speech-allow | Contact details it may say | a list | none | Phone numbers, websites and email addresses the agent may read out on a web call.
Web pages can hold numbers that aren’t yours, such as one in a review or an advert. The agent doesn’t read those out unless they are in this list:
```js
runtime: { "speech-allow": ["+91 98765 43210", "sunrisedental.in", "hello@sunrisedental.in"] }
```

## The best protection comes first

No check replaces good instructions. Write the real prices and times, and add this line: “If it isn’t in these instructions, say you don’t know and offer a call back.”
