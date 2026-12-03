# LiveKit setup and token flow (guide Day 7)

## One-time setup
1. Create a free project at livekit.io (Build plan, no card). Free-plan limits are hard caps: when
   exceeded, new requests fail instead of billing you. Check the numbers in the dashboard.
2. Project Settings > Keys: create a key. Put these in `stagelink/.env` (never commit or paste them):
   ```
   LIVEKIT_URL=wss://<your-project>.livekit.cloud
   LIVEKIT_API_KEY=...
   LIVEKIT_API_SECRET=...
   ```
3. Restart the backend. Without these, the start/join endpoints answer `503` instead of crashing.

## How it works
- The Django API is the only thing that knows the secret. It signs short-lived JWTs (default 10 minutes,
  `LIVEKIT_TOKEN_TTL_SECONDS`) that carry the permissions, so clients cannot grant themselves more.
- Host token (`POST /api/streams/<id>/start/`): join, publish, subscribe, publish data.
- Viewer token (`GET /api/streams/<id>/join/`): join and subscribe only. No publish, no data messages
  (chat goes through our own WebSocket, not LiveKit).
- The LiveKit room name is random, stored on the Stream, never returned by list/detail endpoints, and
  appears only inside signed tokens.
- A creator can have one live running at a time. Calling `start` again while live re-issues a token so the
  host can reconnect after a network drop.

## Check it with curl (the Day 7 "done when")
```
API=http://127.0.0.1:8000/api
# 1. log in as an ACTIVATED creator
ACCESS=$(curl -s -X POST $API/auth/login/ -H 'Content-Type: application/json' \
  -d '{"username":"YOU","password":"PASS"}' | python -c 'import sys,json;print(json.load(sys.stdin)["access"])')
# 2. create + start a stream
ID=$(curl -s -X POST $API/streams/ -H "Authorization: Bearer $ACCESS" -H 'Content-Type: application/json' \
  -d '{"title":"Test live"}' | python -c 'import sys,json;print(json.load(sys.stdin)["id"])')
curl -s -X POST $API/streams/$ID/start/ -H "Authorization: Bearer $ACCESS"
# 3. as any signed-in user, get a watch token
curl -s $API/streams/$ID/join/ -H "Authorization: Bearer $ACCESS"
```
Paste the returned token at jwt.io to inspect its grants (the token itself is not secret-bearing, but treat
it as a short-lived credential).

## Not done yet (next steps)
- Closing the LiveKit room and finalising recording on `end` (replays phase).
- Web LiveRoom with `livekit-client` (Day 8) and chat consumer (Day 9). `chat_ws_path` is already in the
  join response so the contract will not change.

## Free local LiveKit server (no cloud account needed)
For development you can run LiveKit on your own machine. Download the `livekit-server` binary for your OS from
https://github.com/livekit/livekit/releases, then:
```
livekit-server --dev
```
and use these in `stagelink/.env` (they are LiveKit's published dev placeholders, never use them in production):
```
LIVEKIT_URL=ws://127.0.0.1:7880
LIVEKIT_API_KEY=devkey
LIVEKIT_API_SECRET=secret
```
Restart the backend. If the backend runs in Docker, the browser still connects to `ws://127.0.0.1:7880` directly,
so this works as long as LiveKit runs on the same machine as your browser.

## Trying the web pages (Day 8)
1. Log in as an activated creator and open `http://localhost:5173/studio/live` (or the dashboard's Go Live button).
2. Title, Preview camera (allow permissions), Go live.
3. In a second browser or a private window, sign in as another user and open `/live` or the shared link `/live/<id>`.
4. You should see the host's video and, after a click on "Tap to turn on sound" if shown, hear audio.
Camera access needs `localhost` or HTTPS. Testing from a phone on your Wi-Fi needs HTTPS.
