---
tags:
  - 2brain
  - 2brain/module
  - project/target-repo
type: module
module: src/infrastructure/http/
files: 19
updated: 2026-12-19T06:53:07.424910+00:00
---

# src/infrastructure/http/

## Purpose

This module is the front-end HTTP tier. It owns the single shared axios instance and the one entry point, `orvalMutator`, that every orval-generated API client call goes through. Around that entry point it handles outgoing headers (auth, language, consent, conditional-write and idempotency headers). It also validates bodies against the Zod contract and normalizes every failure into an RFC 9457 problem-details shape. It also covers the step-up re-authentication flow and file downloads.

## Key parts

- **Entry point and wiring**
  - `index.ts` exports `orvalMutator`, the single place where responses are unwrapped and request behaviour is configured.
  - `client.ts` defines the shared axios instance. It has no interceptors and imports nothing from the app.
  - `install.ts` registers the interceptors on that instance. It is kept separate from `index.ts` to avoid a cycle (interceptors → session store → generated client → `index.ts`) that `npm run check:architecture` rejects.
- **Interceptors and auth recovery**
  - `interceptors.ts` attaches auth, language and analytics-consent headers on requests and turns every rejection into a problem-details envelope. It does not refresh tokens.
  - `step-up.ts` parks a 401 with `REAUTH_REQUIRED`, shows one re-auth prompt (`ReauthDialog.vue`) and replays the request after a fresh session exists. Other 401s go to the session credential's `onUnauthorized`.
  - `reauth-prompt.ts` is the Pinia store for the prompt's open/closed state. It sits here because the infrastructure tier may not import `ui`.
  - `single-flight.ts` shares one in-flight promise among concurrent callers. It is used for token renewal and the reauth prompt.
- **Errors and problem documents**
  - `problem.ts` builds and reads problem documents for failures with no server problem body, and parses bodies delivered as text or Blob.
  - `envelope.ts` holds type-guard readers for the `errors` list of a problem document.
  - `types.ts` holds shared type aliases, including the config extension that guards against retry loops.
- **Contract validation**
  - `validate.ts` parses request and response bodies through Zod schemas, gated by feature flags. A real mismatch is reported to observability and, depending on profile, thrown. An unmapped route is only logged.
  - `response-schema-map.ts` maps method plus URL pattern to a schema. It loads rows lazily through `loadResponseSchemas`, so the ~350 KB Zod contract stays out of the entry bundles.
  - `contract-mismatch-text.ts` keeps the mismatch wording in one place, since a Cypress hook matches it.
  - `url.ts` is the one rule for turning a request URL into a matchable pathname.
- **Request semantics**
  - `etag.ts` stores `ETag`s and sends them as `If-Match` on PUT/PATCH. The server answers 412 on a conflict. DELETE carries no `If-Match`.
  - `idempotency.ts` manages `Idempotency-Key` headers. A key is reused only while the first attempt may still be running or never arrived. After any answer, including a 5xx, it mints a fresh key.
  - `passive.ts` marks app-initiated background requests so they don't count as staff activity for the idle clock.
- **Other helpers**
  - `antibot.ts` is the front-end helper for forms behind the backend's `humanChallengeGate`. It attaches a solved challenge token and detects the 403 that means the widget should be shown. `.vue` files import from it instead of `@api` directly.
  - `download.ts` turns a blob response with a `Content-Disposition` header into a `File` that carries the server-given name.

## How it connects

The dependency graph links this module to `src/infrastructure/utils/`, the repository root, `scripts/e2e/` and several feature modules. The sources only support the following specifics:

