## Every action

| Action | What the visitor sees |
|---|---|
| `focus` | The cursor moves to something, and it is ready to use |
| `scroll_to` | The page moves until it is in view |
| `highlight` | A line is drawn around it |
| `click` | The cursor presses it |
| `open_menu` | A menu opens |
| `fill_field` | Words appear in a field, or a choice is made in a list |
| `navigate` | Another page opens |
| `group` | Several of these, one after another or all together |
| `request_screen` | The visitor is asked to share their screen |

## What an action looks like

You normally never write one. The agent does. But you will see them in events and in [past calls](session-history):

```json
{ "action": "fill_field", "target": "Phone number", "within": "Book a visit", "value": "98765 43210" }
```

@set action | What to do | a name from the list | required | Your [own actions](web-actions-custom) have their own names.
@set target | What to do it to | the words on it | needed for most | “Book a visit”. For something inside menus, write the way: `"Services > Cleaning"`.
@set within | Which part of the page | the words near it | the whole page | Helps if two buttons have the same name.
@set value | What to fill in | text | needed for `fill_field` | The text to type, or the choice to make.
@set selector | Find it in code | a CSS selector | not used | Only if the words aren’t enough.
@set url | Which page | an address | needed for `navigate` | On your own site, or one you [allowed](web-actions#allowedorigins).
@set timeout | How long the agent waits for it | seconds | set by VoxioAgents | After this the agent goes on without an answer.
@set actions | The steps in a group | a list of actions | needed for `group` | Add `parallel: true` to do them all at once.

## When it can’t

The agent is told why, so it can say so or try another way. If a name wasn’t found, the result also has `candidates`: the closest names on the page. You get the same reason in the [`webActionResult`](sessions-events#webactionresult) event.

| Reason | What it means |
|---|---|
| `not_found` | Nothing on the page has that name |
| `ambiguous` | Several things fit, and it isn’t sure which |
| `disabled` | It is there, but can’t be used now |
| `no_effect` | It was pressed and nothing changed |
| `timeout` | It took too long |
| `needs_confirmation` | It waits for the visitor’s yes |
| `declined` | The visitor said no |
| `stopped` | The visitor pressed stop |
| `handoff` | The visitor must do this one, such as a password |
| `denied` | Your settings don’t allow it |
| `suspicious` | What it says and what it does don’t match, so it was left alone |
| `blocked_origin` | It leads to a site you didn’t allow |
| `cross_origin_frame` | It is inside a part that belongs to another site |
| `unsupported` | This browser can’t do it |
| `unknown_action` | No such action. Check the name of your own |
