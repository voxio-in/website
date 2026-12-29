Most calls have one visitor and one agent, and you don’t need this page. VoxioAgents works it out from what you turned on. Use `participants` when you want to say it exactly.

## What it describes

Each person has a name, and a list of whom they receive. This is a visitor who hears and sees the agent:

```js
participants: {
  ai_participant: "agent",
  participants: [
    { name: "visitor", connections: [{ name: "agent", audio: true, video: true }] },
    { name: "agent",   connections: [{ name: "visitor", audio: true }] },
  ],
}
```

Read it like this: “visitor gets sound and picture from agent”, and “agent gets sound from visitor”.

## Settings

@set ai_participant | Which one is the agent | a name from the list | required | The one who thinks and talks.
@set participants.name | A person’s name | text | required | Your choice. It must be different for each.
@set connections | Whom they receive | a list | required | Each with a `name`, and `audio` or `video` set to `true`.

A name in `connections` must also be in the list. If not, the call is refused and the error names it.

## More than two people

Rooms where several people talk with one agent aren’t ready yet. See [What is not ready](not-ready).
