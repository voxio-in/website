A prompt for a call is hard to get right, and you only find the mistakes by listening to calls. We have done that work for these. Name one, and your agent uses it from the next call.

## Start with one of these

| If your agent… | Use | What you get |
|---|---|---|
| Talks to people in India | `hinglish` | Hindi and English mixed the way people really speak, and it follows callers who switch language |
| Sells or books | `sales` | Finds out what the caller needs, handles doubts and moves to a next step without pushing |
| Collects details | `slot_filling` | Gets a name, a date or an address in a relaxed talk, not an interrogation |
| Guides people on a website | `web_navigation` | Talks and works the page together. Already on in [Use the website](steps-guide-on-website) |

Pick by the job, then write only what is special about you: your name, your prices, your rules.

## Use one

In the dashboard, open an AI step, go to developer mode and choose it under **prompt_template**. In code it is one line:

```json
"parameters": {
  "prompt_template": "hinglish+sales",
  "system_prompt": "You are Asha from Sunrise Dental. A whitening session is 4,000 rupees this month."
}
```

The plus sign joins them. Here the agent speaks Hinglish and knows how to sell.

## Yours alone, or ours with yours

| | Writing everything yourself | A template with your facts |
|---|---|---|
| What you write | How to talk, plus your business | Only your business |
| When we improve it | Nothing changes for you | Your agent gets it without any work |
| Adding a language | Write and test it again | Change one word |
| You can still change how it behaves | Yes | Yes, your own instructions come after ours |

We suggest starting with a template and adding your own rules only where you hear something you want changed.

## Every template

### For the job

| Name | Use it when |
|---|---|
| `slot_filling` | The agent needs several details from the caller |
| `sales` | The agent sells something or books appointments |
| `web_navigation` | The agent helps on a website |
| `zero_echoing` | The agent repeats the caller’s words back before answering |
| `base_llm` | You want to write everything yourself. This is what you get if you choose nothing, and it adds almost nothing |

### For how people speak

Choose the one that matches your agent’s voice. These change only the way it talks. The job, the name and the facts still come from you.

| Callers in | Woman’s voice | Man’s voice |
|---|---|---|
| India, Hindi and English | `hinglish` | `hinglish` |
| Australia | `australian_female` | `australian_male` |
| Singapore | `singapore_female` | `singapore_male` |
| Hong Kong | `hongkong_female` | `hongkong_male` |
| Japan | `japanese_female` | `japanese_male` |
| Taiwan | `taiwanese_female` | `taiwanese_male` |

Use a listening and a speaking provider that knows the language. [Listening](voice-listening) and [Speaking](voice-speaking) say which do.

### Shorter versions

Shorter templates answer a little sooner, which helps with smaller models. Add `_short`: `hinglish_short`, `australian_female_short`, `australian_male_short`, `hongkong_female_short`, `hongkong_male_short`, `japanese_female_short`, `japanese_male_short`, `taiwanese_female_short` and `taiwanese_male_short`.

`hinglish_llm` is an earlier version of `hinglish`. It still works. For a new agent, use `hinglish`.

### For an agent that sees

These belong to [Watch all the time](vision-running#runningvision-prompt_template), not to AI steps.

| Name | Use it when |
|---|---|
| `active_speaking` | It should show it is listening while the other person talks |
| `interview_coaching` | It watches a practice interview and gives feedback |
| `base` | You write the instructions yourself. This is the default |

## Good pairs

| For | Write |
|---|---|
| Selling to people in India | `hinglish+sales` |
| Booking for a clinic in India | `hinglish+slot_filling` |
| Helping on an Indian website | `web_navigation+hinglish` |
| Selling in Australia, with a woman’s voice | `australian_female+sales` |

> Two or three together is plenty. Don’t join two that set the way of speaking, such as `hinglish+japanese_male`.

## If a name is wrong

Saving works, but the call stops with a message such as “The prompt ‘hinglsh’ does not exist.” Check the spelling, and that names are joined with `+` and nothing else.
