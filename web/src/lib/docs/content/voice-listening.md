Before the agent can answer, the caller’s voice has to become written words. A listening provider does that. If it hears “Tuesday” as “today”, the best AI in the world gives the wrong answer, so this choice matters.

## Which one should I choose?

| Your callers speak | Choose |
|---|---|
| English, or English with an Indian accent | [Deepgram Nova](voice-listening-deepgram) |
| English, and you want the quickest replies | [Deepgram Flux](voice-listening-deepgram-flux) |
| Hindi and English mixed, or they switch language in a call | [Soniox](voice-listening-soniox) |
| Tamil, Telugu, Bengali, Marathi or another Indian language | [Sarvam](voice-listening-sarvam) |

## Set it

1. Open the agent’s **Voice** tab and choose **Listening**.
2. Pick the provider, then the model and the language your callers really speak.
3. Press **Save**, then read a few names and numbers to it in the **Test** tab.

In code, one object holds the provider and its settings:

```js
await voxio.flows.update("YOUR_FLOW_KEY", {
  stt: { service: "deepgram-streaming", model: "nova-3", language: "en-IN" },
});
```

## Settings

@set service | Who does the listening | `deepgram-streaming`, `soniox` or `sarvam` | required | The provider. Each has its own settings, on its own page.
Deepgram Nova and Deepgram Flux share the service `deepgram-streaming`. The model decides which of the two you get.
@set model | Which model | a model’s name | required | Pick one from the provider’s page.

You never set the sound format. VoxioAgents picks the right one for a phone or a browser.

## Words it should never mishear

Names of people, streets and products are hard, because the provider has never heard them. Give it a list. The dashboard calls it **Boost words**. In code it is `keyterm`:

```js
stt: { service: "deepgram-streaming", model: "nova-3", language: "en-IN",
       keyterm: ["Sunrise Dental", "Dr. Raghunathan", "Invisalign"] }
```

Add only the words it gets wrong. Twenty good ones help more than two hundred. This works with Deepgram and Soniox. Sarvam does not use it.

## When it mishears

| What happens | Try |
|---|---|
| Names come out wrong | Add them to the boost words |
| It writes the wrong language | Set the language instead of leaving it open |
| It hears the television | [Background noise](voice-cleanup) |
| It cuts people off in the middle of a sentence | [Who speaks when](turn-taking-who) |

## In this section

@pages
