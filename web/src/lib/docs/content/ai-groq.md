Groq runs open models on very fast machines. The first word usually arrives sooner than anywhere else, which is why AI steps use it unless you choose something else.

## Models

| Model | In code | Use it for |
|---|---|---|
| GPT-OSS 120B | `openai/gpt-oss-120b` | Most talking. It follows long instructions well |
| GPT-OSS 20B | `openai/gpt-oss-20b` | Short replies such as “Got it”, and simple choices |

## Set it

```json
"parameters": { "service": "groq", "model": "openai/gpt-oss-120b" }
```

There are no extra settings. `llm_options` is not used here.

## When to choose something else

- Callers speak several languages in one call: try [Gemini on OpenRouter](ai-openrouter).
- The agent must follow many strict rules: try [Claude](ai-bedrock).
