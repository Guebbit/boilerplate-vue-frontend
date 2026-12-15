---
tags:
  - 2brain
  - 2brain/module
  - project/target-repo
type: module
module: src/infrastructure/http/
files: 19
updated: 2026-12-14T12:53:04.784019+00:00
---

# src/infrastructure/http/

## Purpose

This module is the app's HTTP transport tier. It owns the single shared axios instance and `orvalMutator`, the one function every orval-generated API client call goes through. Around that entry point it handles request headers, error normalization into RFC 9457 problem documents, runtime contract validation, conditional and idempotent writes, step-up re-authentication, and file downloads.

## Key parts

- **Entry point and wiring**
  - `index.ts` exports `orvalMutator`, so responses are unwrapped and request behavior is configured in one place.
  - `client.ts` holds the shared axios instance. It has no interceptors and no app imports.
  - `install.ts` registers the interceptors on that instance. It is kept apart from `index.ts` to avoid an import cycle through the session store and the generated client.
- **Interceptors and auth flow**
  - `interceptors.ts` attaches auth, language and analytics-consent headers on the way out. On the way back it normalizes every rejection into a problem envelope.
  - `step-up.ts` parks a 401 with `REAUTH_REQUIRED`, shows one re-auth prompt, and replays the request once a fresh session exists. Other 401s go to the session credential's `onUnauthorized`.
  - `reauth-prompt.ts` is the Pinia store for that prompt's open/closed state. It sits in `infrastructure/` because the tier rules forbid importing `ui`.
  - `single-flight.ts` makes concurrent callers share one in-flight promise.
- **Contract validation**
  - `validate.ts` parses request and response bodies through Zod, gated by feature flags.
  - `response-schema-map.ts` is the method + URL route table that maps each endpoint to its schema. It loads schemas lazily so the large Zod contract stays in its own chunk.
  - `contract-mismatch-text.ts` keeps the shared `[contract] … does not match the …` wording that a Cypress hook matches.
- **Errors and problem documents**
  - `problem.ts` builds client-side problem documents for failures where the server returned none. It also reads problem bodies that arrive as a string or Blob.
  - `envelope.ts` has type-guard readers for the `errors` list of a problem document.
  - `types.ts` holds the shared types, including the config extension that guards against retry loops.
- **Request behavior helpers**
  - `etag.ts` remembers `ETag`s and sends them as `If-Match` on PUT/PATCH. DELETE carries none.
  - `idempotency.ts` manages `Idempotency-Key` headers. A key is reused only while the first attempt may still be running or never arrived. After any answer, including a 5xx, a fresh key is minted.
  - `passive.ts` marks app-initiated requests, so background reads don't count as staff activity for the idle clock.
  - `url.ts` is the single rule for reducing an axios URL to the pathname the layer matches on.
- **Consumer-facing helpers**
  - `download.ts` turns a blob response with `Content-Disposition` into a `File` that has the server-given name.
  - `antibot.ts` attaches a solved human-challenge token and detects the 403 that means the challenge failed. Vue components use it instead of importing `@api` directly (enforced by a lint rule).

## How it connects

- The generated API clients under `@api` are configured (via `orval.config.ts`) to call `orvalMutator`. Request and response types come from there, and the Zod schemas are loaded lazily from `@api/schemas`.
- The interceptors read the session store and the session credential in `src/infrastructure/session.ts`. That is why `install.ts` is separate from `index.ts`.
- `download.ts` imports the header parser and the `downloadBlob` helper. These are the kind of helpers found in `src/infrastructure/utils/`, though the evidence doesn't name them.
- `step-up.ts` shows `ReauthDialog.vue` through the `reauth-prompt.ts` store.
- Listed dependents include the feature modules (`account`, `api-keys`, `locales`, `notes`, `users`, `webhooks`) and `src/ui/composables/`. The evidence doesn't say which files in this module they use. They most likely consume the helpers (`antibot`, `download`, `passive`, `idempotency`) or the problem and envelope readers.
- A Cypress hook in `scripts/e2e/` or the repo root matches the text from `contract-mismatch-text.ts`.
- `antibot.ts` pairs with the backend's human-challenge middleware, which lives in a separate repo.

## Where to start

- `index.ts`: it holds `orvalMutator`, the entry point every API call passes through.
- `install.ts` together with `interceptors.ts`: they show how requests and errors are processed. Read `step-up.ts` after them for the 401 replay flow.

