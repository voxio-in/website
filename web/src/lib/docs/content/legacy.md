Some pages still use the first version of VoxioAgents, the 1.x package. Those pages keep working. This page helps you read that code and move it to the new version.

## Why move

The old version has no [continued calls](sessions-resume), no [web actions](web-actions) and no [permission notice](customising-consent). New features are only added to the new one.

## What became what

| Old | New |
|---|---|
| `initVoxioAgent(…)` | [`mountVoiceButton({ … })`](voice-button) |
| `initVoxioChatbot(…)` | [`mountChat({ … })`](chat) |
| `VoxioAgentsToki` | [`VoxioVoiceButton`](voice-button) |
| `VoxioAgentsChatbot` | [`VoxioChat`](chat) |
| `apiKey` | `flowKey` |
| `baseUrl` | [`environment` or `endpoints`](environments) |
| `knowledgeBases.addFile` | [`knowledgeBases.addDocument`](knowledge-upload) |
| `AddFileOptions` | `AddDocumentOptions` |
| The old placement and icon settings (`TokiIconConfig`) | [`placement`](customising-place) and [`looks`](voice-button-looks) |

## Move one page

```js tab:Before
initVoxioAgent({ apiKey: "YOUR_FLOW_KEY", baseUrl: "https://gpu.voice.voxio.in" });
```
```js tab:After
mountVoiceButton({ flowKey: "YOUR_FLOW_KEY", environment: "gpu", launcher: "button" });
```

`looksFromLegacyIcons(icons)` turns your old pictures into new `looks`, and `legacyPlacement` does the same for the old position. `launcher: "button"` keeps the round button you had.
