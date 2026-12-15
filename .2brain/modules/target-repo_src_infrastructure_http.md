---
tags:
  - 2brain
  - 2brain/module
  - project/target-repo
type: module
module: src/infrastructure/http/
files: 19
updated: 2026-12-15T05:46:25.394428+00:00
---

# src/infrastructure/http/

## Purpose

This module is the frontend's HTTP tier. It holds the single shared axios instance and the `orvalMutator`, which every orval-generated API client call passes through. Around that it handles cross-cutting transport concerns: request headers, optional contract validation, error normalization to RFC 9457 problem documents, optimistic concurrency, idempotency, and step-up re-authentication.

## Key parts

- **Entry point and client**
  - `index.ts` exports `orvalMutator`, which merges request config, optionally validates against the contract, and unwraps responses.
  - `client.ts` is the shared axios instance. It is inert: no interceptors and no app imports.
  - `install.ts` attaches the interceptors to that instance. It is kept separate from `index.ts` to avoid an import cycle through the session store.
- **Interceptors and auth flow**
  - `interceptors.ts` adds auth, language and analytics-consent headers to outbound requests. It normalizes every rejection into a problem-details envelope. It has no token-refresh logic.
  - `step-up.ts` handles a 401 with `REAUTH_REQUIRED`: it parks the request, shows one prompt, and replays the request once a fresh session exists. Other 401s go to the session credential's `onUnauthorized`.
  - `reauth-prompt.ts` is the Pinia store for the prompt's open/closed state.
  - `single-flight.ts` de-duplicates concurrent async operations.
- **Request semantics**
  - `etag.ts` stores `ETag`s and sends them back as `If-Match` on PUT/PATCH. A 412 means the record changed. DELETE carries no `If-Match`.
  - `idempotency.ts` keeps one `Idempotency-Key` per user intent. It reuses the key only while the first attempt may still be running or never arrived.
  - `passive.ts` marks self-initiated requests so they don't count as staff activity for the idle clock.
  - `antibot.ts` gives `.vue` files helpers for endpoints guarded by `humanChallengeGate`. They attach a solved challenge token and detect when to show the widget and retry.
- **Contract validation**
  - `response-schema-map.ts` maps method and URL pattern to Zod schemas. It resolves them lazily from `@api/routes` and `@api/schemas`, which keeps the large contract in its own chunk.
  - `validate.ts` runs the request and response parses. Mismatches are always reported, and whether they also throw depends on the build profile (`isReportOnly`).
  - `contract-mismatch-text.ts` holds the shared `[contract] … does not match the …` wording. The response validator, request validator and SSE client write it, and the Cypress hook matches it.
- **Errors and helpers**
  - `problem.ts` builds client-side problem documents for failures with no server problem body. It also reads real `application/problem+json` bodies that arrive as text or a Blob.
  - `envelope.ts` has type-guard readers for the `errors` list in a problem document.
  - `download.ts` turns a blob response with `Content-Disposition` into a `File` carrying the server's filename.
  - `url.ts` defines the one rule for turning a request URL into the matchable pathname.
  - `types.ts` holds type-only aliases, including the request-config extension with retry guards.

## How it connects

- **Generated API and session:** `index.ts` is the target of every generated client (via `orval.config.ts`). The interceptors depend on the session store and on `src/infrastructure/session.ts`, whose credential owns token renewal.
- **Other infrastructure and UI:** `reauth-prompt.ts` lives here because `step-up.ts` reads it and the infrastructure tier may not import `ui`. Of the listed neighbours, `src/infrastructure/utils/` is the one in the same tier. `src/ui/composables/` and `src/modules/notes/` are connected in the dependency graph, but the provided evidence doesn't say how.
- **Backend and tests:** `antibot.ts` pairs with the backend's `middlewares/human-challenge.ts`. The Cypress hook matches the text from `contract-mismatch-text.ts`. `scripts/e2e/` and the repository root (`orval.config.ts`, `eslint.config.ts`) are connected, but the evidence doesn't describe those links in detail.
- **External libraries:** `download.ts` is a leaf that imports only `content-disposition` and `@guebbit/js-toolkit`.

