---
tags:
  - 2brain
  - 2brain/module
  - project/boilerplate-vue-frontend
type: module
module: src/infrastructure/http/
files: 20
updated: 2026-12-29T05:18:38.312494+00:00
---

# src/infrastructure/http/

## Purpose

This module is the HTTP tier of the frontend. It owns the single shared axios instance and the `orvalMutator` that every orval-generated API client goes through. Around that instance it adds the request and response behavior the app needs. That covers auth/language/consent headers, normalizing failures to one RFC 9457 problem-details shape, step-up re-authentication, optimistic concurrency, idempotency keys, human-check (anti-bot) tokens, and runtime contract validation against the OpenAPI-derived Zod schemas.

## Key parts

- **Entry points and wiring**
  - `index.ts` exports `orvalMutator` and registers no interceptors.
  - `install.ts` registers the interceptors on the shared instance. `src/main.ts` calls it once at boot.
  - `client.ts` is the leaf axios instance. It has no interceptors and imports only runtime config.
  - The split between `index.ts` and `install.ts` avoids a dependency cycle through the session store. `npm run check:architecture` rejects that cycle.
- **Interceptors and auth flow**
  - `interceptors.ts` adds auth, language and analytics-consent headers on requests. It normalizes every rejection to a problem envelope. A write that got no answer is reported as "unknown", not failed.
  - `step-up.ts` parks a 401 with `REAUTH_REQUIRED`, opens one shared re-auth prompt, then replays the request. It must run before the refresh logic.
  - `reauth-prompt.ts` is the Pinia store holding the prompt state. It lives here because the infrastructure tier may not import `ui`.
  - `single-flight.ts` lets concurrent callers share one in-flight promise.
  - `types.ts` holds the shared request and error types, including retry and replay guards.
- **Problem documents**
  - `problem.ts` builds client-side problem documents for failures with no server problem body. It also parses real `application/problem+json` bodies that arrive as text or a Blob.
  - `envelope.ts` has type-guard readers for the `errors` list.
- **Request semantics**
  - `etag.ts` stores `ETag`s and sends them as `If-Match` on PUT/PATCH. DELETE carries no `If-Match`.
  - `idempotency.ts` mints one reusable `Idempotency-Key` per user intent.
  - `passive.ts` marks self-initiated requests so they don't count as staff activity.
  - `antibot.ts` holds and spends the human-check token and detects the 403 that means "show the widget and retry".
  - `download.ts` turns a blob response with `Content-Disposition` into a `File` with the server's name.
  - `url.ts` is the one rule for turning a request URL into a matchable pathname.
- **Contract validation**
  - `validate.ts` is flag-driven. It parses request and response bodies through Zod and throws or only reports on a mismatch, depending on environment.
  - `response-schema-map.ts` builds the method and URL pattern to schema rows from the generated `@api/routes`.
  - `response-schema-lookup.ts` holds the runtime table and loads it lazily after mount, so the roughly 350 KB schema contract stays out of the entry chunk.
  - `contract-mismatch-text.ts` holds the shared `[contract] … does not match …` wording. The response validator, the request validator, the SSE client and the Cypress hook all depend on it.

## How it connects

- **Repository root:** the generated `@api` clients and `orval.config.ts` point at `orvalMutator`. `src/main.ts` calls `install.ts`. The session credential's `onUnauthorized` in `src/infrastructure/session.ts` handles token refresh, and `interceptors.ts` deliberately has no refresh logic of its own.
- **`scripts/e2e/`:** the Cypress hook matches the wording in `contract-mismatch-text.ts`. Contract validation also behaves differently in e2e, where it throws.
- **`src/infrastructure/utils/`:** this is the neighboring infrastructure tier. Only the leaf files `client.ts` and `download.ts` are documented as importing little. `download.ts` imports only `content-disposition` and `@guebbit/js-toolkit`.
- **`src/ui/composables/`:** Vue components import `antibot.ts` instead of `@api` directly. `no-restricted-imports` enforces this. The infrastructure tier itself may not import `ui`, which is why `reauth-prompt.ts` lives here.

## Where to start

- `index.ts` shows the public surface (`orvalMutator`) and why interceptors are kept out of it.
- `interceptors.ts`, together with `step-up.ts`, shows how requests and errors flow through the tier.

