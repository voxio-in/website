Our SDK is for JavaScript. From Python, PHP, Go or anything else, send the requests yourself. It is the same thing underneath.

## Your first request

```bash tab:curl
curl https://gpu.data.voxio.in/flow/list -H "user_api_key: $VOXIO_SECRET_KEY"
```
```python tab:Python agents.py
import os, requests

r = requests.get(
    "https://gpu.data.voxio.in/flow/list",
    headers={"user_api_key": os.environ["VOXIO_SECRET_KEY"]},
)
r.raise_for_status()
print(r.json())
```

## How requests look

- Your key goes in a header: `user_api_key` for the account key, `flow_api_key` for the flow key. Some requests need both.
- Data is sent as JSON, with the header `content-type: application/json`.
- Files are sent as a form, like an upload on a web page.

## What an error looks like

```json
{
  "detail": "Flow does not exist.",
  "error": { "code": "not-found", "message": "Flow does not exist.", "details": null, "request_id": "a91c…" }
}
```

The same `request_id` is in the `x-request-id` header. Send it to us if you need help. All codes are in [Errors on your server](errors-server).

## In this section

@pages
