---
tags:
  - 2brain
  - 2brain/module
  - project/boilerplate-vue-frontend
type: module
module: src/infrastructure/http/
files: 19
updated: 2026-12-24T04:34:44.166049+00:00
---

# src/infrastructure/http/

## Purpose

This module is the frontend's HTTP transport tier. It holds the one shared axios instance, the `orvalMutator` that every generated API client call passes through, and the interceptors for auth, errors, step-up re-authentication, optimistic concurrency and idempotency. It also normalizes every failure into one RFC 9457 problem-document shape, and it validates traffic against the OpenAPI/Zod contract.

## Key parts

- **Entry and client**
  - `index.ts` exports `orvalMutator`. It merges the request, optionally validates against the contract, and unwraps the response.
  - `client.ts` defines the shared axios instance. The instance is inert: it has no interceptors and imports nothing from the app.
  - `install.ts` attaches the interceptors to that instance. `src/main.ts` calls it once at boot. It is kept apart from `index.ts` to avoid a dependency cycle through the session store.
- **Interceptors and request policy**
  - `interceptors.ts` adds auth, language and analytics-consent headers to outbound requests. It normalizes every rejection into a problem envelope. Token refresh is not here. It lives in `onUnauthorized` in `src/infrastructure/session.ts`.
  - `step-up.ts` handles a 401 with `REAUTH_REQUIRED`. It parks the request, shows one prompt (single-flight), and replays the request. Other 401s go to `onUnauthorized`.
  - `reauth-prompt.ts` is the Pinia store that holds the prompt's open/closed state.
  - `single-flight.ts` joins concurrent callers onto one in-flight promise.
  - `etag.ts` sends the remembered `ETag` as `If-Match` on PUT/PATCH, and sends none on DELETE.
  - `idempotency.ts` manages one reusable `Idempotency-Key` per user intent.
  - `passive.ts` marks requests the user didn't make, so they don't count as staff activity.
  - `antibot.ts` attaches human-challenge tokens and detects when the widget must be shown and the request retried.
- **Contract validation**
  - `validate.ts` runs Zod parses of request and response bodies. A mismatch is always reported. Whether it also throws depends on the build profile.
  - `response-schema-map.ts` maps method and URL pattern to schemas. It resolves them lazily so the large Zod contract stays in its own chunk.
  - `contract-mismatch-text.ts` holds the shared `[contract] … does not match the …` wording that the Cypress hook matches.
- **Errors and helpers**
  - `problem.ts` builds client-side problem documents and reads `application/problem+json` bodies that arrive as text or a Blob.
  - `envelope.ts` has type-guard readers for a problem's `errors` list.
  - `url.ts` defines the one rule for turning a request URL into a pathname.
  - `download.ts` turns a blob response with a `Content-Disposition` header into a named `File`.
  - `types.ts` holds the shared types, including the request-config extension with retry-loop guards.

## How it connects

- Generated API clients (`@api`) call `orvalMutator`. `response-schema-map.ts` reads `@api/routes` and `@api/schemas`.
- The interceptors depend on the session store and the session credential in `src/infrastructure/session.ts`. This dependency is the reason `install.ts` is separate from `index.ts`.
- `src/infrastructure/utils/` is a listed dependency. `download.ts` also uses `@guebbit/js-toolkit`.
- `antibot.ts` exists so `.vue` files don't import `@api` directly. It pairs with a backend `human-challenge` middleware.
- `reauth-prompt.ts` sits in `infrastructure/` because the tier rules in `eslint.config.ts` stop that tier importing `ui`.
- The graph also links this module to `src/ui/composables/`, `src/modules/notes/`, `scripts/e2e/` and the repository root. The evidence given doesn't describe those relationships, so this page doesn't either. The Cypress hook that matches the contract-mismatch wording is the only e2e-side link the source files mention.

## Where to start

- `index.ts`: the public surface and the path every API call takes.
- `install.ts`, then `interceptors.ts`: how the interceptor chain is wired and how errors become problem documents.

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

[[boilerplate-vue-frontend_ROOT|/ (repository root)]] · [[boilerplate-vue-frontend_scripts_e2e|scripts/e2e/]] · [[boilerplate-vue-frontend_src_infrastructure_utils|src/infrastructure/utils/]] · [[boilerplate-vue-frontend_src_modules_notes|src/modules/notes/]] · [[boilerplate-vue-frontend_src_ui_composables|src/ui/composables/]]

## Files
- `src/infrastructure/http/antibot.ts` — Frontend helpers for forms that post to backend endpoints guarded by `humanChallengeGate`. A `.vue` file imports these helpers instead of `@api` directly (`no-restricted-imports`). The helpers attach a solved human-challenge token to a request and detect the failure that means "show the widget and retry." The paired backend counterpart is `<paired-backend>/src/infrastructure/http/middlewares/human-challenge.ts`.
- `src/infrastructure/http/client.ts` — Defines and exports the single shared axios instance used by every generated API client. It is a configured but inert leaf of the http tier: it has no interceptors and imports nothing from this app, so importing it can never re-enter `index.ts` during module evaluation. Interceptors are attached elsewhere.
- `src/infrastructure/http/contract-mismatch-text.ts` — Holds the shared wording for contract-mismatch diagnostics (`[contract] … does not match the …`). Three producers write this message: the response validator, the request validator, and the SSE client. The Cypress hook matches it. Defining the phrase in one place means rewording it can't silently break the hook.
- `src/infrastructure/http/download.ts` — Client-side download support. The server names every file it sends via `Content-Disposition` (RFC 6266), so this file turns a blob response carrying that header into a `File` bearing the server's name. Call sites then save `file.name` instead of inventing a name. It is a leaf of the http tier: it imports only the header parser (`content-disposition`) and `@guebbit/js-toolkit`, nothing from this app.
- `src/infrastructure/http/envelope.ts` — Type-guard based readers for the `errors` list of an RFC 9457 problem document. Each reader narrows `unknown` to a plain object and checks the key before use, so no declared type is trusted past the wire. It lives in the HTTP transport layer rather than a store because the problem shape belongs to the transport: every refusal arrives in it, and none of it concerns the session. A success has nothing to unwrap, since its body is the payload itself.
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
[[boilerplate-vue-frontend_INDEX|← boilerplate-vue-frontend index]]
