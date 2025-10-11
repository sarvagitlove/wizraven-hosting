# Key Handling Modes — Spec and Contracts

Last updated: 2025-10-08

This document specifies the supported API key handling modes, backend API contracts, frontend UI flows, security requirements, edge cases, and a small test matrix. The goal is to give developers and product owners a clear contract for implementing the four key-handling modes: Demo, Enhanced, Remember, and Save-on-server (encrypted).

## Goals

- Provide privacy-first options for users who do not want their provider keys persisted server-side.
- Allow an opt-in, encrypted server-side save for users who prefer not to re-enter keys and consent to server storage.
- Support a demo (server-provided) key for users who want to try the app without providing their own key.
- Make behavior explicit in the UI: show which mode is active and provide consent & revocation UX for saved keys.

## Modes (user-facing)

1. Demo Mode
   - Uses the server's global key (CEREBRAS_API_KEY) for LLM calls.
   - No user key required. Useful for trial/demo users.
   - UI: labeled "Demo (server key)" with an informational tooltip explaining possible logging and rate limits.

2. Enhanced Mode (memory-only)
   - The user pastes their provider API key into the browser. The key is kept only in application memory (React state / context) for the current tab/session.
   - Key is attached to each `/api/chat` request in the request body and used for that call only; it is not persisted to localStorage or saved on the server.
   - On page reload the key is cleared unless the user also opts into "Remember".
   - UI: labeled "Enhanced (session-only)" and a masked input; an optional "Remember this key" checkbox is provided.

3. Remember Key (localStorage — optional)
   - When the user toggles "Remember", the key is persisted in browser `localStorage` under `cerebras_api_key`.
   - This is a convenience option and is clearly labeled as storing the key locally on the device (not the server).
   - UI: masked input with a clear/delete button and a warning about device-level exposure.

4. Save on Server (encrypted, opt-in)
   - User explicitly consents to server storage. The server encrypts the key at-rest using Fernet with `ENCRYPTION_KEY` (or cloud KMS recommended) and stores only metadata + the encrypted blob in the DB (Supabase `user_keys`).
   - Server returns only metadata (created_at, last_used, key_hash) when queried; raw keys are never returned.
   - UI: Consent checkbox, explanation of how the key will be stored, and a revoke/delete button.

## High-level flow rules

- Frontend keeps a canonical `KeyContext` with shape { mode: 'demo'|'enhanced'|'remember'|'saved', sessionKey?: string, rememberedKeyPresent?: boolean, savedKeyPresent?: boolean }. Components read from context.
- Any UI that accepts an API key must provide a consent checkbox for server storage and a masked input with copy/clear controls.
- `/api/chat` accepts an optional `api_key` in the request body. If present, the server uses it for that single request only and does NOT persist it.
- If `api_key` is not present and the server has a global `CEREBRAS_API_KEY` configured, the server may use it (Demo mode server-side fallback).
- When a user chooses Save-on-Server, frontend calls `POST /api/settings/key` with { api_key, consent: true }. The backend will validate, encrypt, and store the key.
- Server must not log raw API keys. Audit logs must store only a key-hash (HMAC) and metadata.

## API Contracts

Note: paths are relative to server root (FastAPI endpoints implemented in `backend/app/main.py`). Use JSON; all responses include HTTP status codes.

### GET /api/enhanced_available

Purpose: Check whether the server has a demo/global key available.

Response 200:
{
  "available": true | false,
  "note": "optional human-friendly note"
}

Errors: 500 on server error.

### POST /api/chat

Purpose: Send a chat request. Optional `api_key` field allows memory-only / per-call key usage.

Request JSON:
{
  "text": "user text",
  "context": { /* optional conversation context */ },
  "api_key": "sk-xxxx" // optional; if present used for this call only
}

Behavior:
- If `api_key` provided: create per-call LLM client with that key and call analyze. Do NOT persist or log the key.
- Else if server env `CEREBRAS_API_KEY` present: use that key (demo flow).
- Else if the currently authenticated user has a saved key in DB and chooses to use saved key mode (server-side saved), use it (decrypted in-memory briefly).

