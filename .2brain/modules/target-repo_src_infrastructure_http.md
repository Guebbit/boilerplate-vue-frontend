---
tags:
  - 2brain
  - 2brain/module
  - project/target-repo
type: module
module: src/infrastructure/http/
files: 19
updated: 2026-12-14T09:37:03.962823+00:00
---

# src/infrastructure/http/

## Purpose

This module is the frontend's HTTP transport tier. It owns the single shared axios instance, the `orvalMutator` through which every orval-generated API client call passes, and the cross-cutting request/response behaviour around it. That covers headers, error normalisation into RFC 9457 problem documents, optional contract validation, optimistic concurrency, idempotency, and the step-up re-authentication flow.

## Key parts

- **Entry point and client**
  - `index.ts` exports `orvalMutator`, which centralises request merging, optional contract validation and response unwrapping.
  - `client.ts` is the shared axios instance. It is configured but has no interceptors and imports nothing from the app.
  - `install.ts` attaches the interceptors. It is kept separate from `index.ts` to avoid an import cycle through the session store.
- **Interceptors and auth**
  - `interceptors.ts` adds auth, language and analytics-consent headers to requests and normalises every rejection into one problem envelope. It has no token-refresh logic.
  - `step-up.ts` handles 401 `REAUTH_REQUIRED` responses. It parks the request, shows one prompt, and replays the request once a fresh session exists. Other 401s go to the session credential's `onUnauthorized`.
  - `reauth-prompt.ts` is the Pinia store for the prompt's open/closed state.
  - `single-flight.ts` joins concurrent callers onto one in-flight promise.
- **Request semantics**
  - `etag.ts` stores ETags and sends them as `If-Match` on PUT/PATCH, so a 412 signals a concurrent edit. DELETE carries no `If-Match`.
  - `idempotency.ts` keeps one `Idempotency-Key` per user intent. It reuses the key only while the first attempt may still be running or never arrived, and mints a fresh one after any answer.
  - `passive.ts` marks requests the app makes on its own, so the server doesn't count them as staff activity.
  - `antibot.ts` provides helpers for forms guarded by the backend `humanChallengeGate`. They attach a solved challenge token and detect when the widget should be shown and the request retried.
- **Contract validation**
  - `validate.ts` runs Zod parses of request and response bodies. A mismatch is always reported to observability, and whether it also throws depends on the build profile.
  - `response-schema-map.ts` maps method and URL pattern to schemas. It is built from the generated `ROUTES` and resolved lazily so the large Zod contract stays in its own chunk.
  - `contract-mismatch-text.ts` holds the shared `[contract] …` message wording that the validators, the SSE client and the Cypress hook all rely on.
- **Errors, URLs, downloads**
  - `problem.ts` builds client-side problem documents when the server sent none, and reads problem bodies delivered as strings or Blobs.
  - `envelope.ts` has type-guard readers for the `errors` list of a problem document.
  - `url.ts` defines the single rule for turning a request URL into a matchable pathname.
  - `download.ts` turns a blob response with `Content-Disposition` into a `File` carrying the server's filename.
  - `types.ts` holds types only, including a request-config extension with retry-loop guards.

## How it connects

- The repository root supplies the generated API pieces (`@api/routes`, `@api/schemas`), the orval configuration that points every generated client at `orvalMutator`, and the lint tier rules. These rules explain why `reauth-prompt.ts` lives here and why `.vue` files use `antibot.ts` instead of importing `@api`.
- `src/infrastructure/utils/` is a sibling infrastructure module. `download.ts` imports `@guebbit/js-toolkit` and the `content-disposition` header parser, and the module's own session code, which also lives in `src/infrastructure/`, is called from the interceptors.
- `src/modules/notes/` and `src/ui/composables/` are consumers in the dependency graph. They reach the backend through the generated clients, which go through `orvalMutator`.
- `scripts/e2e/` is connected through the Cypress hook, which matches the contract-mismatch wording defined in `contract-mismatch-text.ts`.
- `antibot.ts` and the backend's `middlewares/human-challenge.ts` are paired halves of the human-challenge protocol.

## Where to start

