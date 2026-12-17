Each time the visitor speaks, the agent also looks at the newest picture from their camera or screen. Then it answers with both in mind.

## Set it up

In the dashboard, open the agent’s **Vision** tab, turn on looking at each question and describe what it should look for. In code, use `vision`:

```js
await voxio.flows.update("YOUR_FLOW_KEY", {
  vision: {
    service: "google-ai-studio",
    model: "gemini-2.5-flash",
    prompt: "Say what the person is holding and read any label on it.",
  },
});
```

What it sees is given to the AI step together with the visitor’s words.

## Settings

All of these go inside `vision`.

@set vision | Look once per question | names with values | off | Holds the settings below. The agent’s record calls it `vision_id`.
@set vision.service | Who does the looking | `google-ai-studio`, `google-vertex` or `groq` | required | The company that runs the model.
@set vision.model | Which model | a model’s name | required | `gemini-2.5-flash` for Google, `llama-4-scout` for Groq.
@set vision.input | What it gets | `frames-only` | `frames-only` | Still pictures. It is the only choice here.
@set vision.prompt | What to look for | text | none | What to describe in each picture.
“Read the error message on the screen” works better than “describe the picture”.
@set vision.system-prompt | How to behave | text | none | Rules for every picture, such as “Never describe what a person looks like.”
@set vision.screen-prompt | What to look for on a screen | text | `prompt` is used | Used instead of `prompt` when the visitor shares a screen.
@set vision.temperature | How varied the words are | `0` to `1` | `0.2` | Keep it low, so it says what is there.
@set vision.timeout | How long to look | seconds | `6` | After this the agent answers without the picture.
@set vision.thinking | Think before describing | `true` or `false` | `false` | Better with small text and charts, but slower.
@set vision.thinking-budget | How much thinking | a number of tokens | `1024` | Google only, and only with `thinking` on.
@set vision.max-tokens | Longest description | a number of tokens | `512` | Groq only.

## Common mistakes

- **It says it can’t see anything.** The visitor hasn’t shared a camera or a screen. Check `media` in your page.
- **Answers got slower.** Looking takes time. Lower `timeout` to `3`, or use Groq.