## Connected modules
```mermaid
flowchart LR
    m_src_infrastructure_http["src/infrastructure/http/"]
    m_scripts_e2e["scripts/e2e/<br/>33 files"]
    m_src_infrastructure_utils["src/infrastructure/utils/<br/>20 files"]
    m_src_modules_account["src/modules/account/<br/>99 files"]
    m_src_modules_api_keys["src/modules/api-keys/<br/>21 files"]
    m_src_modules_locales["src/modules/locales/<br/>44 files"]
    m_src_modules_notes["src/modules/notes/<br/>40 files"]
    m_src_modules_users["src/modules/users/<br/>34 files"]
    m_src_modules_webhooks["src/modules/webhooks/<br/>38 files"]
    m_src_ui_composables["src/ui/composables/<br/>16 files"]
    m_src_infrastructure_http --- m_scripts_e2e
    m_src_infrastructure_http --- m_src_infrastructure_utils
    m_src_infrastructure_http --- m_src_modules_account
    m_src_infrastructure_http --- m_src_modules_api_keys
    m_src_infrastructure_http --- m_src_modules_locales
    m_src_infrastructure_http --- m_src_modules_notes
    m_src_infrastructure_http --- m_src_modules_users
    m_src_infrastructure_http --- m_src_modules_webhooks
    m_src_infrastructure_http --- m_src_ui_composables
    style m_src_infrastructure_http stroke-width:3px
```

[[target-repo_ROOT|/ (repository root)]] · [[target-repo_scripts_e2e|scripts/e2e/]] · [[target-repo_src_infrastructure_utils|src/infrastructure/utils/]] · [[target-repo_src_modules_account|src/modules/account/]] · [[target-repo_src_modules_api-keys|src/modules/api-keys/]] · [[target-repo_src_modules_locales|src/modules/locales/]] · [[target-repo_src_modules_notes|src/modules/notes/]] · [[target-repo_src_modules_users|src/modules/users/]] · [[target-repo_src_modules_webhooks|src/modules/webhooks/]] · [[target-repo_src_ui_composables|src/ui/composables/]]

