---
type: reference
audience: [developer]
---

# Infrastructure

`src/infrastructure/` is the substrate: everything the application runs _on_, and nothing about
any domain. It is the bottom tier — it never knows modules exist, and `eslint.config.ts` stops it
finding out.

The mirror of the backend's tier of the same name, doing the browser-side half of the same jobs.

Each name below is a **concern**, never a kind: a folder once a concern needs more than one file,
a bare file while it needs one. There is no `stores/`, `helpers/` or `types/` bucket — a Pinia
store sits with the concern it serves, under the name of the job it does.

---

## The groups

```mermaid
%%{init: {'flowchart': {'nodeSpacing': 40, 'rankSpacing': 50}}}%%
flowchart LR
    Http["http/<br/><i>one axios instance</i>"] --> Session["session.ts<br/><i>viewer + credential slot</i>"]
    LocaleOverrides["locale-overrides.ts<br/><i>admin-edited copy</i>"]
    Obs["observability/<br/><i>Faro · Umami</i>"]
    Sse["create-sse-client.ts<br/><i>typed EventSource</i>"]
    Utils["utils/<br/><i>errors · formatters · logger</i>"]

    classDef a fill:#fef3c7,stroke:#d97706,color:#111827;
    classDef b fill:#dbeafe,stroke:#2563eb,color:#111827;
    classDef c fill:#ede9fe,stroke:#7c3aed,color:#111827;
    class Http,Session a;
    class LocaleOverrides,Sse b;
    class Obs,Utils c;
```

## `http/` — the API transport

Every request the app makes goes through one axios instance. The generated clients call it; they
never build a request themselves.