- **Session store and generated client.** The interceptors read the session store, which reads the generated client, which imports `orvalMutator` from `index.ts`. This is why `install.ts` exists. Token refresh lives in `src/infrastructure/session.ts` (`onUnauthorized`), not here.
- **UI.** The step-up flow shows `ReauthDialog.vue`. This module cannot import `src/ui/`, so `reauth-prompt.ts` lives here instead of next to `src/ui/dialog.ts`. `antibot.ts` gives `.vue` files a path that avoids importing `@api` directly.
- **Generated API.** `orval.config.ts` points all generated clients at `orvalMutator`. Schemas come from `@api/schemas` only through lazy loading.
- **E2E.** A Cypress hook matches the text in `contract-mismatch-text.ts`. This is the likely link to `scripts/e2e/`, but the evidence doesn't confirm it.
- **Feature modules** (`account`, `api-keys`, `locales`, `notes`, `users`, `webhooks`) and `src/ui/composables/`. These are listed as graph connections, and the sources don't describe them. They most plausibly call the generated clients or helpers like `download.ts`, `idempotency.ts`, `etag.ts`, `passive.ts` and `antibot.ts`.
- **Backend.** `antibot.ts` pairs with a `human-challenge.ts` middleware in the backend repository. The API's `Idempotency-Key` replay, `ETag`/412 and RFC 9457 behaviours are the server contracts the client code assumes.

## Where to start

- `index.ts`: the `orvalMutator` entry point shows how a request flows through the tier.
- `install.ts` and `interceptors.ts`: these show how the shared instance in `client.ts` is configured and how errors are normalized. Read `step-up.ts` after them for the 401 recovery path.