## Connected modules
```mermaid
flowchart LR
    m_src_infrastructure_http["src/infrastructure/http/"]
    m_scripts_e2e["scripts/e2e/<br/>34 files"]
    m_src_infrastructure_utils["src/infrastructure/utils/<br/>22 files"]
    m_src_ui_composables["src/ui/composables/<br/>17 files"]
    m_src_infrastructure_http --- m_scripts_e2e
    m_src_infrastructure_http --- m_src_infrastructure_utils
    m_src_infrastructure_http --- m_src_ui_composables
    style m_src_infrastructure_http stroke-width:3px
```

[[boilerplate-vue-frontend_ROOT|/ (repository root)]] · [[boilerplate-vue-frontend_scripts_e2e|scripts/e2e/]] · [[boilerplate-vue-frontend_src_infrastructure_utils|src/infrastructure/utils/]] · [[boilerplate-vue-frontend_src_ui_composables|src/ui/composables/]]

## Files
- `src/infrastructure/http/antibot.ts` — Client-side helpers for forms protected by the backend's `humanChallengeGate`. Vue components import from here rather than from `@api` directly (enforced by `no-restricted-imports`). The file holds and spends the solved human-check token, attaches it to a request, and detects the 403 that means "show the widget and retry". The server counterpart is `human-challenge.ts` in the paired backend's `src/infrastructure/http/middlewares/`.
- `src/infrastructure/http/client.ts` — Defines the single shared axios instance that all generated API clients go through. It is the leaf of the http tier. It is configured but has no interceptors and imports nothing from this app besides runtime config, so importing it can't re-enter `index.ts` mid-evaluation.
- `src/infrastructure/http/contract-mismatch-text.ts` — Holds the shared wording for contract-mismatch diagnostics (`[contract] … does not match the …`). Three producers write this message: the response validator, the request validator, and the SSE client. The Cypress hook matches it. Defining the phrase in one place means rewording it can't silently break the hook.
- `src/infrastructure/http/download.ts` — Client-side download support. The server names every file it sends via `Content-Disposition` (RFC 6266), so this file turns a blob response carrying that header into a `File` bearing the server's name. Call sites then save `file.name` instead of inventing a name. It is a leaf of the http tier: it imports only the header parser (`content-disposition`) and `@guebbit/js-toolkit`, nothing from this app.
- `src/infrastructure/http/envelope.ts` — Type-guard based readers for the `errors` list of an RFC 9457 problem document. Each reader narrows `unknown` to a plain object and checks the key before use, so no declared type is trusted past the wire. It lives in the HTTP transport layer rather than a store because the problem shape belongs to the transport: every refusal arrives in it, and none of it concerns the session. A success has nothing to unwrap, since its body is the payload itself.
- `src/infrastructure/http/etag.ts` — Client-side optimistic concurrency for the shared axios instance. It remembers the `ETag` that a GET, PATCH, or versioned action returned for a resource, and sends it back as `If-Match` on the next PUT/PATCH of that resource. The server answers 412 if someone else changed the record in between, and a form turns that into "reload". DELETE deliberately carries no `If-Match`.
- `src/infrastructure/http/idempotency.ts` — Manages `Idempotency-Key` headers for guarded write requests, with one reusable key per user intent. A UUID is minted up front and kept only while the first attempt may still be running or never arrived (a lost connection, or `409 IDEMPOTENCY_IN_FLIGHT`). After any answer, including a 5xx, a fresh key is minted. The API stores and replays every answer for a given key, so resending a key after a fault would replay that fault.
- `src/infrastructure/http/index.ts` — This file is the public surface of the HTTP tier. It exports `orvalMutator`, the single function that every orval-generated API client call goes through (`orval.config.ts` points every generated client at it). It registers no interceptors. Interceptors read the session store, which reads the generated client, which imports this file, so registering them here would create a cycle.
- `src/infrastructure/http/install.ts` — Registers the request and response interceptors on the shared axios `instance`. It lives apart from `index.ts` to avoid a dependency cycle: the interceptors read the session store, which reads the generated client, which imports `index.ts`'s `orvalMutator`. `npm run check:architecture` rejects that cycle. `src/main.ts` calls it once at boot, and a spec that uses the real instance calls it in its own setup.
- `src/infrastructure/http/interceptors.ts` — Request and response axios interceptors for the app's HTTP client. Outgoing requests get auth, language, and analytics-consent headers. Every rejection on the way back is normalized to one problem-details envelope shape. A write that got no answer is reported as "unknown" rather than failed, and what is on screen is re-read. It has no token-refresh logic. That lives in the session credential's `onUnauthorized` in `src/infrastructure/session.ts`.
- `src/infrastructure/http/passive.ts` — Provides the per-call axios config that marks a request as passive, meaning it was not made by the person acting. The server counts every other request as activity for the staff idle clock. Reads the app makes on its own (token refresh, abilities re-read, notifications sync) must carry this header. Otherwise an unattended staff tab would never idle out.
- `src/infrastructure/http/problem.ts` — Builds client-side problem documents (RFC 9457 shape, the same as the API's) for failures where no server returned one: a dropped connection, a bare proxy error, or a response that broke the contract. It also reads a real `application/problem+json` body that arrived as text or a Blob. Downstream error handlers therefore deal with a single shape.
- `src/infrastructure/http/reauth-prompt.ts` — A Pinia store that holds the open/closed state of the step-up (re-authentication) prompt. It uses the same queued-promise shape as `ui/dialog.ts`, but resolves `void` instead of `boolean`, because a step-up answers "a fresh session now exists", not yes/no. It lives in `infrastructure/` rather than `ui/` because `step-up.ts` reads it directly, and the infrastructure tier may not import `ui` (see the tier rules in `eslint.config.ts`).
- `src/infrastructure/http/response-schema-lookup.ts` — Holds the runtime table that maps an HTTP request (method plus pathname) to its zod response schema or request-body schema, and the loader that fills that table after mount. It is split out of `response-schema-map.ts` so the first load carries only the lookup logic. The heavy `@api/schemas` contract (zod included, about 350 KB) and the generated route table are fetched lazily.
- `src/infrastructure/http/response-schema-map.ts` — Builds the rows that map an HTTP method and URL pattern to the Zod schemas for that operation's response (and optionally its request body). `orvalMutator` call sites don't know which operation they serve, so these rows let a live contract violation be caught at runtime. The method, pattern and schema name come from the generated `@api/routes` (`ROUTES`), which is generated from `openapi.yaml`, so they are never hand-typed. This file resolves the schema itself at runtime. The file is deliberately lazy so the large route table stays out of the app's entry chunk.
- `src/infrastructure/http/single-flight.ts` — Provides a small helper that de-duplicates concurrent async operations. While one attempt is running, any other caller joins that same in-flight promise instead of starting a new one. The module doc names two users of this pattern: the session credential's token renewal (`onUnauthorized`) and the reauth prompt in `step-up.ts`.
- `src/infrastructure/http/step-up.ts` — Implements the HTTP client's step-up flow. When a 401 carries the `REAUTH_REQUIRED` code, the request is parked and a single re-authentication prompt is opened (shared by all parked requests). Once the visitor has a fresh session, the request is replayed. Every other failure goes to the session credential's `onUnauthorized`, or is rejected as is. It must run before the refresh logic, because a refresh would "fix" the 401 and then hit it again. If the asker or their page has gone, nothing is asked or replayed. The user gets one toast, and the rejection is marked `pageLeft`.
- `src/infrastructure/http/types.ts` — Shared type aliases for the HTTP tier. It defines the request and error payload shapes, plus a request-config extension that carries retry-loop guards and replay metadata. The types are shared by the interceptors, the session credential's `onUnauthorized`, `step-up.ts` and `index.ts`.
- `src/infrastructure/http/url.ts` — Defines the single rule for converting an Axios request URL into the pathname the HTTP layer matches on. It strips the scheme/host and query string and guarantees a leading slash. Consumers share this one rule so they can't recognise different sets of URLs.
- `src/infrastructure/http/validate.ts` — Contract validation for `orvalMutator`. It decides, through env-driven feature flags, whether outgoing request bodies and incoming response bodies are parsed through Zod schemas generated from the OpenAPI spec. It also decides what a mismatch does: throw in dev, unit and e2e, or only report in production. The aim is to make the generated types' promise true, namely that a 2xx response carries the documented body. Stores rely on that promise and don't guard each read.

---
[[boilerplate-vue-frontend_INDEX|← boilerplate-vue-frontend index]]
