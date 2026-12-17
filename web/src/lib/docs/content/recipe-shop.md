An agent on a shop’s website. It finds products, opens their pages, and puts things in the basket while it talks.

## What it looks like

@talk
Visitor: I need running shoes, size 42, not too expensive.
Note: The page with running shoes opens, and the filter for size 42 is chosen
Agent: These three are under 4,000 rupees. The first has the softest sole. Shall I open it?
Visitor: Yes, and put it in my basket.
Note: The product opens, and the basket shows 1
Agent: It’s in your basket. Do you want to pay now, or keep looking?

## The workflow

```json shop.json
{
  "engine": 2,
  "start_node": "greeting",
  "variables": {
    "user_input": { "type": "str" },
    "conversation_history": { "type": "list", "default": [] },
    "speak": { "type": "str" }
  },
  "nodes": {
    "greeting": {
      "type": "out",
      "parameters": { "out_dict": { "speak": "Hi! What are you looking for today?" } },
      "next": "listen"
    },
    "listen": {
      "type": "input",
      "parameters": { "input_variables": { "user_input": "str" } },
      "next": "guide"
    },
    "guide": {
      "type": "llm_webnavigation",
      "parameters": {
        "prompt_template": "web_navigation+sales",
        "system_prompt": "You help people in an online shoe shop. Ask what they need the shoes for before you suggest any. Never name a price that is not on the page. To add something to the basket, use the action add_to_cart with the product's code in value.",
        "input_variables": { "user_input": { "type": "str", "description": "What the visitor said" } },
        "history_key": "conversation_history",
        "service": "groq",
        "model": "openai/gpt-oss-120b"
      },
      "next": "listen"
    }
  }
}
```

## The page

```js main.js
import { mountVoiceButton } from "voxioagent/widget";

mountVoiceButton({
  flowKey: "YOUR_FLOW_KEY",
  environment: "gpu",
  colors: { primary: "#072a31" },
  webActions: {
    gate: { confirm: "tap" },        // paying always needs a press of Yes
    island: { suggestions: ["Help me find a size", "What is on sale?"] },
    handlers: {
      add_to_cart: async (action) => {
        await cart.add(action.value);
        return "ok";
      },
    },
  },
});
```

`cart.add` is your shop’s own function. Everything else works without changes to your shop.

## Why it is built like this

- `web_navigation+sales` is a [ready-made prompt](prompt-templates) that knows how to guide and how to sell, so the instructions only talk about shoes.
- `confirm: "tap"` means a misheard “yes” can never [spend money](web-actions-safety).
- Adding to the basket is an [own action](web-actions-custom), because it is quicker and safer than finding the button on every page.

## See if it works

Show it to half of your visitors and [compare the orders](split-test).
