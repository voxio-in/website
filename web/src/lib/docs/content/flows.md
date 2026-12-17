Everything you can do to an agent in the dashboard, done from code. In code, an agent is called a **flow**.

## Make one

```js
const { flowKey } = await voxio.flows.create({
  name: "Sunrise front desk",
  workflow,                                    // see the Workflow page
  stt: { service: "deepgram-streaming", model: "nova-3", language: "en-IN" },
  tts: { service: "sarvam", model: "bulbul:v3", voice: "priya", language: "en-IN" },
});
```

Keep the `flowKey`. It names this agent in every other request.

## Read, change and delete

```js
const agent = await voxio.flows.get(flowKey);
const { items, total } = await voxio.flows.list({ limit: 50 });

await voxio.flows.update(flowKey, { name: "Front desk", runtime: { "pre-fire": true } });

const { sessionsDeleted, numbersDetached } = await voxio.flows.delete(flowKey);
```

With `update`, send only what changes. The next call uses it, and calls that are running keep the old settings.

>! `delete` also removes all past calls of that agent. There is no undo. To keep them, [save them first](session-history).

`list` gives you a short version of each: its name and key, how many `sessions` and `numbers` it has, and when it was made and changed (`created_at`, `updated_at`).

## Change the key

```js
const { flowKey: newKey } = await voxio.flows.rotateKey(flowKey);
```

The old key stops working at once. See [If a key leaks](authentication#if-a-key-leaks).

## Settings

For `create` and `update`:

@set name | Name | text | required to create | Shown in the dashboard.
@set workflow | What it does | a workflow | required to create | See [Workflow](workflows).
@set stt | How it hears | `service` with settings | required for calls | See [Listening](voice-listening).
@set tts | How it sounds | `service` with settings | required for calls | See [Speaking](voice-speaking).
@set processType | How it knows you’ve finished | `"stt-native"` or `"speech-native"` | `"stt-native"` | See [Who speaks when](turn-taking-who).
@set runtime | Behaviour | names with values | the usual values | Every setting from [How the call behaves](turn-taking), and a few others. The [A to Z page](settings) shows where each belongs.
@set webhookUrl | Where messages go | an address | none | See [Webhooks](webhooks).
@set kbs | Documents | a list of ids | none | See [Upload and connect](knowledge-upload). It replaces the old list.
@set faces | Expressions | a list | none | See [Expressions](avatar-setup-expressions).
@set transitions | Clips between them | a list | none | See [Expressions](avatar-setup-expressions#transitions).
@set vision | Look once per question | settings | off | See [Look at one picture](vision-turn).
@set runningVision | Watch all the time | settings | off | See [Watch all the time](vision-running).
@set xml | Your own Plivo instructions | text | written for you | See [Cleaner sound and text](voice-cleanup#xml).

To read only some parts of an agent, name them: `voxio.flows.get(flowKey, { keys: ["flow_name", "tts_id"] })`.

When you read an agent, some names are different: `flow_name` is the name, `api_key` the flow key, `agent_id.workflow` the workflow, `stt_id` and `tts_id` the voice settings.

## Many agents that are almost the same

If you run one agent for each customer, don’t copy it a hundred times. Keep one and send what differs with the call. See [Change the agent for one call](customs).
