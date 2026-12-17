A second AI watches the video during the whole call. It can notice things nobody asked about, such as a person looking away or a wrong step.

@talk
Note: The visitor is practising for an interview and has looked down for ten seconds
Agent: Good answer. Try looking at the camera when you say the last part.

## Set it up

```js
await voxio.flows.update("YOUR_FLOW_KEY", {
  runningVision: {
    service: "google",
    model: "gemini-3.1-flash-live-preview",
    prompt_template: "interview_coaching",
    "prompt-interval": 5,
  },
});
```

In the dashboard it is on the **Vision** tab.

## Settings

All of these go inside `runningVision`.

@set runningVision | Watch all the time | names with values | off | Holds the settings below. The agent’s record calls it `running_vision_id`.
@set runningVision.service | Who does the watching | `google` | required | Google is the only choice.
@set runningVision.model | Which model | a model’s name | `gemini-3.1-flash-live-preview` | A model made for live video.
@set runningVision.prompt_template | Ready-made prompt | `base`, `active_speaking` or `interview_coaching` | `base` | See [Ready-made prompts](prompt-templates#for-an-agent-that-sees).
@set runningVision.prompt | What to watch for | text | none | Sent again and again, so keep it short: “Is the person looking at the camera?”
@set runningVision.system-prompt | How to behave | text | none | Rules for the whole call.
@set runningVision.screen-prompt | What to watch for on a screen | text | `prompt` is used | Used while the visitor shares a screen.
@set runningVision.input | What it gets | `frames-only`, `audio-only` or `video` | `frames-only` | Pictures, sound, or both together.
@set prompt-interval | How often it thinks | seconds | `2` | How often it is asked what it sees. Raise it to `5` or more to save cost.
@set screen-diff | Ignore small changes | `0` to `1` | `0.02` | On a shared screen, only look again when at least this much has changed. `0.02` is two percent.
@set video-fps | Pictures per second | a number | Google’s own value | One is enough for most things. Sport needs more.
@set video-send-type | Which pictures to send | `send-each` or `variable:0.1` | `send-each` | `send-each` sends all of them. `variable:` and a number from `0` to `1` sends only those that changed at least that much.
@set message-strategy | What it remembers | `full` | `full` | Keeps everything it has seen in the call.
@set ignore-speak | Keep its thoughts silent | `true` or `false` | `true` | What it notices goes to your AI step, and isn’t spoken directly. Leave it on unless the watcher itself should talk.
@set response-modality | How it answers | `AUDIO` | `AUDIO` | What these live models need. Leave it as it is.
@set runningVision.temperature | How varied the words are | `0` to `1` | `0.3` | Keep it low for facts.

## Think of the person

Being watched feels different from being heard. Say at the start that the agent can see, and what for. Let people say no and carry on with voice only.
