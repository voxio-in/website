The result can only be as good as the picture. Five minutes of care here saves a lot of trying later.

## A good picture

| Do | Don’t |
|---|---|
| Look straight at the camera | Turn the head to the side |
| Keep the mouth closed and relaxed | Laugh or talk |
| Use soft light from the front | Have a window behind the person |
| Show head and shoulders | Cover the chin with a hand or microphone |
| Use a plain background | Have other people in the picture |

A clip of five to ten seconds, with the person sitting still and breathing normally, looks more alive than a photo. It plays in a loop, so end it the way it began.

## Upload it

1. In **Avatars**, choose **Upload** and pick the file.
2. VoxioAgents looks for faces and draws a box around each. If it found more than one, click the right one.
3. Wait while it gets ready. This happens once for each face.

## From code

First ask which faces are in the file. Then upload it with the one you want:

```js
import { readFile } from "node:fs/promises";

const file = new Blob([await readFile("asha.mp4")]);

const preview = await voxio.faces.preview(file, { fileName: "asha.mp4" });
console.log(preview.count); // how many faces it found. preview.image shows them with numbers.

const face = await voxio.faces.upload(file, { fileName: "asha.mp4", boxIndex: 0 });
```

## Settings

@set boxIndex | Which face | a number | required to upload | The number drawn beside the face in the preview. The first is `0`.
@set detector | How to find the face | `s3fd` or `dwpose` | `s3fd` | It must match the lip sync model you use.

| Lip sync model | Detector |
|---|---|
| `wav2lip` | `s3fd` |
| `musetalk` | `dwpose` |
@set fileName | The file’s name | text | none | Helps VoxioAgents tell a photo from a video.
@set timeoutMs | How long to wait | milliseconds | 15 minutes | A long video takes time to get ready.

Manage them with `voxio.faces.get`, `voxio.faces.list` and `voxio.faces.delete`. `voxio.faces.update(id, file)` puts a new clip in place of the old one, so agents that use the face don’t have to change.

## Common mistakes

- **The mouth doesn’t line up.** The face was made ready for another lip sync model. Upload it again with the matching detector.
- **“No face found.”** The face is too small, too dark or turned away. Use a closer picture.
