Read this once. Every word is used the same way on every page.

## The main words

| Word | What it means | Example |
|---|---|---|
| **Agent** | The one who talks to people. In the dashboard and in code it is called a **flow**. | The receptionist of Sunrise Dental |
| **Flow** | One agent with everything that belongs to it: its workflow, voice, behaviour, face and phone numbers. | “Sunrise front desk” |
| **Workflow** | The plan the agent follows on every call. | Greet, listen, answer, listen again |
| **Step** | One thing in that plan. In code it is called a **node**. | Say “Hello” |
| **Setting** | One thing you can change. In code it is called a **parameter**. | How fast the voice speaks |
| **Session** | One conversation, from hello to goodbye: a phone call, a web call or a chat. | This morning’s call from Priya |
| **Turn** | One go at speaking. The caller has a turn, then the agent. | “Are you open on Saturday?” |
| **Prompt** | What you write to tell the AI who it is and what to do. | “You are the receptionist at Sunrise Dental…” |
| **Variable** | A piece of information with a name, kept during a call. | `user_input`: what the caller just said |

## Words about voice

| Word | What it means |
|---|---|
| **Speech to text (STT)** | Turns a voice into written words. The dashboard calls it **Listening**. |
| **Text to speech (TTS)** | Turns written words into a voice. The dashboard calls it **Speaking**. |
| **Provider** | The company that does one of these jobs, such as Deepgram or Sarvam. VoxioAgents connects to them for you. |
| **Interruption** | The caller talks while the agent is talking. |
| **Lip sync** | Moving a face’s mouth to match the voice. |

## Words about code

You can skip these until you need them.

| Word | What it means |
|---|---|
| **Key** | A long text that proves who is asking, like a password for programs. See [Your keys](authentication). |
| **SDK** | Code we wrote so yours can be short. Ours is called `voxioagent`. |
| **Widget** | A ready-made piece for your website: the button, the face window or the chat. |
| **JSON** | A way to write settings as text that programs can read: names and values inside curly brackets. |
| **Webhook** | A message VoxioAgents sends to your server when something happens on a call. |
| **HTTP** | How programs talk to each other over the internet. |

## Where things are in the dashboard

| Page | What it is for |
|---|---|
| **Home** | Recent conversations from all your agents |
| **Flows** | Your agents, and the button to make a new one |
| **Voices** | Listening and speaking setups you saved, to use in any agent |
| **Avatars** | Faces you uploaded |
| **Knowledge** | Documents your agents can look things up in |
| **Developers** | Your account key |

Open an agent from **Flows** and you see its own tabs:

| Tab | What it is for | Read |
|---|---|---|
| **Overview** | Its key, its status and what to do next | [Your keys](authentication) |
| **Test** | Talk to it, chat with it or have it call you | [Test before going live](testing) |
| **Workflow** | What it says and does | [Workflow](workflows) |
| **Voice** | How it hears and how it sounds | [Listening](voice-listening), [Speaking](voice-speaking) |
| **Behaviour** | When it answers, and what it does if interrupted | [How the call behaves](turn-taking) |
| **Avatar** | Its face | [A face](avatar-setup) |
| **Vision** | What it can see | [Seeing](vision) |
| **Numbers & calls** | Phone numbers, and calling people | [Phone](phone-numbers) |
| **Webhook** | Messages to your server | [Webhooks](webhooks) |

The list of agents also shows a status. **Not tried** means nobody has talked to it yet. **Live** means it had a conversation recently. **Quiet** means it had some, but not lately.
