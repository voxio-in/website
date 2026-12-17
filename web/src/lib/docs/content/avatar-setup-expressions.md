With one face, the agent looks the same for good news and bad. Give it a few, and it picks the one that fits what it says.

## Set it up

1. Upload one clip for each expression in **Avatars**, with the same person, clothes and light.
2. On the agent’s **Avatar** tab, add each one. Give it a name, and say in plain words when to use it.

```js
await voxio.flows.update("YOUR_FLOW_KEY", {
  faces: [
    { uuid: "FACE_1", label: "neutral", usage: "Most of the time, and while listening" },
    { uuid: "FACE_2", label: "happy",   usage: "Greeting, good news and thanks" },
    { uuid: "FACE_3", label: "sorry",   usage: "When something isn't possible or went wrong" },
  ],
});
```

## Settings

@set faces | The expressions | a list | none, so there is no face | Each item is one expression.
@set uuid | Which face | a face’s id | required | Copy it from **Avatars**. `voxio.faces.upload` returns it too.
@set faces.label | Its name | a word | required | Always have one called `neutral`. The agent rests on it.
@set usage | When to use it | a sentence | none | The agent reads this to choose. “Good news and thanks” is better than “happy”.
@set transitions | Moving between them | a list | a quick cut | A short clip to play from one expression to the next.
```js
transitions: [
  { from: "neutral", to: "happy", uuid: "CLIP_1", label: "smile" },
]
```
`from` and `to` are the names of two expressions. `uuid` is the clip, also uploaded in **Avatars**. `label` is a name for you. A clip of about half a second looks best.

If you send `faces` without `transitions`, or the other way round, the one you left out stays as it was.

## Common mistakes

- **The person jumps when the expression changes.** The clips were framed differently. Record them in one go without moving the camera.
