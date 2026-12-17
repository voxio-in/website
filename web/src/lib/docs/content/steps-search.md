Prices, policies and manuals are too long to put in a prompt. Upload them as PDFs, and this step finds the few paragraphs that answer the caller. This way of working is often called RAG.

## What it sounds like

@talk
Caller: What should I do after a tooth is pulled?
Note: The step finds two paragraphs in “Aftercare.pdf”
Agent: Bite on the gauze for thirty minutes, and don’t rinse until tomorrow.

@path Listen > *Search your documents* > AI answers

## Set it up

1. Make a knowledge base and upload your PDFs. See [Upload and connect](knowledge-upload).
2. Add a **Look up knowledge** step after Listen, and pick the knowledge base.
3. Join it to an AI answers step, and let that step read `rag_context`.

```json
"search": {
  "type": "rag",
  "parameters": {
    "kb": "YOUR_KNOWLEDGE_BASE_ID",
    "input_variables": { "user_input": "str" },
    "top_k": 4
  },
  "next": "answer"
},
"answer": {
  "type": "llm-streaming",
  "parameters": {
    "system_prompt": "Answer only from rag_context. If it isn't there, say the clinic will call back.",
    "input_variables": {
      "user_input": { "type": "str", "description": "What the caller said" },
      "rag_context": { "type": "str", "description": "Paragraphs from our documents" }
    }
  },
  "next": "listen"
}
```

## Settings

@set kb | Which documents | a knowledge base’s id | required | It must be connected to this agent. Saving in the dashboard connects it.
@set input_variables | What to search for | one name and its type | required | Usually `user_input`. Only the first name is used.
Callers say things like “and for children?”, which is hard to search. If answers are poor, let an [AI thinks](steps-ai-decision) step write a full question first, and search for that.
@set output_variables | Where to put what it finds | one name | `rag_context` | The next AI step must read this name.
@set top_k | How many paragraphs | a number | `5` | Three to five suits most questions.
More gives the AI more to read, which makes the answer slower.
@set filter_ | Search only some documents | a condition | everything is searched | Narrow the search by file name or your own labels.
```json
"filter_": "document_name == \"Aftercare.pdf\""
```
@set entities | What to keep from each result | a list of names | `["text"]` | `text` is the paragraph itself. Leave it as it is unless you also need your own labels.
@set timeout | How long to look | seconds, up to `30` | `2` | If the search takes longer, the step passes on nothing and the call continues.

## Common mistakes

- **It answers, but not from the document.** The AI step doesn’t read `rag_context`, or its instructions don’t say to use only that.
- **“Not connected to this flow.”** Connect the knowledge base to the agent. See [Upload and connect](knowledge-upload).
- **It finds nothing.** The PDF may be a scan. Text inside pictures can’t be read yet.
