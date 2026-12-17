A PDF is cut into small pieces, and a search returns the pieces that fit best. These settings decide how it is cut. You choose them when you make the knowledge base.

## Do I need to change them?

Usually not. Change the size if you see one of these:

| What happens | Try |
|---|---|
| Answers miss the second half of a rule | Larger pieces, `800` |
| It returns long text where one line would do | Smaller pieces, `300` |
| Sentences are cut in two | More overlap, `150` |

```js
const kb = await voxio.knowledgeBases.create("Price list", {
  settings: { chunk_size: 300, overlap: 60 },
});
```

## Settings

@set chunk_size | Size of a piece | `200` to `2000` | `500` | How long each piece of text is.
Small pieces are exact. Large ones keep more of the story around them.
@set overlap | Shared edge | up to half the size | `100` | How much of the end of one piece is repeated at the start of the next, so a sentence on the border isn’t lost.
@set embeddings | How text is compared | a model’s name | `all-minilm-l6-v2` | The model that decides which pieces are about the same thing as the question. It is the only choice today.
@set captioning | Read pictures | `{ enabled: false }` | off | Not ready yet, so only `false` is accepted. See [What is not ready](not-ready).
@set min_image_px | Smallest picture | `32` to `512` | not used yet | Inside `captioning`. Kept for later.

New settings count for documents you add afterwards. For those already there, replace the file or try it again.
