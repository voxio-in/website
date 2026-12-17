The agent stops here and waits. When the caller has finished speaking, their words are saved and the next step starts.

@path Say > *Listen* > AI answers

## Set it up

Add a **Listen** step and join it to the step that should answer. There is nothing else to fill in. In code:

```json
"listen": {
  "type": "input",
  "parameters": { "input_variables": { "user_input": "str" } },
  "next": "answer"
}
```

What the caller said is now in `user_input`, for any later step to read.

## One Listen step is enough

You don’t need a Listen step for each question. Make a loop: the AI answers, then goes back to the same Listen step. The AI knows from its instructions what to ask next.

## Settings

@set input_variables | Save what they say as | one name and its type | required | The name later steps use. It is almost always `user_input`.
Use another name when you want to keep one particular answer. For example, a survey can save the first answer as `reason` and the second as `rating`, with a Listen step for each.

If you send typed text from [your own screen](sessions-control), the agent expects it under this name.

## When has the caller finished?

That isn’t set here, because it is the same for the whole call. See [Who speaks when](turn-taking-who). If the agent answers too early or too late, that is the page you need.

## What if nobody speaks?

The agent waits. To have it ask “Are you still there?”, turn on [When the caller goes quiet](turn-taking-quiet).