Response 200:
{
  "reply": "assistant text",
  "structured": {...} // optional structured JSON produced by AnalyzerAgent
}

Errors:
- 400: missing text
- 401: authentication required (if the endpoint is gated)
- 429: rate limited
- 500: LLM or server error

Security notes:
- The server must redact `api_key` from logs. If request logging is enabled, replace any 'api_key' value with '<REDACTED>'.

### POST /api/settings/key

Purpose: Save a user's API key (encrypted) with explicit consent.

Request JSON:
{
  "api_key": "sk-...",
  "consent": true
}

Behavior:
- Validate `consent` is true; otherwise return 400.
- Encrypt `api_key` with Fernet using `ENCRYPTION_KEY` (server config) or use KMS as preferred.
- Store encrypted blob, `user_id`, and metadata (created_at, key_hash) in `user_keys` table.
- Return metadata only.

Response 200:
{
  "saved": true,
  "metadata": {
    "created_at": "2025-10-08T...Z",
    "last_used": null,
    "key_hash": "hmac-sha256-..."
  }
}

Errors:
- 400: consent missing
- 503: encryption key not configured (ENCRYPTION_KEY missing) — server should reject server-side save and instruct client to use Enhanced mode.

### GET /api/settings/key

Purpose: Return metadata about saved key for the requesting user (no raw key).

Response 200:
{
  "saved": true | false,
  "metadata": { "created_at": "...", "last_used": "...", "key_hash": "..." }
}

### DELETE /api/settings/key

Purpose: Delete the saved key for the requesting user.

Response 200: { "deleted": true }

Errors: 404 if not found.

## Frontend UI flows (components)

Goal: unify into a single `KeyModal` / `KeyPanel` and a `KeyContext` provider used by `Sidebar`, `ChatWindow`, and `Settings`.

Shared controls:
- Mode selector (Demo, Enhanced, Remember, Save-on-server)
- Masked API key input with show/hide toggle
- Optional "Remember this key" checkbox (for local storage)
- Save-to-server consent checkbox (shown only if selecting Save-on-server)
- Save/Apply and Clear/Forget buttons

Behavior details:

- When user enters a key and selects Enhanced (memory-only): store in KeyContext.sessionKey and set mode to 'enhanced'. Do not write to localStorage or call server save endpoint.
- If user checks "Remember", persist the key to localStorage and set mode to 'remember'. Set `rememberedKeyPresent=true` in context.
- If user opts to Save-on-server and checks consent: POST to `/api/settings/key` with { api_key, consent:true }. On success, set mode to 'saved' and set `savedKeyPresent=true`.
- Demo mode is selected when user chooses Demo, or if no key present and server indicates demo available; show a non-dismissible info banner when demo used.

Multi-tab behavior:
- Memory-only Enhanced mode is per-tab. If the same user opens another tab, the other tab does not have access to the session key unless the user pastes it there or uses Remember.
- localStorage changes should dispatch storage events to other tabs to update `rememberedKeyPresent` and reload masked display if desired.

SSR considerations:
- All direct `localStorage` access must run inside `useEffect` or be guarded with `typeof window !== 'undefined'` to avoid Next.js SSR errors.

## Data models & shapes (Pydantic-ish)

ChatRequest:
- text: str
- context: Optional[dict]
- api_key: Optional[str]

SavedKeyMetadata:
- user_id: str
- encrypted_blob: bytes (DB storage)
- key_hash: str (HMAC-SHA256 of raw key using server-side HMAC key)
- created_at: datetime
- last_used: datetime | null

## Security & Operational Requirements

- Never log raw API keys. Redact in all loggers and access logs. Replace with `<REDACTED>` or store only a hash.
- Use Fernet (symmetric AES) encryption with `ENCRYPTION_KEY` for at-rest encryption of saved keys. Prefer KMS in production.
- If `ENCRYPTION_KEY` is missing, server must refuse server-save requests with 503 and explain the reason.
- Use HMAC (separate from encryption key) to produce `key_hash` for safe metadata lookups and audit.
- For server-saved keys, decrypt in-memory only for the duration of the call and avoid keeping plaintext longer than necessary.
- Consider adding rate-limit counters and token accounting per user and per mode (server-key demo vs user-key) using Redis.

