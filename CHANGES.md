# Stage Link – Phase 0 security patch (guide Days 1 and 3)

## Do this yourself first
1. `stagelink/.env` was NOT git-ignored (`.gitignore` only had `.env/` and `.env.*`). If the repo was ever pushed
   or shared, rotate the Daraja key, secret and passkey. This patch ignores `.env` and adds `.env.example`.
   The real `.env` is deliberately left out of the patched zip.
2. Generate a Django secret key and put it in `.env` as DJANGO_SECRET_KEY:
   `python -c "from django.core.management.utils import get_random_secret_key as g; print(g())"`
   The old hard-coded key is in your git history, so treat it as burned.
3. `cd stagelink && pip install -r requirements.txt && python manage.py migrate && python manage.py test`

## What changed
- settings.py: SECRET_KEY, DEBUG, ALLOWED_HOSTS, CORS allow-list, M-Pesa env/base URL now come from env vars.
  CORS_ALLOW_ALL_ORIGINS is off. Server refuses to boot with DEBUG off and no secret key.
  Removed BASE_DIR from STATICFILES_DIRS (would expose source via collectstatic).
- payments: new PaymentTransaction model (+ migration 0001), admin (read-only).
- Callback rewrite: matched by CheckoutRequestID, row-locked, idempotent, verifies amount + receipt,
  rejects duplicate receipts, optional Daraja STK Query check (MPESA_VERIFY_CALLBACK=true), always ACKs Safaricom.
- Bug fixed: the old callback read AccountReference from CallbackMetadata, which Daraja does not send,
  so real payments would likely never have activated anyone.
- POST /api/payments/mpesa/ now returns transaction_id; new GET /api/payments/<id>/status/ for polling
  (owner only). Frontend Payment.jsx should poll it instead of assuming success.
- mpesa.py: timeouts, sandbox/prod switch, stk_query().
- 12 tests in payments/tests.py, including the original forged-callback exploit.

## Next (guide Day 2, then 4)
Docker Compose with Postgres + Redis, then Channels + a JWT-authenticated echo WebSocket.

---

# Phase 0, part 2 (guide Days 2 and 4)

## Run it
```
cp stagelink/.env.example stagelink/.env   # then fill in the secrets (or keep your existing .env)
docker compose up --build                  # Postgres 16 + Redis 7 + Daphne backend + Vite frontend
```
Backend: http://127.0.0.1:8000, frontend: http://127.0.0.1:5173. Migrations run on backend start.
Without Docker nothing changes: no `DB_NAME` means SQLite, no `REDIS_URL` means an in-memory channel layer.

## What changed
- docker-compose.yml, stagelink/Dockerfile, frontend/Dockerfile and .dockerignore files.
- settings.py: Postgres via DB_* env vars, Redis channel layer via REDIS_URL, ASGI_APPLICATION, daphne/channels apps.
- New `realtime` app: `JWTAuthMiddleware` (access token in `?token=`), `EchoConsumer` at `ws/echo/`
  (rejects unauthenticated sockets with close code 4401, 500-char cap, broadcasts to all connected users).
  asgi.py now routes HTTP to Django and WebSockets to Channels behind AllowedHostsOriginValidator.
- 4 WebSocket tests (no token, bad token, two users chatting, blank/oversize messages). 16 tests total, all passing.
- Token blacklist app enabled. `BLACKLIST_AFTER_ROTATION` was set but had no effect without it.
  frontend/src/api/axios.jsx now saves the rotated refresh token (otherwise the 2nd refresh would fail once
  blacklisting is on) and reads the API URL from VITE_API_URL.

