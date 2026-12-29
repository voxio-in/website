A phone number is how people reach your agent without a website. You connect a number to an agent, and the agent answers it.

## Get a number

The VoxioAgents team adds numbers to your account. [Ask us for one](/contact).

## Connect it

1. Open the agent and go to **Numbers & calls**.
2. Under **Attach a number**, choose the number and press **Attach**.
3. Call it.

To give the number to another agent, attach it there. It moves, and the first agent no longer answers it. Past calls stay with the agent that took them.

## From code

Write numbers with the country code and no spaces:

```js
await voxio.numbers.attach("+911234567890", "YOUR_FLOW_KEY");   // connect
await voxio.numbers.move("+911234567890", "OTHER_FLOW_KEY");    // to another agent
await voxio.numbers.list();                                     // all your numbers
await voxio.numbers.get("+911234567890");                       // one of them
await voxio.numbers.delete("+911234567890");                    // disconnect
```

`delete` only disconnects. The number stays yours, and you can connect it again.

## One number, several agents

A number rings one agent. To let callers choose between several, use a [menu](phone-routing).

## Common mistakes

- **The agent doesn’t answer.** Check that the number is attached to this agent and not to an older one.
- **Names are often misheard.** Phone lines carry less sound than a browser. Add them to the [boost words](voice-listening#words-it-should-never-mishear).
