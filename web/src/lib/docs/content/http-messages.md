During a voice call, text goes over the data channel `web_actions`. If you use our SDK, you don’t need this page: it turns these messages into [methods](sessions-control) and [events](sessions-events).

Each message is one JSON object.

## What you can send

| Message | What it does |
|---|---|
| `{"agent": {"user_input": "Do you have parking?"}}` | Text, as if it was said. Use the name the agent waits for |
| `{"type": "ptt_down"}`, `{"type": "ptt_up"}` | The [talk button](push-to-talk) is pressed, or let go |
| `{"type": "stop"}` | Stop what the agent is doing on the page |
| `{"type": "end"}` | End the call |
| `{"type": "visibility", …}` | The visitor looks at the page, or at something else |
| `{"type": "video_source", …}` | The picture is now from the camera or the screen |
| `{"type": "video_ready"}` | The face is showing, so the agent may start to speak |
| `{"type": "client_caps", …}` | What your side can do |
| `{"type": "page_snapshot", …}` | [What is on the page](web-actions-sees) |
| `{"type": "web_action_ack", …}` | An action is done, or failed |
| `{"type": "web_action_pending", …}` | An action takes longer |
| `{"type": "navigating", …}` | A new page is loading. The call continues there |
| `{"type": "tab_token", …}` | Which tab has the call |

## What you get

| Message | What it means |
|---|---|
| `{"agent": {…}}` | What the agent says or sends. Join the pieces |
| `{"type": "web_action", …}` | Please do [this on the page](web-actions-list). Answer with `web_action_ack` |
| `{"type": "ptt_state", …}` | Is the talk button open or closed? |
| `{"type": "hangup"}` | The agent ended the call |
| `{"type": "moved"}` | The call went on in another tab |
| `{"type": "tab_token", …}` | Keep this, to show that the call is yours |
| `{"type": "error", …}` | Something failed |

The quickest way to see real ones is to turn on [`debug`](sessions-testing) with our SDK and look at the console.

New kinds of messages can be added. Ignore any you don’t know.