## Edge cases

- User supplies invalid api_key: return friendly error (401/400 depending on provider response) and do not persist.
- User revokes consent server-side: DELETE /api/settings/key to remove encrypted blob and metadata.
- Server rotation of ENCRYPTION_KEY: design migration to re-encrypt existing blobs. If rotation required, use dual-decrypt step supported by old+new keys until migration is complete.
- Multi-tab where one tab clears localStorage: listen for `storage` events and clear KeyContext session flags.

## Test matrix (minimal)

1) Happy path — Enhanced (memory-only)
   - Steps: open app, open KeyModal, paste key, choose Enhanced, send message.
   - Expected: `/api/chat` receives the `api_key` in JSON body; reply from LLM returned; after reload, sessionKey is cleared.

2) Happy path — Remember (localStorage)
   - Steps: paste key, check Remember, send message, reload page.
   - Expected: key remains available from localStorage, Chat works.

3) Happy path — Save-on-server
   - Steps: paste key, check Save-on-server + consent, POST to `/api/settings/key`, confirm GET metadata, send chat without sending api_key in body.
   - Expected: server uses decrypted saved key for chat calls; GET returns metadata only; raw key not returned.

4) Edge case — Server missing ENCRYPTION_KEY
   - Steps: select Save-on-server and attempt to save.
   - Expected: server returns 503 with helpful message; client shows fallback option (Enhanced).

5) Edge case — Rate limit
   - Steps: send many chat requests until limit hit.
   - Expected: server returns 429 with `retry_after` information; UI shows a friendly message.

6) Edge case — Invalid key
   - Steps: user pastes an invalid provider key and uses Enhanced or Save-on-server.
   - Expected: provider returns an error; server returns 401 or 400; if saved-on-server, the key is not saved. Client shows an error and allows correction.

## Acceptance criteria (what 'done' means for each mode)

- Demo Mode: App can operate without user key if `CEREBRAS_API_KEY` is configured, UI shows this mode, and calls succeed using server key. Done when GET `/api/enhanced_available` returns true and `/api/chat` works with server key.
- Enhanced Mode: Session-only keys are accepted, attached to requests, never persisted server-side, and cleared on reload. Done when chat works and reload clears session key.
- Remember: localStorage persistence works, SSR-safe, user can clear the remembered key, and storage events are handled across tabs. Done when key remains across reloads and can be deleted via UI.
- Save-on-Server: Backend encrypts and stores keys only with explicit consent, returns metadata-only, supports revoke, and server logs do not contain raw keys. Done when POST/GET/DELETE endpoints behave as specified and an integration test verifies round-trip.

## Implementation notes & pointers

- Backend encryption: Use `cryptography.fernet.Fernet` or cloud KMS. Store `ENCRYPTION_KEY` in env and document rotation steps.
- DB schema: `user_keys` table with columns (user_id PK/unique, encrypted_blob TEXT, key_hash TEXT, created_at TIMESTAMP, last_used TIMESTAMP).
- Logging: wrap request body logging to redact `api_key` keys automatically.
- Frontend: centralize key logic in `frontend/context/KeyContext.tsx` and a reusable `KeyModal` component to avoid divergence between Sidebar and Settings.

## Next actions (developer checklist)

1. Implement `KeyContext` and `KeyModal` components. (frontend)
2. Harden backend `/api/chat` to accept per-call `api_key` and never persist it. (backend)
3. Implement encrypted server-save endpoints. (backend)
4. Add unit/integration tests for each mode. (backend + frontend)
5. Add ops doc for encryption key rotation and monitoring. (docs/ops)

---
If anything here should be expanded or changed, tell me which section and I'll iterate. Once you approve this spec I'll mark the todo done and proceed to the next task you prefer (backend save endpoints or frontend KeyModal implementation).