## Where to start

- `index.ts`: the `orvalMutator` is the path every API call takes.
- `install.ts` together with `interceptors.ts`: these show how headers and error normalization attach to the shared client, and `step-up.ts` shows how a 401 is handled.

## Connected modules
```mermaid
flowchart LR
    m_src_infrastructure_http["src/infrastructure/http/"]
    m_scripts_e2e["scripts/e2e/<br/>33 files"]
    m_src_infrastructure_utils["src/infrastructure/utils/<br/>20 files"]
    m_src_modules_notes["src/modules/notes/<br/>38 files"]
    m_src_ui_composables["src/ui/composables/<br/>16 files"]
    m_src_infrastructure_http --- m_scripts_e2e
    m_src_infrastructure_http --- m_src_infrastructure_utils
    m_src_infrastructure_http --- m_src_modules_notes
    m_src_infrastructure_http --- m_src_ui_composables
    style m_src_infrastructure_http stroke-width:3px
```

[[target-repo_ROOT|/ (repository root)]] · [[target-repo_scripts_e2e|scripts/e2e/]] · [[target-repo_src_infrastructure_utils|src/infrastructure/utils/]] · [[target-repo_src_modules_notes|src/modules/notes/]] · [[target-repo_src_ui_composables|src/ui/composables/]]

