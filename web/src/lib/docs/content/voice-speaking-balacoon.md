Balacoon runs small open voices. It is set from code. The dashboard doesn’t list it yet.

## Set it

```js
await voxio.flows.update("YOUR_FLOW_KEY", {
  tts: { service: "balacoon", repo: "YOUR_REPO", model: "YOUR_MODEL", voice: "YOUR_VOICE" },
});
```

## Settings

@set repo | Where the model is | a repository name | required | The place Balacoon published the model.
@set model | Which model | a model’s file name | required | One of the models in that place.
@set voice | Voice | a voice’s name | required | One of the voices inside that model.

If you don’t have a reason to use it, one of the other providers will sound better.