## Connected modules
```mermaid
flowchart LR
    m_src_infrastructure_http["src/infrastructure/http/"]
    m_scripts_e2e["scripts/e2e/<br/>34 files"]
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
- `src/infrastructure/http/antibot.ts` — Front-end helpers for forms that sit in front of the backend's `humanChallengeGate`. `.vue` files import from here instead of `@api` directly (restricted by `no-restricted-imports`). It attaches a solved human-challenge token to outgoing requests. It also detects the 403 that means the visitor should be shown the challenge widget and retry the same submit. The paired backend counterpart is a `human-challenge.ts` middleware in the backend repository.
- `src/infrastructure/http/client.ts` — Defines and exports the single shared axios instance used by every generated API client. It is a configured but inert leaf of the http tier: no interceptors and no imports from this app, so importing it can never re-enter `index.ts` during module evaluation.
- `src/infrastructure/http/contract-mismatch-text.ts` — Holds the shared wording for contract-mismatch diagnostics (`[contract] … does not match the …`). Several producers emit this text and a Cypress hook matches it. Keeping the phrase in one place means a rewording can't silently break the hook.
- `src/infrastructure/http/download.ts` — Client-side download support. The server names every file it sends via `Content-Disposition` (RFC 6266). This file turns a blob response carrying that header into a `File` with the server-given name, so call sites save `file.name` and never invent one. It is a leaf of the http tier: it imports only the header parser and the `downloadBlob` helper, nothing else from the app.
- `src/infrastructure/http/envelope.ts` — Type-guard based readers for the `errors` list of an RFC 9457 problem document. Every refusal from the server arrives in this shape, so the reading logic lives in the HTTP transport layer rather than in a session store. The readers narrow `unknown` values to plain objects and check keys, never trusting declared types past the wire. A success has no envelope: its body is the payload itself.
- `src/infrastructure/http/etag.ts` — Client-side conditional writes. It remembers the `ETag` that a GET, PATCH or action response returned for a resource, and sends it back as `If-Match` on the next PUT/PATCH of that resource. The server answers 412 if someone else changed the record in between. DELETE deliberately carries no `If-Match`. It is a leaf of the http tier, wired onto the shared axios instance so edit forms get it without knowing.
- `src/infrastructure/http/idempotency.ts` — Manages `Idempotency-Key` headers for guarded write requests. Each user intent gets one reusable UUID. The key is kept only while the first attempt may still be running or never arrived (a lost connection, or `409 IDEMPOTENCY_IN_FLIGHT`). After any answer, including a 5xx, a fresh key is minted, because the API stores and replays every answer for a given key. Resending a key after a fault would replay the fault.
- `src/infrastructure/http/index.ts` — The public surface of the HTTP tier. It exports `orvalMutator`, the single function that every orval-generated API client call goes through (`orval.config.ts` points all generated clients at it). Having one entry point means there is one place where responses are unwrapped and one place where request behaviour is configured.
- `src/infrastructure/http/install.ts` — Registers the request and response interceptors on the shared axios `instance`. It lives apart from `index.ts` because the interceptors read the session store, which reads the generated client, which imports `index.ts`'s `orvalMutator`. Putting them in `index.ts` would create a cycle that `npm run check:architecture` rejects.
- `src/infrastructure/http/interceptors.ts` — Axios request/response interceptors for the app's HTTP client. On the way out they attach auth, language and analytics-consent headers; on the way back they normalize every rejection into a single problem-details envelope. Token refresh is deliberately not handled here (see `onUnauthorized` on the session credential in `src/infrastructure/session.ts`).
- `src/infrastructure/http/passive.ts` — Provides the per-call axios config that marks a request as passive, meaning the app made it on its own and the person did not. The server counts every other request as activity for the staff idle clock. Background reads such as token refresh, abilities re-read and notifications sync must therefore carry this header. Otherwise an unattended staff tab would never idle out.
- `src/infrastructure/http/problem.ts` — Builds and reads RFC 9457 problem-detail documents on the client side. It covers failures where the server never returned a problem body, such as a dropped connection, a bare proxy error, or a contract-breaking response. It gives downstream catch code a single error shape. It also parses problem bodies that axios delivered as text or a Blob.
- `src/infrastructure/http/reauth-prompt.ts` — Pinia store holding the open/closed state of the step-up (re-authentication) prompt. It uses the same queued-promise approach as `src/ui/dialog.ts`, but its promise resolves `void` rather than `boolean`, because a step-up answers "a fresh session now exists" rather than yes/no. It lives in `infrastructure/` instead of `ui/` because `step-up.ts` reads it directly, and the infrastructure tier may not import `ui` (per the tier rules in `eslint.config.ts`).
- `src/infrastructure/http/response-schema-map.ts` — A runtime route table that maps HTTP method plus URL pattern to the Zod schema validating that endpoint's response (and, optionally, its JSON request body). It lets `orvalMutator` find the right schema without knowing which operation it serves. Rows are loaded lazily through `loadResponseSchemas`, never through a static import of `@api/schemas`. This keeps the ~350 KB Zod contract in its own chunk instead of every entry bundle.
- `src/infrastructure/http/single-flight.ts` — Provides a small helper that de-duplicates concurrent async operations. While one attempt is running, any additional callers receive that same in-flight promise instead of starting a new attempt. The module doc cites two uses: the session credential's token renewal (`onUnauthorized`) and the reauth prompt in `step-up.ts`.
- `src/infrastructure/http/step-up.ts` — Response error interceptor for the step-up flow. When a request fails with a 401 carrying the `REAUTH_REQUIRED` error code, it is parked, one re-authentication prompt (`ReauthDialog.vue`) is shown, and the request is replayed once a fresh session exists. Every other 401 is delegated unchanged to the session credential's `onUnauthorized`.
- `src/infrastructure/http/types.ts` — Shared type aliases for the HTTP tier. It defines the request and error payload shapes and the config extension that guards against retry loops. It is a types-only module, so it has no runtime behavior.
- `src/infrastructure/http/url.ts` — Defines the single rule for turning an Axios request URL into the pathname the HTTP layer matches on: scheme/host and query string are stripped, and a leading slash is guaranteed. It is a leaf module shared by consumers so they cannot recognise different sets of URLs.
- `src/infrastructure/http/validate.ts` — Contract validation for `orvalMutator`. It uses feature flags to decide whether to parse outgoing request bodies and incoming response bodies through Zod schemas resolved for the request. A real mismatch is reported to observability and, depending on profile, thrown. An unmapped route is only logged. It exists so the generated API types' promise (a body on every 2xx) holds at runtime, including in production.

---
[[target-repo_INDEX|← target-repo index]]
