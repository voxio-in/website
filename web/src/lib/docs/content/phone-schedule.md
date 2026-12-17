## In the dashboard

On **Numbers & calls**, under **Place a call**, choose **Schedule**, pick a day and time, and confirm. The time is Indian time unless you change it.

## From your server

```js
const { sessionId, scheduledFor } = await voxio.calls.schedule({
  from: "+911234567890",
  to: "+919876543210",
  at: new Date("2027-01-09T10:30:00+05:30"),
  customs: { variables: { customer_name: { default: "Priya" } } },
});
```

It takes everything from [Call someone](phone-calls#settings), and two more:

@set at | When to call | a `Date`, or text | required | Text looks like `"09012027 1030 IST"`: day, month, year, then the time and the time zone.
@set webhookUrl | Tell me when it rings | an address | no message | Gets `status`, `from_number`, `to_number` and `session_id` when the call starts.

In plain HTTP, the address is `/plivo/outbound/schedule`, with the time in `datetimezone` and the address in `webhook_url`.

>! Planned calls are kept in memory. If our call service restarts, they are lost. For anything important, keep your own list, and place the call with `calls.place` when the time comes.

## Good to know

- The same call can’t be planned twice. A second one with the same numbers and `sessionId` is refused with `conflict`.
- A planned call can’t be cancelled from code. Keep the times short, or use your own list.
