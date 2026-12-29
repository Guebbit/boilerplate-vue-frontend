---
tags:
  - 2brain
  - 2brain/module
  - project/boilerplate-vue-frontend
type: module
module: src/infrastructure/http/
files: 20
updated: 2026-12-29T06:23:08.132005+00:00
---

# src/infrastructure/http/

## Purpose

This module is the frontend's HTTP transport tier. It owns the single shared axios instance and `orvalMutator`, the one function every orval-generated API client call goes through. Around that it handles request and response behavior: auth, language and consent headers, error normalization into RFC 9457 problem documents, conditional writes, idempotency, step-up re-authentication, and runtime contract validation against the OpenAPI spec.

## Key parts

- **Entry points**
  - `index.ts` exports `orvalMutator`, which unwraps responses.
  - `client.ts` defines the shared axios instance. It is a leaf with no interceptors and no app imports.
  - `install.ts` registers the interceptors on that instance. It is kept apart from `index.ts` to avoid a cycle through the session store (`npm run check:architecture` rejects the cycle).
- **Interceptors and errors**
  - `interceptors.ts` adds auth, language and analytics-consent headers. It normalizes every failure into `AxiosResponseErrorData`. It also reports a write that got no answer as "unanswered" rather than failed.
  - `problem.ts` builds RFC 9457 problem documents client-side when the server returned none. It also reads `application/problem+json` bodies delivered as a string or Blob.
  - `envelope.ts` holds type-guard readers for a problem document's `errors` list.
  - `types.ts` holds the shared request and error shapes, including the retry-loop guard.
- **Write safety**
  - `etag.ts` stores `ETag` values and sends them as `If-Match` on PUT/PATCH. The server answers 412 on a conflict. DELETE carries no `If-Match`.
  - `idempotency.ts` manages `Idempotency-Key` per user intent. A key is reused only while the first attempt may still be running or never arrived. After any answer, including a 5xx, a fresh key is minted.
- **Re-authentication**
  - `step-up.ts` parks a request that got 401 `REAUTH_REQUIRED`, shows one prompt, and replays the request once. It must run before any refresh logic.
  - `reauth-prompt.ts` is the Pinia store for the prompt's open/closed state. It sits in `infrastructure/` because `step-up.ts` reads it.
  - `single-flight.ts` de-duplicates concurrent async operations.
- **Contract validation**
  - `validate.ts` decides through env-driven flags whether request and response bodies are parsed with Zod. It throws in dev, unit and e2e, and only reports in production.
  - `response-schema-map.ts` builds the method and URL-pattern to schema rows from the generated `@api/routes` table.
  - `response-schema-lookup.ts` holds the runtime table and loads it after mount, which keeps zod and `@api/schemas` out of the first load.
  - `contract-mismatch-text.ts` keeps the shared `[contract] … does not match the …` wording that a Cypress hook matches.
- **Request helpers**
  - `passive.ts` marks app-initiated requests so they don't count as staff activity for the idle clock.
  - `url.ts` is the one rule for normalizing a request URL to a pathname.
  - `download.ts` turns a blob response with `Content-Disposition` into a `File` with the server-given name.
  - `antibot.ts` handles the human-check token and detects the 403 that means "show the widget and retry". `.vue` files should call it instead of importing `@api` directly.

## How it connects

- **Repository root:** the orval config (`orval.config.ts`) points each generated client at `orvalMutator`. The generated `@api/routes` and `@api/schemas` come from `openapi.yaml`. Interceptor, `step-up.ts` and `single-flight.ts` code also relies on the session credential's `onUnauthorized` in `src/infrastructure/session.ts`.
- **`scripts/e2e/`:** the module sits in the dependency graph beside it. The one documented tie is that contract validation throws in e2e, and a Cypress hook matches the text in `contract-mismatch-text.ts`.
- **`src/infrastructure/utils/`** and **`src/ui/composables/`:** the graph links this module to both. The provided documentation doesn't say which files are involved. `src/ui` is not imported from here, because the tier rules in `eslint.config.ts` forbid `infrastructure/` from importing `ui`.
- **Backend:** `antibot.ts` pairs with the backend's `human-challenge.ts` middleware.

## Where to start

