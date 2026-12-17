One agent can behave a little differently on each call: know the caller’s name, speak another language or use another voice. You don’t need a second agent for that. Send the changes with the call. They are called `customs` in code, and they last for that call only.

## An example

Sunrise Dental reminds Priya about her visit. The agent is the same for everyone, but the name and time are new on every call:

```js
await voxio.calls.place({
  from: "+911234567890",
  to: "+919876543210",
  customs: {
    variables: {
      customer_name: { default: "Priya" },
      visit_time: { default: "Saturday at 11" },
    },
  },
});
```

@talk
Agent: Hello Priya, this is Sunrise Dental. Your visit is on Saturday at 11. Can you still make it?

## Where you can send it

| Where | How |
|---|---|
| The voice button, the face window, your own screen | the `customs` option |
| A phone call | `customs` in [Call someone](phone-calls) |
| A text conversation | `customs` when you [start it](http-text) |

## What you can change

@set customs.variables | What it knows | names with a `default` | the workflow’s own values | Give the agent facts about this person.
It is written like in the workflow: `default` is what the variable holds when the call starts.
Every name must be declared in the workflow’s [variables](workflows-values), or the call is refused. This catches spelling mistakes before anyone hears them.
@set customs.nodes | One step’s settings | steps by name | the workflow’s own steps | Change a step for this call, such as its greeting or prompt.
```js
customs: {
  nodes: {
    greeting: { parameters: { out_dict: { speak: "Welcome back, Priya!" } } },
  },
}
```
You can also add a step. A new step needs its `type`, its `input_variables` and a `next`.
@set customs.start_node | Where to begin | name of a step | the workflow’s first step | Skip the greeting for someone who is already talking to you.
@set customs.tts | How it sounds | speaking settings | the agent’s voice | Change the voice, the speed or the language.
```js
customs: { tts: { voice: "priya", language: "hi-IN" } }
```
To use another provider, also send its `service`, with that provider’s own settings.
@set customs.stt | How it hears | listening settings | the agent’s listening | Change the language, or add names it should expect.
```js
customs: { stt: { keyterm: ["Priya Raghunathan"] } }
```
@set customs.webhook-url | Where messages go | a web address | the agent’s own | Send this call’s webhooks somewhere else.

Any [behaviour setting](turn-taking) can be sent too, under its own name:

```js
customs: { "vad-threshold": 0.7, "push-to-talk": true }
```

## How changes are combined

Groups of settings are combined: if you send only `tts.voice`, the speed and language stay as they were. Single values and lists are replaced completely.

If a name is wrong, the call is refused and the error tells you exactly which one, for example `customs.tts.voise`.

> Customs sent from a web page can be read and changed by the visitor. Don’t put prices or rules there that they shouldn’t be able to change.
