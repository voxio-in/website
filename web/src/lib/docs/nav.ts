// The docs as a tree: areas, then pages inside pages, as deep as needed. Each page's text is
// content/<slug>.md. The menu, the path at the top of a page, previous and next, search,
// llms.txt and scripts/check-docs.mjs all read this tree, so a page is added here and nowhere else.

import type { TileName } from '#/lib/photos'

/** slug, title, one line about it, pages inside it */
type Entry = [slug: string, title: string, summary: string, pages?: Entry[]]
type Area = { title: string; summary: string; photo: TileName; pages: Entry[] }

export const AREAS: Area[] = [
  { title: 'Start here', summary: 'What a voice agent is, and how to make your first one.', photo: 'docsstart', pages: [
    ['introduction', 'What VoxioAgents is', 'A voice agent is software people can talk to. VoxioAgents lets you make one and put it on a phone number or a website.'],
    ['concepts', 'Words you will meet', 'The few words these docs use again and again, each explained in a sentence or two.'],
    ['quickstart-phone', 'Make your first agent', 'Make an agent, change what it says and talk to it. All in the dashboard, with no code.'],
    ['quickstart', 'Put it on a website', 'Copy one line into your page, and visitors can talk to your agent.'],
    ['first-phone-call', 'Make your first phone call', 'Give the agent a phone number, call it, and have it call you.'],
    ['authentication', 'Your keys', 'A key tells VoxioAgents who is asking. You have two kinds, and only one of them may go in a web page.'],
  ] },
  { title: 'Build the agent', summary: 'What it says, how it hears and speaks, and how it behaves.', photo: 'docsbuild', pages: [
    ['workflows', 'Workflow', 'The plan your agent follows on every call: what it says, when it listens and what it does next.', [
      ['workflows-running', 'How a call moves through steps', 'Where a call starts, what runs next, and how the agent waits for the caller.'],
      ['workflows-values', 'What the agent remembers', 'Steps pass information to each other through named values, called variables.'],
      ['workflows-background', 'Two things at once', 'Let a slow job run in the background while the conversation carries on.'],
      ['workflows-failure', 'When the AI fails', 'What the caller hears if no AI model answers, and how to write that line yourself.'],
      ['customs', 'Change the agent for one call', 'Keep one agent, and change its name, voice or words for a single call.'],
      ['workflows-share', 'Copy, export and import', 'Move a workflow to another agent, or keep a copy as a file.'],
    ]],
    ['steps', 'Steps', 'A step is one thing the agent does. Join a few together and you have a conversation.', [
      ['steps-say', 'Say', 'Speaks words you wrote yourself, exactly as you wrote them.'],
      ['steps-listen', 'Listen', 'Stops and waits for the caller to speak.'],
      ['steps-filler', 'Say something while thinking', 'Says a short line such as “One moment” while a slower step works.'],
      ['steps-ai-reply', 'AI answers', 'The step that does the talking. It hears what the caller said, thinks of a reply and says it out loud.', [
        ['steps-ai-memory', 'Remember and shorten the talk', 'How an AI step remembers the conversation, and keeps long calls quick.'],
        ['voice-emotion', 'Emotion in the voice', 'Let the AI mark where the voice should laugh, whisper or sound calm.'],
      ]],
      ['steps-ai-decision', 'AI thinks', 'Works something out silently, such as whether to book, transfer or end the call.'],
      ['steps-branch', 'Branch', 'Chooses the next step from something the agent already knows.'],
      ['steps-search', 'Search your documents', 'Finds the parts of your PDFs that answer the caller, and hands them to the AI.'],
      ['steps-guide-on-website', 'Use the website', 'Talks to a visitor and works your web page for them at the same time.'],
    ]],
    ['prompt-templates', 'Ready-made prompts', 'Instructions we have written for you. Name one in an AI step and your own prompt gets shorter.'],
    ['ai-models', 'AI models', 'The AI model thinks of the replies. Choose one for each AI step.', [
      ['ai-groq', 'Groq', 'Fast open models. A good first choice for a live call.'],
      ['ai-openrouter', 'OpenRouter', 'One service with models from Google, Anthropic and OpenAI.'],
      ['ai-sarvam', 'Sarvam model', 'A model tuned for Indian languages and Hinglish.'],
      ['ai-bedrock', 'Claude on Bedrock', 'Anthropic’s Claude models, with settings for thinking, effort and cost.'],
    ]],
    ['voice-listening', 'Listening', 'Turning the caller’s voice into words. This is also called speech to text, or STT.', [
      ['voice-listening-deepgram', 'Deepgram Nova', 'Quick and accurate for English and Hindi, with many settings to tune.'],
      ['voice-listening-deepgram-flux', 'Deepgram Flux', 'Works out by itself when the caller has finished speaking.'],
      ['voice-listening-soniox', 'Soniox', 'Follows callers who mix languages in one sentence.'],
      ['voice-listening-sarvam', 'Sarvam', 'Made for Indian languages, and can translate as it listens.'],
    ]],
    ['voice-speaking', 'Speaking', 'Turning the agent’s reply into a voice. This is also called text to speech, or TTS.', [
      ['voice-speaking-sarvam', 'Sarvam', 'Natural Indian voices in eleven languages.'],
      ['voice-speaking-elevenlabs', 'ElevenLabs', 'Expressive voices, and your own cloned voice.'],
      ['voice-speaking-deepgram', 'Deepgram', 'Clear, quick voices, mostly for English.'],
      ['voice-speaking-google', 'Google', 'Google’s Chirp voices, strong across Indian languages.'],
      ['voice-speaking-soniox', 'Soniox', 'Many voices, and every one can speak every language it supports.'],
      ['voice-speaking-resembleai', 'Resemble', 'Your own cloned voice from a Resemble project.'],
      ['voice-speaking-smallest', 'Smallest AI', 'Light, fast voices.'],
      ['voice-speaking-balacoon', 'Balacoon', 'Small open voices that run on our own servers.'],
    ]],
    ['turn-taking', 'How the call behaves', 'When the agent answers, when it stops, and what it does when nobody speaks.', [
      ['turn-taking-who', 'Who speaks when', 'How the agent decides the caller has finished.'],
      ['turn-taking-interruptions', 'Interruptions', 'What happens when the caller talks over the agent.'],
      ['turn-taking-faster', 'Answer faster', 'Settings that remove the pause before a reply.'],
      ['push-to-talk', 'Hold to talk', 'The caller holds a button while speaking and lets go to send.'],
      ['turn-taking-quiet', 'When the caller goes quiet', 'Ask “Are you still there?” instead of leaving a silence.'],
      ['turn-taking-dominance', 'When the caller talks too long', 'Let the agent step in politely when someone repeats or drifts.'],
      ['turn-taking-guard', 'Turn guard', 'Stop noise and small words from cutting the agent off.'],
      ['grounding', 'Check facts before speaking', 'Compare numbers in a reply with what the agent was told.'],
      ['voice-cleanup', 'Sound and text clean-up', 'Small settings for how words are said and how they look in text.'],
    ]],
    ['avatar-setup', 'A face', 'Give the agent a face that moves its lips as it speaks.', [
      ['avatar-setup-faces', 'Add a face', 'Upload a short video or a photo and choose the face in it.'],
      ['avatar-setup-expressions', 'Expressions and transitions', 'Change the face to match the moment, such as a smile or a nod.'],
      ['avatar-setup-lipsync', 'Lip sync', 'Which model moves the lips, and how the voice and picture start together.'],
    ]],
    ['vision', 'Seeing', 'Let the agent look through the caller’s camera or at their shared screen.', [
      ['vision-turn', 'Look once per turn', 'Takes a look each time the caller speaks. Best for questions like “what is this?”'],
      ['vision-running', 'Watch all the time', 'Watches through the whole call and keeps notes for the agent.'],
    ]],
    ['knowledge', 'Your documents', 'Upload PDFs, and the agent can answer from them. Each set is called a knowledge base.', [
      ['knowledge-upload', 'Upload and connect', 'Make a knowledge base, add PDFs and connect it to an agent.'],
      ['knowledge-settings', 'How documents are cut up', 'Choose how long each piece of a document is.'],
      ['knowledge-manage', 'Replace, retry and remove', 'Keep documents current and fix ones that failed.'],
    ]],
  ] },
  { title: 'Put it on your website', summary: 'The button, the face, the chat, and an agent that uses your pages.', photo: 'docssite', pages: [
    ['script-tag', 'One line of code', 'Paste one script into your page. No building and no installing.'],
    ['voice-button', 'Voice button', 'A button on your website. People click it and talk to your agent.', [
      ['voice-button-looks', 'Looks and shapes', 'Choose the shape, the size and what the button shows at each moment.'],
      ['island', 'The island', 'The small bar that shows what the agent hears, says and does during a call.'],
    ]],
    ['avatar', 'Face window', 'A small window with your agent’s face in it, talking.'],
    ['chat', 'Chat window', 'The same agent, for people who would rather type.'],
    ['customising', 'Settings all widgets share', 'Colours, place, words and permission. They work the same on every widget.', [
      ['customising-theme', 'Colours and theme', 'Match the widget to your brand, in light and dark.'],
      ['customising-place', 'Place, drag and show later', 'Choose the corner, let people move it, or show it after a while.'],
      ['customising-words', 'Words and languages', 'Change any word the widget shows, or switch it to Hindi.'],
      ['customising-consent', 'Ask permission first', 'Show a notice before the microphone opens.'],
    ]],
    ['react', 'React', 'The same widgets as React components, and a hook for your own design.'],
    ['sessions', 'Build your own screen', 'Use the call without our button, and design everything yourself.', [
      ['sessions-control', 'Start, stop, mute and type', 'Everything you can tell a call to do.'],
      ['sessions-events', 'Events', 'Everything a call tells you, as it happens.'],
      ['sessions-media', 'Microphone, camera and screen', 'Choose what the visitor sends and what they receive.'],
      ['sessions-participants', 'Who sees and hears whom', 'Name the people in a call and choose who receives sound and picture.'],
      ['sessions-resume', 'Continue a call later', 'Carry on the same conversation after a reload, a lost connection or a break.'],
      ['sessions-pages', 'Moving between pages and tabs', 'Keep one call going while the visitor moves around your site.'],
      ['sessions-testing', 'Testing your code', 'Run a call in automated tests, and read what the SDK is doing.'],
    ]],
    ['web-actions', 'Let it use your website', 'The agent can click, scroll and fill in forms while it talks.', [
      ['web-actions-list', 'What it can do', 'Every action, with what the visitor sees.'],
      ['web-actions-safety', 'Payments and passwords', 'What the agent may never do, and what it must ask about first.'],
      ['web-actions-visitor', 'When the visitor clicks too', 'Decide who goes first when both use the page.'],
      ['web-actions-looks', 'Cursor, ring and bar', 'What visitors see while the agent works.'],
      ['web-actions-custom', 'Your own actions', 'Teach the agent to do something only your site can do.'],
      ['web-actions-map', 'How it learns your site', 'Build a map of your pages so the agent knows where things are.'],
      ['web-actions-sees', 'What it can see', 'Exactly what is sent from a page, and how to hide a part.'],
      ['web-actions-helpers', 'Helpers for developers', 'The small functions behind web actions, if you want to use them directly.'],
    ]],
  ] },
  { title: 'Phone', summary: 'Numbers, menus, passing a call on and calling people.', photo: 'docsphone', pages: [
    ['phone-numbers', 'Connect a number', 'Choose which agent answers a phone number.'],
    ['phone-routing', 'Menus and routing', '“Press 1 for appointments.” Choose what happens before or instead of the agent.'],
    ['phone-transfer', 'Pass the call on', 'Send a caller to another agent or to a person.'],
    ['phone-calls', 'Call someone', 'Have the agent ring a number, with details for that person.'],
    ['phone-schedule', 'Call later', 'Choose a date and time for the call.'],
    ['phone-callback', 'Call back after a missed call', 'If someone rings back, let the agent remember why you called.'],
  ] },
  { title: 'Watch and improve', summary: 'Past calls, recordings, usage, and stepping into a live call.', photo: 'docswatch', pages: [
    ['testing', 'Test before going live', 'Talk to the agent the way a difficult caller would.'],
    ['session-history', 'Past calls', 'Read what was said on any call, and see how it ended.'],
    ['recordings', 'Recordings', 'What is recorded, where to find it and how to turn it off.'],
    ['sessions-usage', 'Minutes and tokens used', 'See how much an agent has been used, by hour, day, week or month.'],
    ['webhooks', 'Messages to your server', 'Get each conversation on your own server while it happens. These messages are called webhooks.'],
    ['takeover', 'Step into a live call', 'Whisper a hint to the agent, or take over and speak yourself.'],
    ['split-test', 'Measure the difference', 'Show the widget to some visitors and compare them with the rest.'],
  ] },
  { title: 'For developers', summary: 'Manage everything from your own server.', photo: 'docscode', pages: [
    ['server', 'Server SDK', 'Create agents, place calls and read results from your own code.', [
      ['flows', 'Create, read, change and delete agents', 'Everything you can do to an agent from code.'],
    ]],
    ['environments', 'Servers and addresses', 'Which VoxioAgents servers your code talks to.'],
    ['http', 'Without the SDK', 'Use VoxioAgents from any language with plain HTTP requests.', [
      ['http-flows', 'Agents over HTTP', 'Every address for agents, keys, numbers, faces and documents.'],
      ['http-text', 'Text conversations over HTTP', 'Talk to an agent by text from any program.'],
      ['http-voice', 'The voice connection', 'How a browser or app connects for a live call.'],
      ['http-messages', 'Live messages', 'Every message that travels during a call, in both directions.'],
    ]],
    ['errors', 'Errors', 'What each error means and what to do about it.', [
      ['errors-browser', 'In the browser', 'Problems a visitor can run into, and what to show them.'],
      ['errors-server', 'On your server', 'Every code the server can send back.'],
    ]],
    ['settings', 'Every setting, A to Z', 'One list of every setting, with a link to where it is explained.'],
    ['legacy', 'Older names', 'Names from version 1 that still work, and what to use now.'],
  ] },
  { title: 'Help', summary: 'Fixes, common questions and complete examples.', photo: 'docshelp', pages: [
    ['troubleshooting', 'Something is wrong', 'Find what you are seeing, and the fix.'],
    ['faq', 'Common questions', 'Short answers to what people ask most.'],
    ['not-ready', 'Not ready yet', 'Things you may come across that do not work yet, so you do not lose time on them.'],
    ['recipes', 'Recipes', 'Complete agents to copy and change.', [
      ['recipe-clinic', 'A clinic receptionist', 'Answers questions, takes a booking and says goodbye.'],
      ['recipe-menu', 'A phone menu that reaches a person', 'Press a key for the agent or the front desk.'],
      ['recipe-shop', 'A guide on a shopping site', 'Finds products and fills in the form with the visitor.'],
    ]],
  ] },
]

export type DocPage = {
  slug: string
  title: string
  summary: string
  area: Area
  /** The pages above it, nearest last. */
  above: DocPage[]
  pages: DocPage[]
}

/** Every page in reading order, so previous and next walk the menu from top to bottom. */
export const PAGES: DocPage[] = []

const read = (area: Area, entries: Entry[], above: DocPage[]): DocPage[] =>
  entries.map(([slug, title, summary, inside = []]) => {
    const page: DocPage = { slug, title, summary, area, above, pages: [] }
    PAGES.push(page)
    page.pages = read(area, inside, [...above, page])
    return page
  })

/** The top pages of each area. */
export const TREE: { area: Area; pages: DocPage[] }[] = AREAS.map((area) => ({ area, pages: read(area, area.pages, []) }))

const bySlug = new Map(PAGES.map((p) => [p.slug, p]))
export const pageBySlug = (slug: string) => bySlug.get(slug)

/** Addresses the docs used before, so old links keep working. */
export const MOVED: Record<string, string> = {
  'workflows-patterns': 'recipes', 'steps-ai-settings': 'ai-models', voice: 'voice-listening',
}

export const DOCS_URL = 'https://voxio.in/docs'