| File                                             | What it is                                                                                                                                                                                                                                                                                                                                           | Read next                                                                                  |
| ------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------ |
| `src/infrastructure/http/index.ts`               | The transport's public surface: the single unwrap point, `orvalMutator`.                                                                                                                                                                                                                                                                             | [OpenAPI Workflow](../build/openapi-workflow.md)                                           |
| `src/infrastructure/http/install.ts`             | Registers the interceptors on the axios instance. `src/main.ts` calls it at boot: registering them in `index.ts` made a cycle (interceptors -> session -> generated client -> `index.ts`).                                                                                                                                                           | [Request Flow](../understand/request-flow.md)                                              |
| `src/infrastructure/http/client.ts`              | The shared axios instance every generated client goes through — base URL, credentials, timeouts.                                                                                                                                                                                                                                                     | [Environment Variables](../operate/environment.md)                                         |
| `src/infrastructure/http/interceptors.ts`        | Asks the registered session credential to attach the access token, and shapes every rejection; reads it from outside a component scope, which is what lets a plain function make an authenticated call.                                                                                                                                              | [Security](../understand/security.md)                                                      |
| `src/infrastructure/http/step-up.ts`             | The step-up flow: a `REAUTH_REQUIRED` 401 is parked, answered by one password prompt, and replayed once a fresh session exists. Sits outside the session credential's `onUnauthorized` (the refresh) so it sees the error code first.                                                                                                                | [Account module](../modules/account.md#step-up-re-authentication)                          |
| `src/infrastructure/http/reauth-prompt.ts`       | The Pinia store behind that prompt: whether it is open, and the promise the parked requests wait on. Closes, rejecting every parked request, when the viewer changes or leaves; a request is stamped with who asked it, so another person's challenge never opens it. Lives here because the interceptor reads it and this tier may not import `ui`. | [Account module](../modules/account.md#step-up-re-authentication)                          |
| `src/infrastructure/http/single-flight.ts`       | One in-flight attempt shared by every caller that arrives while it runs — what makes five simultaneous 401s share one refresh and one prompt.                                                                                                                                                                                                        | [Security](../understand/security.md)                                                      |
| `src/infrastructure/http/idempotency.ts`         | One reusable `Idempotency-Key` per user intent (per subject for a refund, a receipt): kept only across a lost connection or `409 IDEMPOTENCY_IN_FLIGHT`, replaced after any answer, a 5xx included.                                                                                                                                                  | [Request Flow](../understand/request-flow.md)                                              |
| `src/infrastructure/http/etag.ts`                | Conditional writes, client side: remembers the `ETag` a GET or PATCH answered with, sends it back as `If-Match` on the next PUT or PATCH of that resource (never DELETE), forgets it when an action without a tag made it stale or the person changes (an answer for a person who left is never kept).                                               | [Request Flow](../understand/request-flow-strategies.md#conditional-writes)                |
| `src/infrastructure/http/download.ts`            | Downloads, client side: turns a blob answer that carries a `Content-Disposition` into a `File` of the server's name, and `saveDownload` saves it under that name.                                                                                                                                                                                    | [Request Flow](../understand/request-flow-strategies.md#downloads-are-named-by-the-server) |
| `src/infrastructure/http/antibot.ts`             | What a form fronting the backend's human-challenge gate needs: attach a solved token to a request, and recognise the 403 that means "show the widget and retry".                                                                                                                                                                                     | [Security](../understand/security.md)                                                      |
| `src/infrastructure/http/envelope.ts`            | Readers for the `errors` list of a problem-details rejection. A success has no wrapper to read: its body is the payload.                                                                                                                                                                                                                             | [Endpoints](./endpoints.md)                                                                |
| `src/infrastructure/http/validate.ts`            | Whether a response is parsed through its contract schema before the app sees it — the switch that turns the API's promises into a checked claim rather than a trusted one.                                                                                                                                                                           | [OpenAPI Workflow](../build/openapi-workflow.md)                                           |
| `src/infrastructure/http/response-schema-map.ts` | Maps every generated call site (method + URL) to the Zod schema validating its response. What makes the check above possible without a hand-written schema per call.                                                                                                                                                                                 | [OpenAPI Workflow](../build/openapi-workflow.md) · [Contracts](./contracts.md)             |
| `src/infrastructure/http/url.ts`                 | The one rule for turning a request URL into the pathname the layer matches on, so the route-schema table and the refresh exclusion list cannot recognise different sets of URLs.                                                                                                                                                                     | [OpenAPI Workflow](../build/openapi-workflow.md)                                           |
| `src/infrastructure/http/types.ts`               | The transport's own types — the request payload shape the generated clients hand over.                                                                                                                                                                                                                                                               | [App, Kernel & Types](./src-app.md)                                                        |

The i18n runtime itself — the vue-i18n instance, locale loading, the locale-aware link helper —
does not live here. It is `src/i18n/`, a separate, extractable tier below this one: see
[Layers](../understand/layers.md#tiers). Only `locale-overrides.ts`, below, stays in `infrastructure`,
because it is the one piece that calls the generated `@api` client.

## `observability/`

The two telemetry back ends behind one surface. Faro reports errors, traces and web vitals; Umami
reports product analytics. A caller emits and never learns which one answered.

| File                                         | What it is                                                                                                                                               | Read next                                                                                         |
| -------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------- |
| `src/infrastructure/observability/config.ts` | Environment-driven configuration for the two back ends — which are enabled, and with what keys. An unset variable is the opt-in switch: no URL, no Faro. | [Observability](../operate/observability.md) · [Environment Variables](../operate/environment.md) |
| `src/infrastructure/observability/store.ts`  | The Pinia store that lazily initialises both SDKs and exposes the one emit surface the app calls.                                                        | [Observability](../operate/observability.md) · [Umami](../operate/umami.md)                       |

## Single-file concerns

None has earned a folder: one file, one job, at the tier root.

| File                                      | What it is                                                                                                                                                                                                                                                                                                                                                | Read next                                                                                     |
| ----------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------- |
| `src/infrastructure/session.ts`           | Who is signed in: the least the app must know about them (a minimal projection and their rules), and the `SessionCredential` a module registers to prove a session. A Pinia store, filed under what it holds rather than under what it is built with.                                                                                                     | [Security](../understand/security.md) · [State & Routing](../understand/state-and-routing.md) |
| `src/infrastructure/static-pages.ts`      | The shop's prose pages (about, FAQ, terms, privacy, legal) and the one formula that turns a page name into its route name; the list is generated from `shared/rules/static-pages.yaml`.                                                                                                                                                                   | [Shared rules](../understand/shared-rules.md)                                                 |
| `src/infrastructure/create-sse-client.ts` | The typed `EventSource` wrapper: subscribes to a stream, decodes each event against the generated realtime types, and forwards the stream's errors to the caller — the browser's own `EventSource` does the retrying, this wrapper adds no reconnect logic of its own. `EventSource` cannot set headers, which is why the stream authenticates by cookie. | [Realtime](../understand/realtime.md)                                                         |
| `src/infrastructure/locale-overrides.ts`  | The runtime half of the dictionaries: which languages exist, and what an admin has edited. The bundled files (`src/i18n/`) are defaults; this is what lets copy change without a deploy. It makes no API call of its own: the `locales` module registers the two reads (`registerLocaleOverrides`), and with none the bundled languages stand alone.      | [Admin Dashboard](../operate/admin-dashboard.md)                                              |

## `utils/`

| File                                                     | What it is                                                                                                                                                                                               | Read next                                                                   |
| -------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------- |
| `src/infrastructure/utils/logger.ts`                     | The only module allowed to touch `console` — `no-console` is an error everywhere else, so this is the seam where that ban is paid for once.                                                              | [Observability](../operate/observability.md)                                |
| `src/infrastructure/utils/errors.ts`                     | Extracts a human-readable message from any thrown or rejected value, so a `catch` never renders `[object Object]`.                                                                                       | [Endpoints](./endpoints.md)                                                 |
| `src/infrastructure/utils/formatters.ts`                 | Display formatting — dates, money, and the shared fallback rendered when a value is empty or unavailable.                                                                                                | [UI Kit](./src-ui.md)                                                       |
| `src/infrastructure/utils/money.ts`                      | Money as the API writes it, a decimal string at the currency's own places: exact `BigInt` sums, products and comparisons, and padding a typed amount. No floats.                                         | [Cart](../modules/cart.md)                                                  |
| `src/infrastructure/utils/images.ts`                     | Given a record's `imageUrl` or `thumbnailUrl`, what `<img src>` gets: resolved to absolute, or the bundled placeholder when the API stored nothing.                                                      | [UI Kit](./src-ui.md)                                                       |
| `src/infrastructure/utils/forms.ts`                      | Form plumbing shared by the modules: dropping `null`s from a PATCH body, and the upload-then-clear sequence a multipart part cannot express in one request.                                              | [Security](../understand/security.md)                                       |
| `src/infrastructure/utils/use-blocking-error.ts`         | One workflow's own blocked state: a message shown in place beside what it blocked, with a real failure still reported to Faro.                                                                           | [Request Flow](../understand/request-flow.md)                               |
| `src/infrastructure/utils/use-missing-record.ts`         | What a detail page does when the API says its record is not there or not for this caller: the Error page, not placeholders that never fill.                                                              | [Request Flow](../understand/request-flow.md)                               |
| `src/infrastructure/utils/use-stale-record.ts`           | What an edit form does with a 412: a warning in place, a "reload latest" that re-reads the record, never a silent resend.                                                                                | [Request Flow](../understand/request-flow-strategies.md#conditional-writes) |
| `src/infrastructure/utils/use-link-token.ts`             | Reads the one-time token a mailed link carries in its URL fragment, and clears it from the address bar once the page has read it.                                                                        | [Security](../understand/security.md)                                       |
| `src/infrastructure/utils/country-codes.ts`              | The ISO 3166-1 country list the address forms offer.                                                                                                                                                     | [Account module](../modules/account.md)                                     |
| `src/infrastructure/utils/uploads.ts`                    | Client-side limits for the multipart image fields, mirroring what the API will accept so a rejection happens before the request.                                                                         | [Security](../understand/security.md)                                       |
| `src/infrastructure/utils/use-reset-on-viewer-change.ts` | Empties a store's per-person refs when the signed-in person leaves or is replaced, so a cart or a wishlist never outlives its owner on a shared tab. The query cache is not its job: the app forgets it. | [Security](../understand/security.md)                                       |
