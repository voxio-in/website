# Placement and movability of on-page assistant widgets

Scope: where floating chat/voice launchers sit, how they move, and how they avoid colliding with site UI, on desktop and phones (global, India mostly Android). Research done 2026-11-10 with about 10 searches. Most findings come from search-result summaries of vendor docs and forums. Pages were not fetched in full, so check exact parameter names against the live docs before implementing.

## 1. What placements do leading vendors use and offer?

### Takeaway
Nearly every vendor defaults to a bottom-right corner launcher. Most let you switch to bottom-left and set a pixel offset. Voice-agent widgets (Vapi) offer a few more positions, including top corners and bottom-center. None of the vendors checked offers user dragging as a built-in feature. Mobile options are often more limited than desktop ones.

### Cited Findings
- Intercom: the Messenger sits bottom-right by default. Web settings `alignment` ("left"/"right"; any other value falls back to right), `horizontal_padding` and `vertical_padding` (minimum 20) move it — [Intercom customization](https://developers.intercom.com/installing-intercom/web/customization); [Intercom attributes](https://developers.intercom.com/installing-intercom/web/attributes-objects/)
- Intercom: per Intercom support, these settings are ignored on mobile web, where the launcher stays fixed bottom-right. The suggested workaround is a custom launcher — [Intercom community](https://community.intercom.com/questions/6750)
- Intercom: a user reports `vertical_padding` resetting after device rotation or a browser prompt on iOS Safari, so the launcher overlaps the site's mobile action buttons — [Intercom community](https://community.intercom.com/messenger-8/intercom-messenger-overlapping-mobile-action-buttons-on-ios-safari-15898)
- Intercom: users have asked how to make the Messenger draggable, which suggests there is no native option — [Intercom community](https://community.intercom.com/messenger-8/how-to-make-the-intercom-draggable-8983)
- Zendesk: the messaging widget offers only bottom-right (default) or bottom-left. The Classic Web Widget allows any corner plus pixel offsets, with a separate `mobile` offset object — [eesel summary](https://www.eesel.ai/blog/zendesk-web-widget-position-and-size); [Zendesk Classic APIs](https://developer.zendesk.com/documentation/classic-sdks/web-widget/quickstart-tutorials/web-widget-javascript-apis); [Zendesk help](https://support.zendesk.com/hc/en-us/articles/4408832257562)
- Crisp: a "reverse position" toggle moves the chatbox to the left (Settings > Chatbox Appearance). Exact pixel positioning needs a paid plan — [Crisp help](https://help.crisp.chat/en/article/how-to-change-to-chatbox-position-to-the-left-18gl9y0)
- ElevenLabs: the agent widget has a `placement` setting under `platform_settings.widget`, and docs examples use "bottom-right" — [ElevenLabs widget docs](https://elevenlabs.io/docs/eleven-agents/customization/widget.md). A developer says the standard embed only appears bottom-right and wanted it placed inline instead — [Bubble forum](https://forum.bubble.io/t/eleven-labs-widget-placement/361333). ElevenLabs' own guides suggest custom CSS to reposition it — [ElevenLabs Ghost guide](https://cdntest.elevenlabs.io/blog/add-elevenlabs-conversational-ai-to-ghost-website)
- Vapi: the voice widget config takes a `position` value. Examples show "bottom-right" and "bottom-left" — [Vapi docs](https://docs.vapi.ai/assistants/examples/voice-widget). The React SDK README lists bottom-right (default), bottom-left, top-right, top-left and bottom-center — [unpkg README](https://app.unpkg.com/@vapi-ai/client-sdk-react@0.0.12/files/README.md). Users report the SDK's default positioning overriding their own CSS — [Vapi support](https://support.vapi.ai/t/27629849/floating-vapi-icon)
- Retell: the default widget adds a floating button bottom-right. No position attribute turned up — [Retell docs](https://docs.retellai.com/deploy/chat-widget)
- Shopify checkout chat: on mobile, the Chat component is hidden automatically when it would cover key areas of checkout — [Shopify dev](https://shopify.dev/docs/apps/build/checkout/chat.md)

### Inferences
- Bottom-right is the convention users expect. Bottom-left is the standard alternative when the right side is taken (for example by WhatsApp or back-to-top buttons). A launcher that ignores this convention may be harder to find.
- Vendor gaps such as fixed placement on mobile and positions resetting after rotation are a chance to stand out. Offering per-breakpoint position and offset, and reapplying them after resize or rotation, would beat Intercom on this.
- No major vendor ships user dragging, so a draggable pill would be unusual but not unheard of. It should be optional, not the only way to get the widget out of the way.

### Gaps
- Tidio, Drift, Voiceflow, Synthflow, OpenAI embeds and Google/Microsoft web assistants were not covered (search budget). The full list of ElevenLabs `placement` values was not confirmed.

## 2. What does research say about corner placement, thumb reach and obstruction?

### Takeaway
Hoober's grip study (over 1,300 people) shows that phones are held and touched in mixed ways, so "bottom equals easy" is a simplification. For right-handed one-handed use, the bottom-right and top-right corners were among the least accurate zones. Evidence on obstruction points one way: chat overlays disrupt focused tasks such as checkout and filtering, and on phones they take up a lot of the screen.

### Cited Findings
- Hoober observed 1,333 people: 49% held the phone one-handed, 36% cradled it, and 15% used two hands — [UXmatters, Hoober 2013](https://www.uxmatters.com/mt/archives/2013/02/how-do-users-really-hold-mobile-devices.php)
- Thumb-zone heat maps: for right-handers, the bottom-right and top-right corners are harder or less accurate to reach, and the map mirrors for left-handers. The one-handed reachable area shrinks on phablets — [Smashing Magazine, Thumb Zone](https://smashingmagazine.com/2016/09/the-thumb-zone-designing-for-mobile-users); [A List Apart grip images](https://alistapart.com/1-2-phone-grips-jpg/)
- The often-quoted "75% of interactions are thumb-driven" figure comes from Josh Clark's extension of Hoober's work. Osmani calls it slightly misleading because many users cradle the phone and tap with the other hand — [Addy Osmani](https://addyosmani.com/blog/touch-friendly-design/)
- Hoober has since updated his guidance. The UXmatters editor's note says later research changed his recommendations; one reported change is that people tend to touch the centre more accurately than the edges — [UXmatters](https://www.uxmatters.com/mt/archives/2013/02/how-do-users-really-hold-mobile-devices.php) (the centre point comes from my memory of Hoober's later work, not from these results; verify it)
- Baymard is reported to have found chat overlays on checkout and filtering pages "highly disruptive" — [Alhena blog citing Baymard](https://alhena.ai/blog/chat-widget-design-ecommerce-conversions/) (secondary source; Baymard's original was not found)
- A chat widget can take 20-30% of a 375px phone viewport and can block CTAs and footers placed lower on the page — [jwatte blog](https://jwatte.com/blog/blog-conversion-widgets-live-chat-booking/) (one blog's measurement)
- Chat bubbles can hide form validation errors, which may conflict with WCAG 1.4.10 and 1.4.13 — [dev.to](https://dev.to/agentkit/when-your-chat-bubble-hides-form-errors-the-accessibility-bug-behind-mystery-sign-up-drop-offs-2368)
- A library case study saw chats rise from 47 to 160 in a month after switching from a static chat button to a persistent bottom-right floating widget — [ITAL PDF](https://distantreader.org/stacks/carrels-old/ital/cache/ital-13117.pdf) (one case, correlation only)

### Inferences
- A voice agent needs few taps (one tap to start or stop), so how easy the corner is to reach matters less than with a chat widget. What matters more is not covering the bottom-right, where sites put sticky "Buy" or "Next" buttons and bottom navigation.
- Persistent floating launchers do get more engagement, but the cost of covering content is highest on checkout and form pages. Shrink or move the launcher there.

### Gaps
- No NN/g article specifically on floating chat launchers turned up. No controlled A/B study comparing corner and centre placement turned up. No India- or Android-specific grip data turned up.

## 3. How do draggable floating widgets handle snapping, persistence and conflicts?

### Takeaway
OS-level floating controls (iOS AssistiveTouch, Android bubbles) can be dragged, snap to a screen edge, and stay where they were last put. Android adds a drag-to-dismiss target and a dead zone so the control doesn't switch sides by accident. Users notice the forced edge snap, and some dislike it.

### Cited Findings
- AssistiveTouch: the button can be dragged to any edge of the screen and stays there until moved again — [Apple support](https://support.apple.com/en-gb/111794); it snaps to the nearest edge — [BrowserStack](https://www.browserstack.com/guide/what-is-assistivetouch)
- Some users want AssistiveTouch to stay where they drop it rather than snapping to an edge; the Apple thread went unanswered — [Apple Community](https://discussions-cn-prz.apple.com/thread/254959271)
- Android bubbles: the dismiss target is a circle with a scrim gradient, and bubbles darken while over it. On large screens the fling-to-dismiss target is widened because it is hard to aim for. A dead zone around the dismiss circle stops the bubble bar from switching sides when dragged nearby — [AOSP commits (e/OS mirror)](https://gitlab.e.foundation/e/os/android_frameworks_base/-/commit/634483c68f67a1f7846afe9cc2b2635a8ec434f9); [OmniROM gerrit](https://gerrit.omnirom.org/plugins/gitiles/android_frameworks_base/+/ca7e3d300133ddd46e1df815bce178e7a2c9be64%5E%21)
- Android bubbles are built on the notification and conversation APIs, using `setBubbleMetadata()` — [Android developers](https://developer.android.com/guide/topics/ui/bubbles)

### Inferences
- A sensible web pattern, based on these OS precedents: drag after a short movement threshold (so a tap still starts voice). On release, snap to the nearest left or right edge with spring motion, keeping the vertical position. Clamp inside the safe area (`env(safe-area-inset-*)`) and away from the sticky header and bottom navigation. Save the position per site in `localStorage` (wrapped in try/catch), and keep the docked edge as a percentage when the viewport resizes or rotates.
- Optionally offer "drag to the bottom to hide for this session", copying Android's dismiss target.
- While the agent is controlling the page (scrolling to or highlighting an element), the widget should move away automatically if it covers the target element. A widget that hides what the agent is pointing at undermines trust.

### Gaps
- No primary source on how Messenger chat heads snap turned up. No web-specific study on whether users actually drag floating widgets turned up.

## 4. How to avoid covering important content: cookie banners, other widgets, conversion

### Takeaway
Clashes with cookie banners, other chat or WhatsApp buttons and footers are among the most common complaints. They are usually caused by several widgets all using the maximum z-index (2147483647). Practical fixes: give the cookie banner a higher layer than the launcher, offer an offset or z-index setting, and hide or shift the launcher on checkout and form pages.

### Cited Findings
- A chat launcher covering cookie-consent buttons. The widget already uses the maximum z-index, and users ask for a setting to lower it — [Chatling feedback](https://feedback.chatling.ai/p/allow-configuring-chatling-widget-launcher-z-index)
- Consent vendor Consentmo: chat widgets may sit at 2147483647, so the fix is to lower the widget's z-index by one so the banner stays on top — [Consentmo](https://support.consentmo.com/en/article/the-cookie-banner-is-blocked-by-other-widgets-i-have-in-the-store-what-can-i-do-1yq6loo/); [Consentmo overlap](https://support.consentmo.com/en/article/fix-overlapping-with-other-widgets-88g3y6/)
- Gorgias documents CSS overrides to stop its chat clashing with other widgets — [Gorgias](https://docs.gorgias.com/en-US/stop-chat-from-conflicting-with-other-widgets-460546)
- GoHighLevel users ask for control over chat bubble z-index and position — [GHL ideas](https://ideas.gohighlevel.com/widgets/p/chat-bubble-z-index-positioning)
- Zendesk attributes a mobile chat problem to a z-index conflict with a Shopify theme — [Zendesk community](https://support.zendesk.com/hc/es/community/posts/4408868127258-Chat-on-Mobile-Won-t-minimize-window)
- Shopify hides chat on mobile when it would cover key checkout areas — [Shopify dev](https://shopify.dev/docs/apps/build/checkout/chat.md)

### Inferences
- Detect known corner widgets when the page loads (WhatsApp floating buttons, Intercom/Tidio/Crisp iframes, back-to-top buttons, a `position: fixed` bottom bar) and choose the free corner or stack above them. Most sites in India use the WhatsApp bottom-right button, so expect bottom-right to often be taken.
- Defer to consent banners: stay below their z-index, or hold off showing the launcher until consent is given.
- Expose per-breakpoint settings for `position`, `offsetX/Y` and `zIndex`, plus a page-level hide list (checkout, payment, form steps) and an attribute such as `data-voxio-avoid` that site owners can put on elements the widget must never cover.

### Gaps
- No controlled data turned up on how much floating launchers change conversion rates. The Baymard figures are second-hand, and the reported "5-8% lift" claim (jwatte) is unverified and conflicts with the disruption finding.
