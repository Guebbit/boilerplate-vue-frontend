---
tags:
  - 2brain
  - 2brain/module
  - project/target-repo
type: module
module: src/infrastructure/http/
files: 19
updated: 2026-12-19T04:53:52.478632+00:00
---

# src/infrastructure/http/

## Purpose

This module is the frontend's HTTP tier. It holds the single shared axios instance and the `orvalMutator` that every orval-generated API client call passes through. Around that it provides the cross-cutting transport behavior: auth and language headers, error normalization into RFC 9457 problem documents, optional Zod contract validation, optimistic concurrency, idempotency keys, step-up re-authentication, and download handling.

## Key parts

- **Entry points and wiring**
  - `index.ts` exports `orvalMutator`, which merges request config, runs optional contract validation and unwraps the response.
  - `client.ts` defines the shared axios instance. It is deliberately inert, with no interceptors and no app imports.
  - `install.ts` attaches the interceptors to that instance. `src/main.ts` calls it once at boot. It is separate from `index.ts` to avoid a dependency cycle through the session store and generated client.
- **Interceptors and auth flow**
  - `interceptors.ts` adds auth, language and analytics-consent headers to requests. It normalizes every rejection into one problem-details envelope. Token refresh is not here. It lives in `onUnauthorized` in `src/infrastructure/session.ts`.
  - `step-up.ts` handles a 401 with `REAUTH_REQUIRED`. It parks the request, shows one prompt, then replays the request. Other 401s go to `onUnauthorized`.
  - `reauth-prompt.ts` is the Pinia store for the prompt's open/closed state.
  - `single-flight.ts` joins concurrent callers onto one in-flight promise.
- **Contract validation**
  - `validate.ts` runs Zod parses of request and response bodies. Mismatches are always reported to observability, and whether they also throw depends on the build profile.
  - `response-schema-map.ts` maps method and URL pattern to schemas. It is built from the generated `@api/routes` and resolved lazily against `@api/schemas`, which keeps the large Zod contract in its own chunk.
  - `contract-mismatch-text.ts` holds the shared mismatch wording, which the Cypress hook also matches.
- **Errors**
  - `problem.ts` builds client-side problem documents for failures with no server problem body. It also reads real `application/problem+json` bodies that arrive as text or a Blob.
  - `envelope.ts` has type-guard readers for the `errors` list in a problem document.
  - `types.ts` has the shared types, including a request-config extension with retry-loop guards.
- **Request semantics**
  - `etag.ts` stores `ETag` values and sends them back as `If-Match` on PUT and PATCH. DELETE carries no `If-Match`.
  - `idempotency.ts` manages one reusable `Idempotency-Key` per user intent.
  - `passive.ts` marks self-initiated requests so they don't count as activity for the staff idle clock.
  - `antibot.ts` attaches human-challenge tokens and detects when the widget must be shown and the request retried. `.vue` files use it instead of importing `@api` directly.
- **Leaf utilities**
  - `url.ts` defines the one rule for extracting a request's pathname.
  - `download.ts` turns a blob response with `Content-Disposition` into a `File` that carries the server's file name.

## How it connects

- **Repository root and `src/infrastructure/utils/`**: `index.ts` is the target of `orval.config.ts`. `download.ts` uses `@guebbit/js-toolkit` and the `content-disposition` parser. `src/infrastructure/utils/` is a listed dependency, but the evidence doesn't say which files use it.
- **`src/infrastructure/session.ts`**: the session credential's `onUnauthorized` does token renewal. `step-up.ts` delegates ordinary 401s to it. The interceptors read the session store, which is why `install.ts` is split out.
- **Backend counterpart**: `antibot.ts` pairs with `middlewares/human-challenge.ts` in the paired backend repo's `src/infrastructure/http/`.
- **`scripts/e2e/`**: the Cypress hook matches the text from `contract-mismatch-text.ts`. This is inferred from that file's description. The evidence doesn't confirm that the hook lives in `scripts/e2e/`.
- **`src/ui/composables/` and `src/modules/notes/`**: these are listed as graph neighbors. The evidence doesn't describe how they use this module. `.vue` files are directed to use `antibot.ts` rather than `@api`. The infrastructure tier may not import `ui`, which is why `reauth-prompt.ts` lives here.

## Where to start

- `index.ts`: shows the path every API call takes through `orvalMutator`.
- `install.ts` and `interceptors.ts`: show how requests and errors are processed and why the wiring is split into files.

## Connected modules
```mermaid
flowchart LR
    m_src_infrastructure_http["src/infrastructure/http/"]
    m_scripts_e2e["scripts/e2e/<br/>34 files"]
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
- `src/infrastructure/http/envelope.ts` — Type-guard based readers for the `errors` list in an RFC 9457 problem document. Every refusal from the server arrives in this shape, so the readers live in the transport layer rather than in a store. Each reader narrows from `unknown` to a plain object and then checks the key. It never trusts the generated types. A success response has no envelope: its body is the payload itself.
- `src/infrastructure/http/etag.ts` — Client-side optimistic concurrency for the shared axios instance. It remembers the `ETag` that a GET, PATCH, or versioned action returned for a resource, and sends it back as `If-Match` on the next PUT/PATCH of that resource. The server answers 412 if someone else changed the record in between, and a form turns that into "reload". DELETE deliberately carries no `If-Match`.
- `src/infrastructure/http/idempotency.ts` — Manages `Idempotency-Key` headers for guarded write requests, with one reusable key per user intent. A UUID is minted up front and kept only while the first attempt may still be running or never arrived (a lost connection, or `409 IDEMPOTENCY_IN_FLIGHT`). After any answer, including a 5xx, a fresh key is minted. The API stores and replays every answer for a given key, so resending a key after a fault would replay that fault.
- `src/infrastructure/http/index.ts` — The public surface of the HTTP tier. It exports `orvalMutator`, the single function through which every orval-generated API client call passes (`orval.config.ts` points every generated client at it). It centralises request merging, optional contract validation and response unwrapping.
- `src/infrastructure/http/install.ts` — Registers the request and response interceptors on the shared axios `instance`. It lives apart from `index.ts` to avoid a dependency cycle: the interceptors read the session store, which reads the generated client, which imports `index.ts`'s `orvalMutator`. `npm run check:architecture` rejects that cycle. `src/main.ts` calls it once at boot, and a spec that uses the real instance calls it in its own setup.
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
