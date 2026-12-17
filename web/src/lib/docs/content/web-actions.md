The visitor asks, and the agent does it on your page: opens the right page, points at things, fills in the form. Visitors watch it happen and can stop it at any time.

@talk
Visitor: Can I get a cleaning on Monday?
Note: The booking page opens. The cursor moves to “Service” and chooses Cleaning, then Monday
Agent: Monday is free at 10 or at 3. Which one?
Visitor: Three.
Note: The agent chooses 3 pm
Agent: I need your phone number to finish.

## What you need

1. A workflow with a [Use the website](steps-guide-on-website) step.
2. A [widget](voice-button) on your site.

You don’t have to change your pages. The agent finds buttons and fields by the words on them, like a person does.

## What makes a site easy to use

The same things that help people with a screen reader:

- Buttons that say what they do: “Book a visit”, not “Click here”.
- Fields with a label: “Phone number”.
- Real buttons and links, not pictures that happen to react to a click.

## What it will never do

It doesn’t type passwords or one-time codes, and doesn’t press Pay without a clear yes. See [Payments and passwords](web-actions-safety).

## Settings

These go in `webActions`, on a widget or a session.

```js
mountVoiceButton({
  flowKey: "YOUR_FLOW_KEY",
  webActions: { root: document.querySelector("main"), explore: "together" },
});
```

@set enabled | Use the page at all | `true` or `false` | `true` | `webActions: false` does the same.
@set root | Which part | an element | the whole page | The agent only sees and uses what is inside.
@set allowedOrigins | Other sites it may open | a list of addresses | your own site | Add `"https://booking.example.com"` if your bookings are somewhere else.
@set timing | When it moves | `"after-speech"` or `"immediate"` | `"after-speech"` | With `after-speech`, things happen as the agent says them. With `immediate`, at once.
@set snapshot | Tell the agent what is on the page | `true` or `false` | `true` | Without it, the agent doesn’t know your page. See [What it can see](web-actions-sees).
@set explore | If it doesn’t know where something is | `"narrate"`, `"together"`, `"quiet"`, `"off"` or `"map"` | `"narrate"` | How it looks around your site.

| Value | What it does |
|---|---|
| `narrate` | Looks straight away and says each step. After three misses, it asks |
| `together` | Asks before each step |
| `quiet` | Looks without talking about it |
| `off` | Doesn’t look. It says it doesn’t know |
| `map` | Reads your whole site first, then answers. See [How it learns your site](web-actions-map#map-the-whole-site-at-once) |
@set autoResume | Go on after a page change | `true` or `false` | `true` | Finishes what it was doing on the new page.
@set site-explore | The same as `explore`, for the whole agent | the same values | `narrate` | Goes in the agent’s `runtime`. A page can choose its own.
@set site-domains | Which websites belong together | a list of domains | the page’s own | Goes in `runtime`. Other sites are treated as strangers.

More settings are on the pages below.

## In this section

@pages
