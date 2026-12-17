Every AI step uses a model, the part that reads what the caller said and writes the reply. Bigger models follow long instructions better. Smaller ones answer sooner.

## Which one should I choose?

| You want | Choose | Where |
|---|---|---|
| A good start for any live call | GPT-OSS 120B | [Groq](ai-groq) |
| Very short replies, or a yes or no | GPT-OSS 20B | [Groq](ai-groq) |
| Many languages | Gemini 2.5 Flash | [OpenRouter](ai-openrouter) |
| Hindi and other Indian languages | Sarvam M | [Sarvam model](ai-sarvam) |
| Careful replies with many rules | Claude Sonnet 5.5 | [Claude on Bedrock](ai-bedrock) |

On a call, speed matters more than you would expect. Start with a fast model and change only if its answers aren’t good enough.

## Set it

In the dashboard, open an AI step and pick one under **Model**. In code, set `service` and `model` together:

```json
"parameters": { "service": "groq", "model": "openai/gpt-oss-120b" }
```

Each step has its own, so a small model can do the quick decisions and a bigger one the talking.

## Settings

These go inside `llm_options`. Which ones work depends on the provider.

@set service | Who runs the model | `groq`, `openrouter`, `sarvam` or `bedrock` | `groq` | The company that runs it.
@set model | Which model | a model’s name | the provider’s usual one | Copy the name exactly from the provider’s page.
@set max_tokens | Longest answer | a number | `1024` | About 750 words. A token is a piece of a word. OpenRouter and Bedrock.
If replies stop in the middle of a sentence, raise it. With `thinking` on, it is at least `4096`, because the thinking counts too.
@set thinking | Think before answering | `off`, `low`, `medium`, `high`, `xhigh` or `max` | the model’s own way | More thinking gives better answers and a longer silence. OpenRouter and Claude.
Keep it `off` or `low` on live calls. Use more for work nobody is waiting for, such as scoring a call in the [background](workflows-background).
@set temperature | How varied the words are | `0` to `1` | the model’s own value | Lower gives the same kind of answer each time. Bedrock, for models other than Claude.
@set top_p | Another way to limit variety | `0` to `1` | the model’s own value | Change this or `temperature`, not both. Bedrock, for models other than Claude.
@set stop_sequences | Stop at these words | a list of texts | none | The answer ends when one of them appears. Bedrock.

Claude has a few more, on [its own page](ai-bedrock#settings).

## If a model fails

The agent tries another provider by itself. See [When the AI fails](workflows-failure).

## In this section

@pages
