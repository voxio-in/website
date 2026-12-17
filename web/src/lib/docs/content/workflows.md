Think of the first day of a new receptionist. You would tell them: greet the caller, listen, answer, and say goodbye when they are done. A workflow is that plan, written so the agent can follow it.

## What one looks like

@path Say hello > Listen > *AI answers* > Listen again

Each box is a [step](steps). The arrows say what comes next. This workflow is a loop: after the agent answers, it goes back to listening, until someone ends the call. Most agents are this simple.

## Make one

1. Open your agent and go to the **Workflow** tab.
2. Press **Add step** and pick what it should do.
3. Drag from one step to the next to join them with an arrow.
4. Click a step to fill in its settings, then press **Save**.

Calls that are already running keep the old workflow. The next call uses the new one.

## The same workflow in code

The dashboard writes your workflow as JSON. You can write it yourself and it works the same:

```json workflow.json
{
  "start_node": "greeting",
  "engine": 2,
  "variables": {
    "user_input": { "type": "str" },
    "conversation_history": { "type": "list", "default": [] }
  },
  "nodes": {
    "greeting": {
      "type": "out",
      "parameters": { "out_dict": { "speak": "Good morning, Sunrise Dental!" } },
      "next": "listen"
    },
    "listen": {
      "type": "input",
      "parameters": { "input_variables": { "user_input": "str" } },
      "next": "answer"
    },
    "answer": {
      "type": "llm-streaming",
      "parameters": {
        "system_prompt": "You are the receptionist at Sunrise Dental. Open Saturday 10 to 2.",
        "input_variables": { "user_input": { "type": "str", "description": "What the caller said" } },
        "history_key": "conversation_history"
      },
      "next": "listen"
    }
  }
}
```

Read it from the top. The call starts at `greeting`, which speaks. Then `listen` waits for the caller. Then `answer` replies, and `next` sends it back to `listen`.

## Settings

@set start_node | The first step | name of a step | required | Where every call begins.
Usually a [Say](steps-say) step with your greeting. If you start with a [Listen](steps-listen) step, the agent stays silent until the caller speaks.
@set nodes | The steps | steps by name | required | Every step in the workflow, each with a name you choose.
Each step has a `type` (what it does), `parameters` (its settings) and `next` (what runs after it). Names are yours. Short ones such as `greeting` and `listen` are easiest to read later.
@set next | What runs after a step | a name, or a list of names | the path ends there | Goes on each step.
Give one name to continue to that step. Give a list, such as `["filler", "search"]`, to start several steps at the same time. Leave it out and that path ends. The call does not end, the agent just has nothing more to do on that path.
@set end | Finish here | `true` or `false` | `false` | Put this on a step to finish the whole workflow after it.
Use it on the last step of a job that is over, such as a survey with five questions. To hang up the call, also send `hangup`, as shown in [Say](steps-say).
@set variables | What to remember | names with a type | nothing is declared | The information steps share. See [What the agent remembers](workflows-values).
@set engine | Which engine runs it | `2` | the older engine | Write `2` to let slow steps work in the background while the talk goes on.
See [Two things at once](workflows-background). New workflows should use `2`.
@set background_timeout | Wait for background work | seconds | `120` | When a call ends, how long unfinished background steps may take to complete.
@set fallback_speech | What to say if the AI fails | text | “Sorry, I’m having a little trouble right now…” | See [When the AI fails](workflows-failure).

## Common mistakes

- **The agent answers once and then stays silent.** The AI step has no `next`. Join it back to the Listen step.
- **It says two things at the same time.** Two arrows leave the same step. That starts both. Keep one, unless you want both.
- **A step never runs.** Nothing points to it. Follow the arrows from the first step and see where they stop.

## In this section

@pages
