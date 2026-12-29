Claude is made by Anthropic. VoxioAgents runs it on Amazon’s servers, in a service called Bedrock. It is strong at following many rules at once.

## Models

| Model | In code | Use it for |
|---|---|---|
| Claude Haiku 5.5 | `us.anthropic.claude-haiku-5-5` | Live calls. The usual one for Bedrock |
| Claude Sonnet 5.5 | `us.anthropic.claude-sonnet-5-5` | Live calls that need more careful thinking |
| Claude Opus 5.5 | `us.anthropic.claude-opus-5-5` | Scoring and feedback. Slower and costs more |
| Claude Fable 5.2 | `us.anthropic.claude-fable-5-2` | The hardest work, with nobody waiting on the line |

## Set it

```json
"parameters": {
  "service": "bedrock",
  "model": "us.anthropic.claude-haiku-5-5",
  "llm_options": { "thinking": "off", "max_tokens": 400, "prompt_cache": true }
}
```

## Settings

All of these go in `llm_options`.

@set effort | How hard it tries | `low` to `max` | the model’s own way | A lower effort gives shorter, quicker answers.
@set prompt_cache | Remember the instructions | `true` or `false` | the server’s own choice | Claude keeps your prompt ready between turns, so long prompts answer sooner and cost less.
Useful when the instructions are long and stay the same through the call.
@set region | Where it runs | an Amazon region | the server’s own region | Only change it if your company needs the data in one place.
@set guardrail_id | Your own safety filter | an id from Amazon | none | Uses a Bedrock Guardrail, a filter you made in Amazon’s console. Needs `guardrail_version`.
@set guardrail_version | Which version of it | a version | none | The version of that filter.

`max_tokens`, `thinking` and `stop_sequences` work too. They are in [AI models](ai-models#settings). `temperature` and `top_p` do not work with Claude.

## See which models you can use

```bash
curl "https://gpu.agent.voxio.in/agents/llm-models/bedrock" -H "flow_api_key: $VOXIO_FLOW_KEY"
```

Add `?refresh=true` to fetch a fresh list.