- `index.ts`: the public surface and `orvalMutator`, which shows how a call flows through the tier.
- `install.ts` together with `interceptors.ts`: the cross-cutting request/response behaviour and where it is wired onto the axios instance.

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
- `src/infrastructure/http/envelope.ts` — Type-guard based readers for the `errors` list in an RFC 9457 problem document. Every refusal from the server arrives in this shape, so the readers live in the HTTP transport layer rather than in a session store. They narrow `unknown` values to plain objects and check keys, so no declared type is trusted past the wire. A success response has no envelope: its body is the payload itself.
- `src/infrastructure/http/etag.ts` — Client-side optimistic concurrency for the shared axios instance. It remembers the `ETag` that a GET, PATCH, or versioned action returned for a resource, and sends it back as `If-Match` on the next PUT/PATCH of that resource. The server answers 412 if someone else changed the record in between, and a form turns that into "reload". DELETE deliberately carries no `If-Match`.
- `src/infrastructure/http/idempotency.ts` — Manages `Idempotency-Key` headers for guarded write requests, with one reusable key per user intent. A UUID is minted up front and kept only while the first attempt may still be running or never arrived (a lost connection, or `409 IDEMPOTENCY_IN_FLIGHT`). After any answer, including a 5xx, a fresh key is minted. The API stores and replays every answer for a given key, so resending a key after a fault would replay that fault.
- `src/infrastructure/http/index.ts` — The public surface of the HTTP tier. It exports `orvalMutator`, the single function through which every orval-generated API client call passes (`orval.config.ts` points every generated client at it). It centralises request merging, optional contract validation and response unwrapping.
- `src/infrastructure/http/install.ts` — Registers the request and response interceptors on the shared axios instance. It lives apart from `index.ts` to avoid an import cycle: the interceptors read the session store, which reads the generated client, which imports `index.ts`'s `orvalMutator`. `npm run check` refuses that cycle.
- `src/infrastructure/http/interceptors.ts` — Defines the axios request and response-error interceptors for the app's HTTP client. Outbound requests get auth, language and analytics-consent headers. Every rejection on the way back is normalized into one problem-details envelope that call sites can rely on. It contains no token-refresh logic. That lives in the session credential's `onUnauthorized` in `src/infrastructure/session.ts`.
- `src/infrastructure/http/passive.ts` — Provides the per-call axios config that marks a request as passive, meaning it was not made by the person acting. The server counts every other request as activity for the staff idle clock. Reads the app makes on its own (token refresh, abilities re-read, notifications sync) must carry this header. Otherwise an unattended staff tab would never idle out.
- `src/infrastructure/http/problem.ts` — Builds RFC 9457 problem documents on the client for failures where the server never sent one (dropped connection, bare proxy error, contract-breaking response). Using the same shape as the API means downstream catch code handles a single format. It also reads a problem body that axios delivered as a string or Blob.
- `src/infrastructure/http/reauth-prompt.ts` — Pinia store holding the open/closed state of the step-up (re-authentication) prompt. It uses the same queued-promise shape as `src/ui/dialog.ts`, but resolves `void` rather than `boolean`, because a step-up answers "a fresh session now exists" rather than yes/no. It lives in `infrastructure/` because `step-up.ts` reads it directly and the infrastructure tier may not import `ui` (per the tier rules in `eslint.config.ts`).
- `src/infrastructure/http/response-schema-map.ts` — A route table that maps HTTP method + URL pattern to the Zod schemas for a response (and, optionally, a request body). It lets `orvalMutator` validate live responses against the contract without knowing which operation issued the call. Rows come from the generated `ROUTES` (`@api/routes`) and are resolved lazily against `@api/schemas`. That keeps the ~350 KB Zod contract in its own chunk instead of in every entry bundle.
- `src/infrastructure/http/single-flight.ts` — Provides a small helper that de-duplicates concurrent async operations. While one attempt is running, any other caller joins that same in-flight promise instead of starting a new one. The module doc names two users of this pattern: the session credential's token renewal (`onUnauthorized`) and the reauth prompt in `step-up.ts`.
- `src/infrastructure/http/step-up.ts` — Response error interceptor for the step-up flow. When the API answers a 401 with the `REAUTH_REQUIRED` error code, the request is parked, one re-authentication prompt is shown (single-flight), and the request is replayed once a fresh session exists. Every other 401 is delegated unchanged to the session credential's `onUnauthorized`.
- `src/infrastructure/http/types.ts` — Shared type aliases for the HTTP tier. It defines the request and error payload shapes, plus a request-config extension that carries retry-loop guards. The file contains types only, with no runtime code.
- `src/infrastructure/http/url.ts` — Defines the single rule for turning an Axios request URL into the pathname the HTTP layer matches on. It strips scheme/host and query string and guarantees a leading slash. It is a leaf module, so every consumer shares one definition of "the path" and cannot recognise different sets of URLs.
- `src/infrastructure/http/validate.ts` — Contract validation for `orvalMutator`. It gates and runs Zod parses of outgoing request bodies and incoming response bodies against the schemas resolved from the generated OpenAPI contract. A real mismatch is always reported to observability. Whether it also throws depends on the build profile (see `isReportOnly`).

---
[[target-repo_INDEX|← target-repo index]]
