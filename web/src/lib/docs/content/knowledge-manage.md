Documents change. Replace a file and the agent uses the new one from the next question on.

## What the status means

| Status | Meaning | What to do |
|---|---|---|
| `processing` | It is being read | Wait |
| `ready` | The agent can use it | Nothing |
| `failed` | It couldn’t be read | Read the reason, then try again or replace it |

## From code

```js
const kbs = voxio.knowledgeBases;

await kbs.list();                               // every knowledge base
await kbs.get(kbId);                            // one of them
await kbs.update(kbId, { name: "Leaflets 2027" });

await kbs.listDocuments(kbId);                  // the files in it
await kbs.getDocument(documentId);              // one file, with its status
await kbs.replaceDocument(documentId, newPdf);  // a new version, same place
await kbs.retryDocument(documentId);            // read a failed file again
await kbs.deleteDocument(documentId);

await kbs.delete(kbId);                         // the knowledge base and all its files
```

While a replacement is being read, searches may find nothing in that file. Replace important ones when few people call.

## What you can read about a file

| Field | What it is |
|---|---|
| `id`, `kb_id` | Its id, and the knowledge base it is in |
| `filename`, `size`, `pages` | What you uploaded |
| `chunks` | How many pieces it was cut into |
| `images_skipped` | Pictures that were left out, because they can’t be read yet |
| `status`, `error` | Is it ready, and why not |
| `settings`, `metadata` | The sizes and labels it was added with |
| `created_at` | When it was added |
| `url` | A link to the file |

## Open the original

A document comes with a link to its PDF. The link works for one hour. Ask for the document again to get a new one.

>! Deleting a knowledge base deletes every file in it, for all agents that use it. There is no undo. A search step that still names it stops working, so remove that step first.

## In plain HTTP

The addresses are `/kb` for knowledge bases, `/kb/documents` for files and `/kb/documents/retry` to try a failed one again. See [Without the SDK](http).
