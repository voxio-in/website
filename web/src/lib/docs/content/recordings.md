Calls can be recorded so you can hear how they went.

## On or off

Recording is on unless you turn it off. For an agent, in the dashboard or in code:

```js
await voxio.flows.update("YOUR_FLOW_KEY", { runtime: { recording: false } });
```

For a single web call, use `recording: false` on the [widget or session](sessions#recording).

@set recording | Record calls | `true` or `false` | `true` | Goes in `runtime`. The words are still kept in [Past calls](session-history). This is only about sound and picture.

>! Tell people before you record them. On a website, use the [notice](customising-consent). On the phone, say it first: “This call is recorded.”

## Find a recording

Open the call from **Home**, or read `recordingUrl` from the [session](session-history).

| File | What is in it |
|---|---|
| `session.mp4` | The whole call. The caller is on the left side, the agent on the right, so you can tell them apart |
| `camera.mp4` | The visitor’s camera, if they shared it |

## When there are several

If a call was broken off and [continued](sessions-resume), each part has its own recording. They are in `recording_segments`, in order:

```json
"recording_segments": [
  { "url": "…", "camera_url": null, "started_at": "2027-01-09T05:30:00Z", "duration_s": 74 },
  { "url": "…", "camera_url": null, "started_at": "2027-01-09T05:33:10Z", "duration_s": 121 }
]
```

