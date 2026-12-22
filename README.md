# Kribble — Internal Ops Console

The React app Kribble's operations team uses to verify daycare centres, manage
listings and see who is on staff. It talks to the FastAPI backend in
`D:\KINDERLY\backend`.

## Running it

The console needs the API running. Two terminals:

**1. The API**

```bash
cd D:/KINDERLY/backend && ./venv/Scripts/python.exe -m uvicorn app.main:app --reload
```

**2. This app**

```bash
cd D:/KINDERLY/Internal_ops/test3 && npm run dev
```

Then open http://localhost:5173.

Vite proxies `/api/*` to `http://127.0.0.1:8000` (see `vite.config.js`), so
everything is same-origin in development and there is no CORS to configure.
Copy `.env.example` to `.env` if you need to point somewhere else.

## Signing in

Only accounts with an `OPS_*` role can get in — a daycare owner who signs in
correctly is still refused, by design. Create a staff account with the backend
script:

```bash
cd D:/KINDERLY/backend && ./venv/Scripts/python.exe scripts/create_ops_user.py
```

## What is live and what is not

| Screen | Source |
| --- | --- |
| Login | `POST /v1/auth/login`, `GET /v1/auth/me` |
| Dashboard — stat cards, queue, centre status | `/v1/ops/*` |
| Dashboard — revenue, subscriptions, cities, activity | mock |
| Verification Center | `/v1/ops/verification-requests/*`, `/v1/ops/documents/*` |
| Daycare Centers | `/v1/ops/daycares/*` (incl. the map pin) |
| Users & Admins | `/v1/ops/users/*` |
| Support Tickets | `/v1/ops/tickets/*` |
| Subscriptions, Reports, Notifications, Settings | mock |

The mock screens are waiting on backends that do not exist yet — there is no
billing or notification API. Their data lives in `src/data/`.

`src/data/tickets.js` is now unused by any screen and is kept only as a
reference for the shapes the UI was built against.

## How the API layer is put together

```
src/lib/apiClient.js    fetch wrapper: base URL, bearer token, envelope
                        unwrapping, ApiError, silent refresh on 401
src/lib/tokens.js       where the access + refresh tokens are stored
src/lib/mappers.js      API records -> the shapes the components render
src/api/auth.js         one function per auth endpoint
src/api/ops.js          one function per /v1/ops endpoint
src/hooks/useApiResource.js   load + abort + reload
src/hooks/useServerTable.js   search, filters and paging as query params
```

Nothing calls `fetch` directly, and no component reads a snake_case field —
if a label looks wrong on screen, `mappers.js` is the file to open.

## Roles

`OPS_SUPER_ADMIN` and `OPS_REVIEWER` can decide verifications. `OPS_FINANCE`
and `OPS_READONLY` see the same screens read-only; the decision buttons and
bulk actions are hidden for them. The backend enforces this too — the UI just
avoids offering a button that would 403.

Support is a separate permission, not the same list. `OPS_SUPPORT` can work a
ticket — reply, triage, resolve, close — and still cannot approve a centre,
because answering a parent and verifying a business are different jobs. See
`can("support")` in `src/context/AuthProvider.jsx` and `OpsAgent` in the
backend's `ops_support.py`.
