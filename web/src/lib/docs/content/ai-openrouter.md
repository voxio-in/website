OpenRouter gives one door to models from many companies. Choose it for languages, or to compare models.

## Models

| Model | In code | Use it for |
|---|---|---|
| Gemini 2.5 Flash | `google/gemini-2.5-flash` | Quick, and good at many languages |
| GPT-5 mini | `openai/gpt-5-mini` | Solid thinking at a good speed |
| Claude Sonnet 5 | `anthropic/claude-sonnet-5` | Careful wording and many rules. Slower to start |

## Set it

```json
"parameters": {
  "service": "openrouter",
  "model": "google/gemini-2.5-flash",
  "llm_options": { "thinking": "off", "max_tokens": 400 }
}
```

`thinking` and `max_tokens` work here. Both are explained in [AI models](ai-models#settings).

> If the agent pauses before each answer, check `thinking` first. On a live call, `off` is usually right.
