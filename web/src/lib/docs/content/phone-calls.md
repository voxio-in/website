The agent can call people: to remind them of a visit, to confirm an order, or to call back someone who filled in a form.

@talk
Note: Priya’s phone rings
Agent: Hello Priya, this is Sunrise Dental. Your visit is on Saturday at 11. Can you still make it?
Caller: Yes, I’ll be there.

## Try it first

In the dashboard, open the agent’s **Numbers & calls** tab, find **Place a call**, type your own number and press **Call now**.

## From your server

```js server.js
const { sessionId } = await voxio.calls.place({
  from: "+911234567890",       // your number
  to: "+919876543210",         // who to call
  flowKey: "YOUR_FLOW_KEY",    // which agent speaks
  customs: {                   // what it should know
    variables: { customer_name: { default: "Priya" } },
  },
});
```

Keep the `sessionId`. With it you can find the call in [Past calls](session-history) and recognise its [webhooks](webhooks).

## Settings

@set from | Your number | a number with country code | required | It must be attached to one of your agents.
@set to | Who to call | a number with country code | required | Such as `+919876543210`.
@set flowKey | Which agent | a flow key | the key you gave `new Voxio()` | The agent that speaks.
@set customs | What to tell it | names with values | none | See [Change the agent for one call](customs).
@set sessionId | Your own id for the call | text | made for you | Use your booking number, for example, to find it again easily. It must be new for each call.

## If an answering machine picks up

The agent hangs up, so no half conversation is left on it.

## If nobody answers

They may call back later, and the agent can know why you called. See [When they call back](phone-callback).

## In plain HTTP

```bash
curl -X POST https://gpu.call.voxio.in/plivo/outbound \
  -H "flow_api_key: $VOXIO_FLOW_KEY" \
  -H "content-type: application/json" \
  -d '{ "from-number": "+911234567890", "to-number": "+919876543210", "customs": {} }'
```

## Common mistakes

- **“The call could not be placed. Check the from and to numbers.”** The country code is missing, or the `from` number isn’t yours.
- **“Calls to this destination are not enabled.”** Your account can’t call that country yet. Ask us.

>! Call only people who agreed to be called. Many countries have rules about calls made by software, with fixed hours and lists of people who don’t want them.
