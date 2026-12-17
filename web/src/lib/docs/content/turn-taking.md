In a good phone call nobody thinks about who speaks when. These settings are for that. They decide when the agent answers, what it does when it is interrupted, and what happens in a silence.

## Find your problem

| Callers say | Read |
|---|---|
| “It keeps cutting me off” | [Who speaks when](turn-taking-who) |
| “It takes too long to answer” | [Answer sooner](turn-taking-faster) |
| “It stops when I say hmm” | [Interruptions](turn-taking-interruptions#ignore-words) |
| “It goes on and on” | [When it talks too much](turn-taking-dominance) |
| “It just went silent” | [When the caller goes quiet](turn-taking-quiet) |
| “It told me something wrong” | [Keep it to the facts](grounding) |
| “It reacts to noise” | [Cleaner sound and text](voice-cleanup) |

## Change a setting

In the dashboard, open the agent’s **Behaviour** tab, change it and save. In code, these settings go in `runtime`:

```js
await voxio.flows.update("YOUR_FLOW_KEY", {
  runtime: {
    "process-type": "speech-native",
    "warmup-agent": true,
  },
});
```

The next call uses them. To try a setting on one call only, use **Settings for this test** in the Test tab, or send it as [customs](customs).

> Change one thing at a time and call again. With two changes, you can’t tell which one helped.

## In this section

@pages
