One line of code puts your agent on any website. It works in WordPress, Shopify, Wix, Webflow and plain HTML, wherever you can add a script.

## The line

```html index.html
<script src="https://cdn.jsdelivr.net/npm/voxioagent@{version}/dist/voxio.js"
        data-flow-key="YOUR_FLOW_KEY"
        defer></script>
```

Put it just before `</body>`. In a website builder, look for a place called “Custom code”, “Footer scripts” or “HTML block”.

Each setting is an attribute that starts with `data-`. This one shows a face window with a title, in the left corner:

```html
<script src="https://cdn.jsdelivr.net/npm/voxioagent@{version}/dist/voxio.js"
        data-flow-key="YOUR_FLOW_KEY"
        data-widget="avatar"
        data-title="Asha from Sunrise Dental"
        data-placement="bottom-left"
        defer></script>
```

## Settings

@set data-flow-key | Which agent | your flow key | required | Copy it from the agent’s **Overview**. See [Your keys](authentication).
@set data-widget | What to show | `voice`, `avatar` or `chat` | `voice` | The [button](voice-button), the [face window](avatar) or the [chat](chat).
@set data-label | Words on the button | text | none | Such as “Talk to us”. Voice only.
@set data-title | Title of the face window | text | none | Such as the agent’s name. Avatar only.
@set data-placement | Where it sits | a corner’s name | `bottom-right` | See [Place, drag and show later](customising-place).
@set data-container | Put it inside an element | a CSS selector | the page itself | For example `#help`, to show it inside your own box and not in a corner.
@set data-theme | Light or dark | `auto`, `light` or `dark` | `auto` | `auto` follows the visitor’s device.
@set data-color | Main colour | a colour | `#4f46e5` | Such as `#072a31`.
@set data-locale | Language of the buttons | `en` or `hi` | the page’s language | The words on the widget, not what the agent speaks.
@set data-consent | Ask before the microphone | `true` or your own text | no notice | See [Ask permission first](customising-consent).
@set data-captions | Show the words | `true` or `false` | `false` | Writes what the agent says while it speaks.
@set data-chat-input | Let people type | `true` or `false` | `false` | Adds a box to type in during a voice call.
@set data-push-to-talk | Hold to talk | `true` or `toggle` | the agent’s own setting | `toggle` means press once to start and once to stop. See [Hold to talk](push-to-talk).
@set data-talk-key | Key to hold | a key’s name, or `none` | `Space` | Such as `KeyT` for the letter T.
@set data-split | Show it to some visitors | `0` to `100` | everyone | `50` shows it to half. See [Measure the difference](split-test).
@set data-environment | Which VoxioAgents servers | `gpu` or `standard` | the usual one | Only if our team told you. See [Environments](environments).
@set data-voice-url | Your own voice address | a `voxio.in` address | from the environment | Only if our team gave you one.
@set data-chat-url | Your own chat address | a `voxio.in` address | from the environment | Only if our team gave you one.
@set data-debug | Show what is happening | `true` or `false` | `false` | Writes details in the browser’s console. Useful when something doesn’t work.

## Change it from your own code

After the script has loaded, `window.VoxioAgents` has everything from the widget package:

```html
<script>
  window.addEventListener("load", () => {
    window.Voxio.mountVoiceButton({ flowKey: "YOUR_FLOW_KEY", launcher: "button", shape: "circle" });
  });
</script>
```

Leave `data-flow-key` out of the script if you add the widget yourself like this. Otherwise you get two.

## If your site has strict rules

Some sites only allow scripts from a list, called a Content Security Policy. Add these:

```text
script-src  https://cdn.jsdelivr.net
connect-src https://*.voxio.in
media-src   blob:
```

If you can’t load scripts from other places, download `voxio.js` from the npm package and serve it from your own site.
