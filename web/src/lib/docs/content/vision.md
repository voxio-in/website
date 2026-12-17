With the visitor’s permission, the agent can look through their camera or at their screen. A visitor can hold up a broken part, or share the page they are stuck on.

@talk
Visitor: This is the charger. Is it the right one?
Note: The visitor holds it up to the camera
Agent: That one is for the older model. You need the round plug.

## Two ways to see

| | Look once per question | Watch all the time |
|---|---|---|
| When it looks | When the visitor says something | During the whole call |
| Good for | “What is this?”, “Where do I click?” | Practice interviews, exercise, showing a task |
| Cost | Lower | Higher |
| Read | [Look at one picture](vision-turn) | [Watch all the time](vision-running) |

Start with the first. Most agents only need to see when someone asks.

## Show it something

The visitor has to share their camera or screen. Ask for it in your page:

```js
const session = createSession({
  flowKey: "YOUR_FLOW_KEY",
  media: { camera: true },
});
```

The browser asks the visitor for permission. For a screen, they choose what to share. See [Microphone, camera and screen](sessions-media).

> Say why you need the camera before the browser asks. People refuse what they don’t expect.

## In this section

@pages