## Files
- `src/infrastructure/http/antibot.ts` — Frontend helpers for forms that post to backend endpoints guarded by `humanChallengeGate`. A `.vue` file imports these helpers instead of `@api` directly (`no-restricted-imports`). The helpers attach a solved human-challenge token to a request and detect the failure that means "show the widget and retry." The paired backend counterpart is `<paired-backend>/src/infrastructure/http/middlewares/human-challenge.ts`.
- `src/infrastructure/http/client.ts` — Defines and exports the single shared axios instance used by every generated API client. It is a configured but inert leaf of the http tier: it has no interceptors and imports nothing from this app, so importing it can never re-enter `index.ts` during module evaluation. Interceptors are attached elsewhere.
- `src/infrastructure/http/contract-mismatch-text.ts` — Holds the shared wording for contract-mismatch diagnostics (`[contract] … does not match the …`). Three producers write this message: the response validator, the request validator, and the SSE client. The Cypress hook matches it. Defining the phrase in one place means rewording it can't silently break the hook.
- `src/infrastructure/http/download.ts` — Client-side download support. The server names every file it sends via `Content-Disposition` (RFC 6266), so this file turns a blob response carrying that header into a `File` bearing the server's name. Call sites then save `file.name` instead of inventing a name. It is a leaf of the http tier: it imports only the header parser (`content-disposition`) and `@guebbit/js-toolkit`, nothing from this app.
- `src/infrastructure/http/envelope.ts` — Type-guard based readers for the `errors` list in an RFC 9457 problem document. Every refusal from the server arrives in this shape, so the readers live in the transport layer rather than in a store. They narrow from `unknown` to a plain object and check keys, never trusting declared types. A success body is the payload itself, so there is nothing to unwrap for it.
- `src/infrastructure/http/etag.ts` — Client-side optimistic concurrency for the shared axios instance. It remembers the `ETag` that a GET, PATCH, or versioned action returned for a resource, and sends it back as `If-Match` on the next PUT/PATCH of that resource. The server answers 412 if someone else changed the record in between, and a form turns that into "reload". DELETE deliberately carries no `If-Match`.
- `src/infrastructure/http/idempotency.ts` — Manages `Idempotency-Key` headers for guarded write requests, with one reusable key per user intent. A UUID is minted up front and kept only while the first attempt may still be running or never arrived (a lost connection, or `409 IDEMPOTENCY_IN_FLIGHT`). After any answer, including a 5xx, a fresh key is minted. The API stores and replays every answer for a given key, so resending a key after a fault would replay that fault.
- `src/infrastructure/http/index.ts` — The public surface of the HTTP tier. It exports `orvalMutator`, the single function through which every orval-generated API client call passes (`orval.config.ts` points every generated client at it). It centralises request merging, optional contract validation and response unwrapping.
- `src/infrastructure/http/install.ts` — Registers the request and response interceptors on the shared axios instance. It lives apart from `index.ts` to avoid an import cycle: the interceptors read the session store, which reads the generated client, which imports `index.ts`'s `orvalMutator`. `npm run check` refuses that cycle.
- `src/infrastructure/http/interceptors.ts` — Defines the axios request and response-error interceptors for the app's HTTP client. Outbound requests get auth, language and analytics-consent headers. Every rejection on the way back is normalized into one problem-details envelope that call sites can rely on. It contains no token-refresh logic. That lives in the session credential's `onUnauthorized` in `src/infrastructure/session.ts`.
- `src/infrastructure/http/passive.ts` — Provides the per-call axios config that marks a request as passive, meaning it was not made by the person acting. The server counts every other request as activity for the staff idle clock. Reads the app makes on its own (token refresh, abilities re-read, notifications sync) must carry this header. Otherwise an unattended staff tab would never idle out.
- `src/infrastructure/http/problem.ts` — Builds client-side problem documents (RFC 9457 shape, the same as the API's) for failures where no server returned one: a dropped connection, a bare proxy error, or a response that broke the contract. It also reads a real `application/problem+json` body that arrived as text or a Blob. Downstream error handlers therefore deal with a single shape.
- `src/infrastructure/http/reauth-prompt.ts` — Pinia store holding the open/closed state of the step-up (re-authentication) prompt. It uses the same queued-promise shape as `src/ui/dialog.ts`, but resolves `void` rather than `boolean`, because a step-up answers "a fresh session now exists" rather than yes/no. It lives in `infrastructure/` because `step-up.ts` reads it directly and the infrastructure tier may not import `ui` (per the tier rules in `eslint.config.ts`).
- `src/infrastructure/http/response-schema-map.ts` — A route table that maps HTTP method + URL pattern to the Zod schemas for a response (and, optionally, a request body). It lets `orvalMutator` validate live responses against the contract without knowing which operation issued the call. Rows come from the generated `ROUTES` (`@api/routes`) and are resolved lazily against `@api/schemas`. That keeps the ~350 KB Zod contract in its own chunk instead of in every entry bundle.
- `src/infrastructure/http/single-flight.ts` — Provides a small helper that de-duplicates concurrent async operations. While one attempt is running, any other caller joins that same in-flight promise instead of starting a new one. The module doc names two users of this pattern: the session credential's token renewal (`onUnauthorized`) and the reauth prompt in `step-up.ts`.
- `src/infrastructure/http/step-up.ts` — Response error interceptor for the step-up flow. When the API answers a 401 with the `REAUTH_REQUIRED` error code, the request is parked, one re-authentication prompt is shown (single-flight), and the request is replayed once a fresh session exists. Every other 401 is delegated unchanged to the session credential's `onUnauthorized`.
- `src/infrastructure/http/types.ts` — Shared type aliases for the HTTP tier. It defines the request and error payload shapes, plus a request-config extension that carries retry-loop guards. The file contains types only, with no runtime code.
- `src/infrastructure/http/url.ts` — Defines the single rule for turning an Axios request URL into the pathname the HTTP layer matches on. It strips scheme/host and query string and guarantees a leading slash. It is a leaf module, so every consumer shares one definition of "the path" and cannot recognise different sets of URLs.
- `src/infrastructure/http/validate.ts` — Contract validation for `orvalMutator`. It gates and runs Zod parses of outgoing request bodies and incoming response bodies against the schemas resolved from the generated OpenAPI contract. A real mismatch is always reported to observability. Whether it also throws depends on the build profile (see `isReportOnly`).

---
[[target-repo_INDEX|← target-repo index]]
