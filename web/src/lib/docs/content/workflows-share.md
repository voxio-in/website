## Export

On the workflow, on the agent’s overview or in the list of flows, choose **Export**. You can copy the workflow or download it as a `.json` file. The file also keeps where each step sits on the canvas.

## Import

1. In the workflow editor, choose **Import** to replace what is there. Or on **Flows**, choose **Import** to start a new agent from it.
2. Paste the JSON, or drop the file on the box.
3. Check it, then press **Save**. Nothing changes until you save, and Undo brings the old one back.

> Export before a big change. If you don’t like the result, import the old file.

## Copy a whole agent

On the agent’s overview, choose **Duplicate**. The copy has its own key and no phone numbers, so you can try things without touching the one people call.

## From code

Read the workflow, change it and send it back:

```js
const flow = await voxio.flows.get("YOUR_FLOW_KEY");
const workflow = flow.agent_id.workflow;

workflow.nodes.greeting.parameters.out_dict.speak = "Good evening, Sunrise Dental!";

await voxio.flows.update("YOUR_FLOW_KEY", { workflow });
```

The next call uses the new workflow. Calls already running keep the old one.

## What doesn’t come along

A workflow names things that live outside it. After importing into another account, check these:

- [Documents](knowledge): the knowledge base must exist there and be connected.
- Phone numbers, voice, behaviour and webhook belong to the agent, not the workflow.