- `index.ts`, to see `orvalMutator` and how every API call flows through the tier.
- `install.ts` together with `interceptors.ts`, to see how the shared instance gets its request and error behavior. `step-up.ts` is a good follow-up for the 401 handling.

## Connected modules
```mermaid
flowchart LR
    m_src_infrastructure_http["src/infrastructure/http/"]
    m_scripts_e2e["scripts/e2e/<br/>34 files"]
    m_src_infrastructure_utils["src/infrastructure/utils/<br/>23 files"]
    m_src_ui_composables["src/ui/composables/<br/>17 files"]
    m_src_infrastructure_http --- m_scripts_e2e
    m_src_infrastructure_http --- m_src_infrastructure_utils
    m_src_infrastructure_http --- m_src_ui_composables
    style m_src_infrastructure_http stroke-width:3px
```

[[boilerplate-vue-frontend_ROOT|/ (repository root)]] · [[boilerplate-vue-frontend_scripts_e2e|scripts/e2e/]] · [[boilerplate-vue-frontend_src_infrastructure_utils|src/infrastructure/utils/]] · [[boilerplate-vue-frontend_src_ui_composables|src/ui/composables/]]

## Files
- `src/infrastructure/http/antibot.ts` — Client-side helpers for forms protected by the backend's `humanChallengeGate`. It manages the solved human-check token, attaches it to API requests, and detects the 403 that means "show the widget and retry". Per the file's header, `.vue` files should call this module rather than import `@api` directly (`no-restricted-imports`). The server counterpart is `<paired-backend>/src/infrastructure/http/middlewares/human-challenge.ts`.
- `src/infrastructure/http/client.ts` — Defines the single shared axios instance that all generated API clients go through. It is the leaf of the http tier: configured, but with no interceptors and no imports from this app. This means importing it can never re-enter `index.ts` mid-evaluation.
- `src/infrastructure/http/contract-mismatch-text.ts` — Holds the shared wording for contract-mismatch diagnostics (`[contract] … does not match the …`). Several producers emit this text and a Cypress hook matches it. Keeping the phrase in one place means a rewording can't silently break the hook.
- `src/infrastructure/http/download.ts` — Client-side download support. The server names every file it sends via `Content-Disposition` (RFC 6266). This file turns a blob response carrying that header into a `File` with the server-given name, so call sites save `file.name` and never invent one. It is a leaf of the http tier: it imports only the header parser and the `downloadBlob` helper, nothing else from the app.
- `src/infrastructure/http/envelope.ts` — Type-guard based readers for the `errors` list of an RFC 9457 problem document. Every refusal from the server arrives in this shape, so the reading logic lives in the HTTP transport layer rather than in a session store. The readers narrow `unknown` values to plain objects and check keys, never trusting declared types past the wire. A success has no envelope: its body is the payload itself.
- `src/infrastructure/http/etag.ts` — Client-side conditional writes. It remembers the `ETag` that a GET, PATCH or action response returned for a resource, and sends it back as `If-Match` on the next PUT/PATCH of that resource. The server answers 412 if someone else changed the record in between. DELETE deliberately carries no `If-Match`. It is a leaf of the http tier, wired onto the shared axios instance so edit forms get it without knowing.
- `src/infrastructure/http/idempotency.ts` — Manages `Idempotency-Key` headers for guarded write requests. Each user intent gets one reusable UUID. The key is kept only while the first attempt may still be running or never arrived (a lost connection, or `409 IDEMPOTENCY_IN_FLIGHT`). After any answer, including a 5xx, a fresh key is minted, because the API stores and replays every answer for a given key. Resending a key after a fault would replay the fault.
- `src/infrastructure/http/index.ts` — The public surface of the HTTP tier. It exports `orvalMutator`, the single function that every orval-generated API client call goes through (`orval.config.ts` points each generated client at it). Centralizing here means there is one place that unwraps responses and one place where request behavior is configured.
- `src/infrastructure/http/install.ts` — Registers the request and response interceptors on the shared axios `instance`. It lives apart from `index.ts` because the interceptors read the session store, which reads the generated client, which imports `index.ts`'s `orvalMutator`. Putting them in `index.ts` would create a cycle that `npm run check:architecture` rejects.
- `src/infrastructure/http/interceptors.ts` — Defines the axios request and rejection interceptors for the HTTP layer. Outgoing requests get auth, language and analytics-consent headers. Every failure is normalized into one error-envelope shape (`AxiosResponseErrorData`). A write that got no answer is reported as "unanswered" instead of failed, and the data on screen is re-read. Token refresh is deliberately not handled here. It lives in the session credential's `onUnauthorized` (`src/infrastructure/session.ts`).
- `src/infrastructure/http/passive.ts` — Provides the per-call axios config that marks a request as passive, meaning the app made it on its own and the person did not. The server counts every other request as activity for the staff idle clock. Background reads such as token refresh, abilities re-read and notifications sync must therefore carry this header. Otherwise an unattended staff tab would never idle out.
- `src/infrastructure/http/problem.ts` — Builds RFC 9457 problem documents on the client for failures where the server never returned one (dropped connection, bare proxy error, contract-breaking response). Downstream catch code can then handle a single error shape. It also reads a `application/problem+json` body that axios delivered as a string or Blob.
- `src/infrastructure/http/reauth-prompt.ts` — A Pinia store holding the open/closed state of the step-up (re-authentication) prompt. It uses the same queued-promise shape as `ui/dialog.ts`, but resolves `void` instead of `boolean`, because a step-up answers "a fresh session now exists" rather than yes/no. It lives in `infrastructure/` because `step-up.ts` reads it directly and the infrastructure tier may not import `ui` (per the tier rules in `eslint.config.ts`).
- `src/infrastructure/http/response-schema-lookup.ts` — Holds the runtime table that maps an HTTP request (method + pathname) to its Zod response schema, and the loader that fills the table after mount. It keeps `@api/schemas` and zod (~350 KB) out of the first load. The route rows and generated table live in `response-schema-map.ts`, which this file imports for types only.
- `src/infrastructure/http/response-schema-map.ts` — Builds the rows that map an HTTP method and URL pattern to the Zod schemas for that operation's response, and for its request body when it has one. The mutator (`orvalMutator`) uses them to catch live contract violations without knowing which operation it serves. The rows come from the generated `ROUTES` table (`@api/routes`), which is produced from `openapi.yaml`. The method, pattern and schema name are never hand-typed, so they can't drift from the contract. The file is deliberately lazy: a static import from app start would pull the whole table into every first load, and the entry-chunk-budget spec fails on that.
- `src/infrastructure/http/single-flight.ts` — Provides a small helper that de-duplicates concurrent async operations. While one attempt is running, any additional callers receive that same in-flight promise instead of starting a new attempt. The module doc cites two uses: the session credential's token renewal (`onUnauthorized`) and the reauth prompt in `step-up.ts`.
- `src/infrastructure/http/step-up.ts` — Implements the HTTP client's step-up flow. When the API answers 401 with `REAUTH_REQUIRED`, the request is parked, a single re-authentication prompt is shown, and the request is replayed once a fresh session exists. Every other failure goes to the session credential's `onUnauthorized`, or is rejected as is. This interceptor has to run before any refresh logic. A refresh would "fix" the 401 and then hit the same challenge again. If the asker or their page is gone, nothing is prompted or replayed. The user gets one toast and the rejection is marked `pageLeft`.
- `src/infrastructure/http/types.ts` — Shared type aliases for the HTTP tier. It defines the request and error payload shapes and the config extension that guards against retry loops. Several files in the tier reference these types: `interceptors.ts`, the session credential's `onUnauthorized`, and `index.ts`.
- `src/infrastructure/http/url.ts` — Defines the single rule for turning an Axios request URL into the pathname the HTTP layer matches on. It strips the scheme/host and query string and guarantees a leading slash. It's a leaf module, so every consumer normalises URLs the same way and none can recognise a different set of URLs than another.
- `src/infrastructure/http/validate.ts` — Contract validation for `orvalMutator`. It decides, through env-driven feature flags, whether outgoing request bodies and incoming response bodies are parsed through Zod schemas generated from the OpenAPI spec. It also decides what happens on a mismatch: throw (dev, unit and e2e) or report only (production). It is the frontend counterpart of the backend's `toSatisfyApiSpec()` contract tests. It exists so stores can trust the generated types without guarding every read.

---
[[boilerplate-vue-frontend_INDEX|← boilerplate-vue-frontend index]]
