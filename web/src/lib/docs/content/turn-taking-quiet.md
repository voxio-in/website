Someone puts the phone down to look for a letter, or the line has a problem. After a few seconds the agent can ask if they are still there.

@talk
Agent: What is your date of birth?
Note: Eight seconds of silence
Agent: Are you still there?
Caller: Yes, sorry, one moment.

## Turn it on

In the dashboard: **Behaviour**, then **Nudge when the caller goes quiet**. In code, send all the values together:

```js
runtime: {
  "inactivity": true,
  "inactivity-metadata": {
    "time-period": 8,
    "max-times": 3,
    "inactivity-type": "static",
    "message": "Are you still there?",
    "interruption-type": "full",
    "interruption-metadata": {},
  },
}
```

## Settings

@set inactivity | Nudge when the caller goes quiet | `true` or `false` | `false` | Turns it on.
@set inactivity-metadata | The nudge | names with values | required when it is on | What to say and how often. It holds the settings below.
@set time-period | After this much quiet | seconds | `8` in the dashboard | Inside `inactivity-metadata`.
People need five seconds just to find a pen. Less than that feels impatient.
@set max-times | At most | a number | `3` in the dashboard | Inside `inactivity-metadata`. How many times it asks before it stops asking.
@set inactivity-type | One line or several | `static` or `dynamic` | `static` in the dashboard | Inside `inactivity-metadata`.
With `static`, `message` is one sentence. With `dynamic`, it is a list, and each nudge says the next one:
```js
"inactivity-type": "dynamic",
"message": ["Are you still there?", "I can wait, take your time.", "I'll be here if you call again."]
```
@set message | What to say | text, or a list | “Are you still there?” in the dashboard | Inside `inactivity-metadata`. Use the language of your callers.
@set interruption-type | If the caller talks over it | one of the six ways | `full` in the dashboard | Inside `inactivity-metadata`. See [Interruptions](turn-taking-interruptions).
@set interruption-metadata | Details of that rule | names with values | `{}` | Inside `inactivity-metadata`. Seconds or words, if the rule needs them.

Nudges don’t end the call. After the last one, the agent waits quietly.