## Files
- `src/infrastructure/http/antibot.ts` — Frontend helpers for forms that submit to a backend route protected by `humanChallengeGate`. Vue components import this module instead of `@api` directly (enforced by the `no-restricted-imports` lint rule). It attaches a solved human-challenge token to a request and detects the 403 that means the challenge failed. The module doc points to the paired backend's human-challenge middleware (`src/infrastructure/http/middlewares/human-challenge.ts` in that backend repo).
- `src/infrastructure/http/client.ts` — Defines and exports the single shared axios instance used by every generated API client. It is a configured but inert leaf of the http tier: no interceptors and no imports from this app, so importing it can never re-enter `index.ts` during module evaluation.
- `src/infrastructure/http/contract-mismatch-text.ts` — Holds the shared wording for contract-mismatch diagnostics (`[contract] … does not match the …`). Several producers emit this text and a Cypress hook matches it. Keeping the phrase in one place means a rewording can't silently break the hook.
- `src/infrastructure/http/download.ts` — Client-side download support. The server names every file it sends via `Content-Disposition` (RFC 6266). This file turns a blob response carrying that header into a `File` with the server-given name, so call sites save `file.name` and never invent one. It is a leaf of the http tier: it imports only the header parser and the `downloadBlob` helper, nothing else from the app.
- `src/infrastructure/http/envelope.ts` — Type-guard based readers for the `errors` list of an RFC 9457 problem document. Every refusal from the server arrives in this shape, so the reading logic lives in the HTTP transport layer rather than in a session store. The readers narrow `unknown` values to plain objects and check keys, never trusting declared types past the wire. A success has no envelope: its body is the payload itself.
- `src/infrastructure/http/etag.ts` — Client-side conditional writes. It remembers the `ETag` that a GET, PATCH or action response returned for a resource, and sends it back as `If-Match` on the next PUT/PATCH of that resource. The server answers 412 if someone else changed the record in between. DELETE deliberately carries no `If-Match`. It is a leaf of the http tier, wired onto the shared axios instance so edit forms get it without knowing.
- `src/infrastructure/http/idempotency.ts` — Manages `Idempotency-Key` headers for guarded write requests. Each user intent gets one reusable UUID. The key is kept only while the first attempt may still be running or never arrived (a lost connection, or `409 IDEMPOTENCY_IN_FLIGHT`). After any answer, including a 5xx, a fresh key is minted, because the API stores and replays every answer for a given key. Resending a key after a fault would replay the fault.
- `src/infrastructure/http/index.ts` — The public surface of the HTTP tier. It exports `orvalMutator`, the single function that every orval-generated API client call goes through (`orval.config.ts` points all generated clients at it). Having one entry point means there is one place where responses are unwrapped and one place where request behaviour is configured.
- `src/infrastructure/http/install.ts` — Registers the request and response interceptors on the shared axios instance. It lives apart from `index.ts` to avoid an import cycle: the interceptors read the session store, which reads the generated client, which imports `index.ts`'s `orvalMutator`. `npm run check` refuses that cycle.
- `src/infrastructure/http/interceptors.ts` — Axios request/response interceptors for the app's HTTP client. On the way out they attach auth, language and analytics-consent headers; on the way back they normalize every rejection into a single problem-details envelope. Token refresh is deliberately not handled here (see `onUnauthorized` on the session credential in `src/infrastructure/session.ts`).
- `src/infrastructure/http/passive.ts` — Provides the per-call axios config that marks a request as passive, meaning the app made it on its own and the person did not. The server counts every other request as activity for the staff idle clock. Background reads such as token refresh, abilities re-read and notifications sync must therefore carry this header. Otherwise an unattended staff tab would never idle out.
- `src/infrastructure/http/problem.ts` — Builds RFC 9457 problem documents on the client for failures where no server returned one (dropped connection, bare proxy error, contract-breaking response), so downstream `catch` code always handles one shape. It also reads a real problem body that arrived as a string or Blob instead of a parsed object.
- `src/infrastructure/http/reauth-prompt.ts` — Pinia store holding the open/closed state of the step-up (re-authentication) prompt. It uses the same queued-promise approach as `src/ui/dialog.ts`, but its promise resolves `void` rather than `boolean`, because a step-up answers "a fresh session now exists" rather than yes/no. It lives in `infrastructure/` instead of `ui/` because `step-up.ts` reads it directly, and the infrastructure tier may not import `ui` (per the tier rules in `eslint.config.ts`).
- `src/infrastructure/http/response-schema-map.ts` — A runtime route table that maps HTTP method plus URL pattern to the Zod schema validating that endpoint's response (and, optionally, its JSON request body). It lets `orvalMutator` find the right schema without knowing which operation it serves. Rows are loaded lazily through `loadResponseSchemas`, never through a static import of `@api/schemas`. This keeps the ~350 KB Zod contract in its own chunk instead of every entry bundle.
- `src/infrastructure/http/single-flight.ts` — Provides a small helper that de-duplicates concurrent async operations. While one attempt is running, any additional callers receive that same in-flight promise instead of starting a new attempt. The module doc cites two uses: the session credential's token renewal (`onUnauthorized`) and the reauth prompt in `step-up.ts`.
- `src/infrastructure/http/step-up.ts` — Response error interceptor for the step-up flow. When a request fails with a 401 carrying the `REAUTH_REQUIRED` error code, it is parked, one re-authentication prompt (`ReauthDialog.vue`) is shown, and the request is replayed once a fresh session exists. Every other 401 is delegated unchanged to the session credential's `onUnauthorized`.
- `src/infrastructure/http/types.ts` — Shared type aliases for the HTTP tier. It defines the request and error payload shapes and the config extension that guards against retry loops. It is a types-only module, so it has no runtime behavior.
- `src/infrastructure/http/url.ts` — Defines the single rule for turning an Axios request URL into the pathname the HTTP layer matches on: scheme/host and query string are stripped, and a leading slash is guaranteed. It is a leaf module shared by consumers so they cannot recognise different sets of URLs.
- `src/infrastructure/http/validate.ts` — Contract validation for `orvalMutator`. It uses feature flags to decide whether to parse outgoing request bodies and incoming response bodies through Zod schemas resolved for the request. A real mismatch is reported to observability and, depending on profile, thrown. An unmapped route is only logged. It exists so the generated API types' promise (a body on every 2xx) holds at runtime, including in production.

---
[[target-repo_INDEX|← target-repo index]]
