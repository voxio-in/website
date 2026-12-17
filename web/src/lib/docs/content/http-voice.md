Connect a voice call yourself, without our browser SDK. You need this for a mobile app or a device. On a website, use [a widget](voice-button) or [createSession](sessions), which do all of this for you.

Voice uses **WebRTC**, the standard way for live sound on the internet. Your platform needs a WebRTC library. All requests are at `https://gpu.voice.voxio.in`.

## The steps

@path Get a token > Get the servers > *Send your offer* > Use the answer

### 1. Get a token on your server

A flow key in an app can be read by others. A token is safer: it works once, for one minute.

```bash
curl -X POST https://gpu.voice.voxio.in/v1/tokens -H "flow_api_key: $VOXIO_FLOW_KEY"
```

```json
{ "token": "vt_…", "expires_in": 60 }
```

### 2. Get the servers

`GET /rtc/ice-servers`, with the same `token` header, gives you the servers that help two sides find each other. Pass them to your WebRTC library.

### 3. Send your offer

Make a connection with a microphone and a data channel named `web_actions`. Create an offer and send it:

```bash
curl -X POST https://gpu.voice.voxio.in/rtc/offer/audio \
  -H "token: vt_…" \
  -H "content-type: application/json" \
  -d '{ "sdp": "v=0…", "type": "offer", "customs": {} }'
```

Give the `sdp` from the answer to your library, and the talk begins.

@set sdp | Your offer | text | required | Made by your WebRTC library.
@set type | What it is | `"offer"` | required | Always this.
@set customs | Changes for this call | names with values | none | See [Change the agent for one call](customs).
@set session_id | Your own id | text | made for you | Or the id of a chat to carry on.
@set participants | Who receives what | a list | one visitor who hears the agent | See [Who sees and hears whom](sessions-participants).
@set recording | Record it | `true` or `false` | the agent’s own setting | See [Recordings](recordings).
@set resume | Go on with a call | `true` or `false` | `false` | Needs `session_id` and `resume_token`.
@set resume_token | Proof that it was yours | from the last answer | none | You get a new one each time. It works once.

The data channel carries everything that isn’t sound. See [Messages during a call](http-messages).
