## In the dashboard

1. Make a **knowledge base** and give it a name, such as “Clinic leaflets”.
2. Upload your PDFs, up to 50 MB each.
3. Wait until each one says **ready**. A short file takes under a minute, a long one takes several.
4. In your agent’s workflow, add a **Look up knowledge** step and pick the knowledge base. Saving connects it to the agent.

Then read [Search your documents](steps-search) to let the agent answer from it.

## From code

```js
import { readFile } from "node:fs/promises";

// 1. Make the knowledge base
const kb = await voxio.knowledgeBases.create("Clinic leaflets");

// 2. Add a PDF and wait until it is ready
const pdf = new Blob([await readFile("aftercare.pdf")], { type: "application/pdf" });
const doc = await voxio.knowledgeBases.addDocument(kb.id, pdf, { fileName: "aftercare.pdf" });
await voxio.knowledgeBases.waitForDocument(doc.id);

// 3. Connect it to your agent
await voxio.flows.update("YOUR_FLOW_KEY", { kbs: [kb.id] });
```

@set kbs | Connected documents | a list of knowledge base ids | none | Which knowledge bases this agent may search.
The list replaces the old one. Send every knowledge base you want, not only the new one.

## PDFs that work well

- **Real text.** If you can select the words with your mouse, it works. A scan is only a picture, and it can’t be read yet.
- **Clear headings.** “How long does it take?” is easier to find than “4.2.1”.
- **One subject in each file.** Then you can search only the file you need.
- **No old versions.** If two files disagree about a price, the agent may read the wrong one.

## Options when you add a file

@set fileName | The file’s name | text ending in `.pdf` | `document.pdf` | Give it a real name. You can search by it later.
@set settings | Other sizes for this file | names with values | the knowledge base’s own | See [How text is split](knowledge-settings).
@set metadata | Your own labels | names with values | none | For example `{ year: 2026, branch: "Pune" }`. A search step can look only in files with a certain label.
@set timeoutMs | How long to wait for the upload | milliseconds | 2 minutes | Only the upload. Reading the file happens afterwards.

## Waiting for a file

@set intervalMs | How often to check | milliseconds | `2000` | An option of `waitForDocument`.
@set timeoutMs | When to stop waiting | milliseconds | 15 minutes | An option of `waitForDocument`. The file keeps processing even if you stop waiting.

## Common mistakes

- **“Not connected to this flow.”** The search step names a knowledge base that isn’t in `kbs`.
- **The status is `failed`.** Open the document to read why. Often the file is locked with a password. Fix it, then [try again](knowledge-manage).