## Quick manual check (guide Day 4: "two tabs chat")
Log in on two browsers, then in each devtools console:
```
const ws = new WebSocket(`ws://127.0.0.1:8000/ws/echo/?token=${localStorage.access}`);
ws.onmessage = e => console.log(e.data);  ws.send(JSON.stringify({text: "hi"}));
```
Access tokens last 5 minutes, so re-read `localStorage.access` when reconnecting.

## Not verified here
Docker itself (no daemon in my environment): the compose file parses and the settings switch correctly,
but run `docker compose up --build` once and tell me if anything fails.

## Next
Day 5: OpenAPI schema (drf-spectacular) + agree the WebSocket event vocabulary; then Day 6 frontend
route guards + TanStack Query; Day 7 LiveKit token endpoint.

---

# Day 5: API contract

- drf-spectacular installed. Live docs: `/api/docs/` (Swagger), `/api/redoc/`, raw schema `/api/schema/`.
- Auth and payments views annotated; schema validates with zero warnings. Committed as `docs/openapi.yaml`.
  Web and Android should generate or follow this file; never hand-write field names.
- `stagelink/realtime/events.py` holds the WebSocket event names and close codes; mirrored in
  `frontend/src/lib/wsEvents.js`. Full contract in `docs/WEBSOCKET_EVENTS.md`.
- 20 tests passing. One test fails if `docs/openapi.yaml` is stale (regenerate with
  `python manage.py spectacular --file ../docs/openapi.yaml`). If it fails only after a package upgrade,
  just regenerate.

## Known issue spotted, not yet fixed
`register` reads `data['username']` etc. directly, so a missing field returns a 500, and anyone can
self-register as `creator`. The creator still has to pay to go live, so this is not an exploit, but
we should switch it to `RegisterRequestSerializer` validation (it is already written) during Day 6.

---

# Day 6: real auth on the frontend + guards

## Backend
- `register` now validates with `RegisterRequestSerializer`: missing fields give 400 (was a 500), unique username and
  email (case-insensitive), Django password validators, phone must be 2547XXXXXXXX, role limited to user/creator.
  Responses keep `{"error": "<first message>"}` and add `{"fields": {...}}` for per-field errors.
  User + profile creation is wrapped in one transaction.
- `GET /api/auth/me/` now returns `can_go_live` (false for fans). `docs/openapi.yaml` regenerated.
- 29 backend tests passing (9 new for register and /me).

## Frontend (new: `npm install` to pick up @tanstack/react-query)
- `src/api/auth.js` and `src/api/payments.js`: typed endpoint modules plus a token store.
- `src/hooks/useAuth.js`: `useAuth()` returns `{ user, isLoading, isAuthenticated, signIn, signOut }`;
  `homeFor(user)` decides the post-login landing page. `/me` is cached under the `["me"]` query key.
- `src/app/guards.jsx`: `RequireAuth` and `RequireRole role="creator" [activated]`, usable as layout routes.
  Unauthenticated users go to /login and return to the page they wanted. Creators who have not paid are sent
  to /payment when they open /livestream.
- `App.jsx`: creator pages wrapped in `RequireRole`, `/livestream` also needs activation, `/user/profile`
  needs sign-in. `main.jsx` adds `QueryClientProvider`.
- `Login.jsx` and `Register.jsx` use the new modules (auto-login after register; creators land on /payment,
  fans on /). Login now says "could not reach the server" instead of "invalid password" on network errors.
- `Payment.jsx` rewritten (it was 23 lines): starts the STK push, polls `/payments/<id>/status/` every 3s
  (gives up after 2 minutes), shows pending/failed/retry states, and on success reloads `/me` and opens the
  dashboard. This closes the loop on the hardened callback.
- Lint clean and `vite build` passes. No frontend test runner is set up yet.

## Behaviour changes to be aware of
- `/events` (the creator events page) is now creator-only. When the public events page lands (guide
  route `/e/:slug`) it will be a separate route.
- Refresh tokens rotate and old ones are blacklisted, so two tabs refreshing at the exact same moment can
  log one out. Acceptable for now; revisit if it annoys anyone.

## Not verified
I could not click through the UI against a live backend or a real Daraja sandbox here; verified by
tests, lint and a production build. First manual pass: register as creator, watch /payment poll, pay in sandbox.

## Next (Day 7)
LiveKit Cloud project plus `POST /api/streams/<id>/token`-style endpoint that issues short-lived tokens
(publisher for the host, subscriber for viewers), with tests and an OpenAPI entry.
You will need to create the LiveKit Cloud project and give me `LIVEKIT_URL`, API key and secret
(put them in `.env`, never in chat).

---

# Day 7: LiveKit token endpoints

- New `streams` app: `Stream` model (+ migration, admin) with status scheduled/live/ended and a random,
  never-exposed `livekit_room`.
- `streams/livekit.py`: signs LiveKit tokens with the `livekit-api` package. Host token can publish;
  viewer token is watch-only and cannot publish data. TTL from `LIVEKIT_TOKEN_TTL_SECONDS` (default 600).
- Endpoints (all in `docs/openapi.yaml`):
  `POST /api/streams/` (activated creators), `GET /api/streams/live/` and `GET /api/streams/<id>/` (public),
  `POST /api/streams/<id>/start/` (host: goes live, returns publisher token; repeat call re-issues a token),
  `POST /api/streams/<id>/end/` (host, idempotent), `GET /api/streams/<id>/join/` (signed-in viewer, must be live).
- Rules enforced and tested: only the host starts or ends; one live at a time per creator; ended streams cannot
  restart or be joined; missing LiveKit config returns 503 and leaves the stream scheduled.
- `frontend/src/api/streams.js` endpoint module. `docs/LIVEKIT.md` has setup and a curl walkthrough.
- Dev fallback `SECRET_KEY` lengthened (it was shorter than the 32 bytes JWT libraries recommend).
- 45 backend tests passing, no network needed (fake keys). Schema validates with zero warnings.

## Needs you
- Create the LiveKit project and fill the three `LIVEKIT_*` values in `.env`, then run the curl check in
  `docs/LIVEKIT.md`. I have only tested against locally signed tokens, not a real LiveKit server.
- Installing deps: `livekit-api` depends on PyJWT. In Docker this is clean; on some Debian/Ubuntu hosts pip may
  complain that system PyJWT cannot be uninstalled. Use a venv, or `pip install --ignore-installed PyJWT -r requirements.txt`.

## Next (Day 8)
Web `LiveRoom`: creator publisher and viewer subscriber in two tabs with `livekit-client`.

---

# Day 8: the web LiveRoom

## New pages (frontend)
- `/studio/live` (`GoLive.jsx`, activated creators): title, category, quality (360p/540p/720p), camera preview,
  Go live, mic and camera toggles, live timer, viewer count, shareable link, End live. Creates the stream only when
  you press Go live (no orphan "scheduled" rows from previews).
  Handles: permission denied or no camera messages, reconnecting badge, a "connection dropped" screen with a
  Reconnect button (fresh token, new tracks, same stream), warning when closing the tab while live, and ending the
  stream on the way out so it does not stay live.
- `/live/:id` (`WatchLive.jsx`, signed-in users): joins with a watch-only token, shows the host video, handles
  browser autoplay rules ("Tap to turn on sound"), host stepped away, disconnected (Rejoin), and "live has ended"
  (polls the server every 10 s). Joining again fetches a fresh token each time.
- `/live` (`LiveNow.jsx`, public): lists live streams, refreshes every 10 s.
- Wiring: dashboard Go Live button, landing page Live nav link, `features/live/` helpers (`liveRoom.js`,
  `VideoTile.jsx`). `livekit-client` added to package.json (run `npm install`). Lint clean, `vite build` passes.

## Verified against a real LiveKit server
I ran `livekit-server --dev` (v1.13.11) and drove it with the Python SDK using tokens from our endpoints:
- Both host and viewer tokens are accepted by a real server.
- Host can publish audio; the viewer receives the host's track.
- Viewer publishing is rejected; a viewer's data message never reaches the host.
This checks the backend half end to end. It is not a browser test: I could not run a browser with a camera here.

## Known limitations (planned)
- If a host's browser or machine dies without a clean exit, the stream stays "live" in the database. The proper
  fix is a LiveKit webhook (room finished, participant left) that marks it ended; it is needed for recording anyway
  and will come with the replays phase.
- No chat yet (Day 9). The page says so.
- Viewer counts come from LiveKit presence in the room, and are approximate.

## Next (Day 9)
Live chat in the room: per-stream Channels consumer with persisted messages (`offset_ms` for chat replay),
history endpoint, and a chat panel on both pages.
