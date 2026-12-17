Smallest AI makes light, quick voices. It is set from code. The dashboard doesn’t list it yet.

## Set it

```js
await voxio.flows.update("YOUR_FLOW_KEY", {
  tts: { service: "smallest", voice: "YOUR_VOICE_ID", language: "en", speed: 1 },
});
```

## Settings

@set voice | Voice | a voice’s id | required | Copy it from your Smallest AI account.
@set model | Which model | a model’s name | the server’s own | The version to use.
@set language | Language | a language code | the voice’s own | The language it reads.
@set speed | Speed | a number near `1` | `1` | `1` is normal.

Test it on a real call before you go live, because you can’t hear it in the dashboard first.
