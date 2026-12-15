---
tags:
  - 2brain
  - 2brain/module
  - project/target-repo
type: module
module: src/infrastructure/utils/
files: 20
updated: 2026-12-14T12:53:19.778190+00:00
---

# src/infrastructure/utils/

## Purpose

`src/infrastructure/utils/` is the shared toolbox for the app's non-UI plumbing. It holds small, mostly pure helpers (dates, money, sorting, formatting, image URLs, form-to-request translation), defensive wrappers (safe storage and JSON parsing, the only `console` access, same-origin redirect checks), and a few Vue composables that touch observability (Faro) and so can't live in the `ui` tier. Most of it exists so that a rule, such as how an error is classified, how money is scaled or how `sort` is parsed, is written once and shared by every module.

## Key parts

- **Error handling**
  - `errors.ts` binds the app's fallback wording to the toolkit's `extractErrorMessage` and classifies rejected API calls (no reply vs. answered, retryable, idempotency-related). It also provides `notifyErrorMessages`, the toast + Faro pair for ambient failures.
  - `use-blocking-error.ts` keeps an inline error next to the form or panel a failed workflow blocked, and still reports real failures to Faro.
  - `use-ambient-error.ts` supplies the toast + Faro handler for fire-and-forget background reads.
  - `use-missing-record.ts` handles detail pages: a 404 or 403 redirects to the shell's Error page, and any other failure becomes an ambient toast.
  - `use-stale-record.ts` handles HTTP 412 on save. It shows a warning, offers "reload latest", and never resends the stale edit automatically.
- **Request and state integrity**
  - `request-ticket.ts` orders concurrent answers that write the same state, so a slow old response can't overwrite a newer one. A reset invalidates all earlier tickets.
  - `single-flight.ts` drops repeat calls to an async handler while the first is unsettled. It guards confirm-then-write handlers against double presses.
  - `use-reset-on-viewer-change.ts` calls a store-supplied reset when the signed-in viewer changes or leaves, so one person's cart or wishlist doesn't show for the next.
  - `list-row.ts` makes omissions explicit for list rows stored with the toolkit's `partial` merge, and tracks cached records that a list row has contradicted.
- **Data shaping**
  - `forms.ts` translates form state into a request body once. `null` clears a field, an omitted field leaves it alone, and `''` is used only where the generated Zod schema allows it.
  - `money.ts` does decimal-string money arithmetic in `BigInt` minor units, with no floats, and parses typed locale-formatted amounts.
  - `sort.ts` parses and serializes the server's `sort` grammar, in both its CSV and Vuetify `{ key, order }[]` forms.
  - `day-range.ts` turns a `YYYY-MM-DD` string into the first or last instant of that day in the browser's local time zone, for the lists' `…From` / `…To` filters.
- **Display and assets**
  - `formatters.ts` holds locale-bound formatters, so call sites pass neither the locale nor the empty-value glyph. It also has a few presentation helpers (short ids, megabytes, addresses).
  - `images.ts` turns stored image paths into fetchable URLs and supplies a bundled placeholder.
  - `uploads.ts` mirrors the backend's image-upload limits and builds a reusable Zod rule from them. It is a UX affordance only, because the backend re-checks every upload.
- **Browser and security guards**
  - `logger.ts` is the only module allowed to use `console`. It gates writes by a severity ceiling and, for `debug`/`info`, an opt-in scope set, both resolved at module load.
  - `safe-storage.ts` provides non-throwing wrappers for `localStorage`/`sessionStorage` and `JSON.parse`.
  - `same-origin-path.ts` provides `isSameOriginPath`, which sign-in screens run before following a `?continue=` target.
  - `use-link-token.ts` reads a one-time `#token=…` from a mailed link's URL fragment, then strips the fragment.

## How it connects

- **`docs/`**: `errors.ts` points to `docs/understand/request-flow.md`, and `use-ambient-error.ts` to `docs/understand/request-flow-strategies.md`, for choosing between toast and inline errors.
- **`src/infrastructure/http/`**: `use-stale-record.ts` pairs with the transport's `etag.ts`, which sends the `If-Match` header. The error classifiers in `errors.ts` work on rejected API calls from that layer.
- **`src/ui/composables/`**: `use-blocking-error.ts` lives here, not in `ui/composables`, because the ESLint tier rules stop the `ui` tier importing observability code. Display code in `ui` can therefore use these helpers, but the dependency does not run the other way.
- **`src/modules/*`** (account, api-keys, locales, notes, observability, users, webhooks): feature modules are the consumers. They use these helpers for forms, lists, sign-in redirects, link tokens, store resets and error display. The dependency graph links them, but this page doesn't say which module uses which file.
- **`src/app/` and `src/infrastructure/`**: this module is part of the infrastructure tier. The app shell owns the Error page that `use-missing-record.ts` redirects to.
- **`scripts/e2e/` and `scripts/lighthouse/`**: they appear in the graph, but the documented purposes don't describe a specific relationship.

## Where to start

- `errors.ts`: it defines the app's error vocabulary and the ambient-vs-blocking split, and the other error composables build on it.
- `forms.ts` or `sort.ts`: pick whichever matches the page you are working on. Both show the module's usual style of pure, shared translation between UI state and the wire format.

## Connected modules
```mermaid
flowchart LR
    m_src_infrastructure_utils["src/infrastructure/utils/"]
    m_docs["docs/<br/>10 files"]
    m_scripts_e2e["scripts/e2e/<br/>33 files"]
    m_scripts_lighthouse["scripts/lighthouse/<br/>13 files"]
    m_src["src/<br/>28 files"]
    m_src_app["src/app/<br/>31 files"]
    m_src_infrastructure["src/infrastructure/<br/>13 files"]
    m_src_infrastructure_http["src/infrastructure/http/<br/>19 files"]
    m_src_modules_account_components["src/modules/account/components/<br/>21 files"]
    m_src_modules_account_views["src/modules/account/views/<br/>14 files"]
    m_src_modules_api_keys["src/modules/api-keys/<br/>21 files"]
    m_src_modules_locales["src/modules/locales/<br/>44 files"]
    m_src_modules_notes["src/modules/notes/<br/>40 files"]
    m_src_modules_observability["src/modules/observability/<br/>36 files"]
    m_src_modules_users["src/modules/users/<br/>34 files"]
    m_src_modules_webhooks["src/modules/webhooks/<br/>38 files"]
    m_src_infrastructure_utils --- m_docs
    m_src_infrastructure_utils --- m_scripts_e2e
    m_src_infrastructure_utils --- m_scripts_lighthouse
    m_src_infrastructure_utils --- m_src
    m_src_infrastructure_utils --- m_src_app
    m_src_infrastructure_utils --- m_src_infrastructure
    m_src_infrastructure_utils --- m_src_infrastructure_http
    m_src_infrastructure_utils --- m_src_modules_account_components
    m_src_infrastructure_utils --- m_src_modules_account_views
    m_src_infrastructure_utils --- m_src_modules_api_keys
    m_src_infrastructure_utils --- m_src_modules_locales
    m_src_infrastructure_utils --- m_src_modules_notes
    m_src_infrastructure_utils --- m_src_modules_observability
    m_src_infrastructure_utils --- m_src_modules_users
    m_src_infrastructure_utils --- m_src_modules_webhooks
    style m_src_infrastructure_utils stroke-width:3px
```

[[target-repo_ROOT|/ (repository root)]] · [[target-repo_docs|docs/]] · [[target-repo_scripts_e2e|scripts/e2e/]] · [[target-repo_scripts_lighthouse|scripts/lighthouse/]] · [[target-repo_src|src/]] · [[target-repo_src_app|src/app/]] · [[target-repo_src_infrastructure|src/infrastructure/]] · [[target-repo_src_infrastructure_http|src/infrastructure/http/]] · [[target-repo_src_modules_account_components|src/modules/account/components/]] · [[target-repo_src_modules_account_views|src/modules/account/views/]] · [[target-repo_src_modules_api-keys|src/modules/api-keys/]] · [[target-repo_src_modules_locales|src/modules/locales/]] · [[target-repo_src_modules_notes|src/modules/notes/]] · [[target-repo_src_modules_observability|src/modules/observability/]] · [[target-repo_src_modules_users|src/modules/users/]] · … and 2 more

## Files
- `src/infrastructure/utils/day-range.ts` — Converts a calendar day string (`YYYY-MM-DD`, as held by a date input or carried in a URL) into the first or last instant of that day. It supports the staff lists' `…From` / `…To` filters, which take instants inclusive at both ends. The module is pure, and days are interpreted in the browser's local time zone, not the server's.
- `src/infrastructure/utils/errors.ts` — Shared error-handling helpers for the app. It binds the app's fallback wording to the toolkit's `extractErrorMessage`, classifies rejected API calls (no reply vs. answered, retryable, idempotency-related), and provides `notifyErrorMessages`, the toast + Faro pair used for *ambient* failures such as list refreshes and background polls. Blocked workflows (save, delete, lookup) use `useBlockingError` instead, which reuses `getErrorMessage` but keeps the error local and renders it through `InlineErrorAlert`. `docs/understand/request-flow.md` explains which to use.
- `src/infrastructure/utils/formatters.ts` — Locale-bound display formatters for the app. Each function wraps a pure formatter (mostly from `@guebbit/js-toolkit`, otherwise `Intl` directly) and binds the active locale and the shared empty-value glyph, so call sites never pass either. It also holds a few small presentation helpers (short ids, megabytes, addresses).
- `src/infrastructure/utils/forms.ts` — The form-to-wire boundary. On the wire, `null` clears an optional field (RFC 7396), an omitted field leaves it alone, and `''` is legal only where the schema allows it. Text inputs know none of this, so this file translates form state into a request body once, using the loaded record to decide what changed and the generated Zod schema to decide how "empty" is spelled.
- `src/infrastructure/utils/images.ts` — Turns the image paths the API stores (`imageUrl`, `thumbnailUrl`) into URLs a browser can fetch, and supplies a bundled placeholder for records with no image. The two helpers answer the same question, "what goes in `<img src>`?", from two sides.
- `src/infrastructure/utils/list-row.ts` — Helpers for staff list rows stored with the toolkit's `partial` merge. That merge overlays a row on the full cached record, so a key the row omits (the API never sends `null`, so absent means unset) would keep its stale cached value. This file makes omissions explicit and tracks cached records that a list row has contradicted.
- `src/infrastructure/utils/logger.ts` — The single module in the app allowed to touch `console` (`no-console` is an error elsewhere). It gates every write by a severity ceiling and, for `debug`/`info`, an opt-in scope set. Both are resolved once at module load, not per call.
- `src/infrastructure/utils/money.ts` — Pure, Vue-free helpers for money as the API sends it: decimal strings written at the currency's own number of places (`"19.90"`, JPY `"1000"`, KWD `"1.500"`). Because the text carries its scale, no currency table is needed. Arithmetic is done on whole minor units in `BigInt` and written back at the same scale, so no float touches an amount. The file also parses typed, locale-formatted amounts into plain decimals.
- `src/infrastructure/utils/request-ticket.ts` — Orders the answers of concurrent requests that write the same state. Each request takes a ticket when it is sent, and its answer is applied only if no fresher answer has been applied since, so a slow old response cannot overwrite a newer one. A reset acts as a barrier that invalidates all earlier tickets, which keeps a late answer for a previous person out of the next person's store. The module is pure: no Vue, no timers.
- `src/infrastructure/utils/safe-storage.ts` — Wraps Web Storage (`localStorage` / `sessionStorage`) and `JSON.parse` in non-throwing helpers. Both can throw (blocked storage, full quota, malformed text), and every caller treats a throw as "nothing saved". The `try/catch` therefore lives here once, and the helpers return `undefined` or do nothing on failure.
- `src/infrastructure/utils/same-origin-path.ts` — Provides a single validator, `isSameOriginPath`, that sign-in screens run before following a `?continue=` redirect target. It guards against open-redirect and malformed-location attacks. It lives in a shared utils file so every sign-in module applies the same rule.
- `src/infrastructure/utils/single-flight.ts` — Provides a small guard that drops repeat calls to an async handler while the first call is still unsettled. It exists for confirm-then-write handlers: the dialog store queues questions, so two quick presses on a trigger would ask twice and write twice. `:disabled="loading"` can't prevent this alone, because the attribute only updates on the next render.
- `src/infrastructure/utils/sort.ts` — Pure helpers for the server's `sort` grammar (JSON:API style, e.g. `-price,title`) and its two client-side shapes: the CSV string held in a URL or filter box, and Vuetify's `{ key, order }[]` model edited by a table header. It exists so every list page shares one interpretation of the grammar.
- `src/infrastructure/utils/uploads.ts` — Client-side mirror of the backend's image-upload limits, plus a reusable Zod rule built from them. It is a UX affordance only: it lets users learn about a wrong type or oversized file before the upload, while the backend independently re-checks `Content-Type` and magic bytes.
- `src/infrastructure/utils/use-ambient-error.ts` — Composable that supplies the error handler for fire-and-forget background reads. When such a read fails, the handler shows an "ambient" toast and reports the error to Faro. It is the "ambient" half of the blocked-vs-ambient failure split described in `docs/understand/request-flow-strategies.md#blocked-vs-ambient-failures`. `useMissingRecord` covers the "record is not there" half.
- `src/infrastructure/utils/use-blocking-error.ts` — A Vue composable that holds the inline error state for a workflow that cannot proceed (a failed save, delete, refund or lookup, or a lookup that returned nothing). It is the inline counterpart to a toast. The message stays next to the form or panel it blocked, and real failures are still reported to Faro. It lives in `infrastructure/utils` rather than `ui/composables` because it touches observability, which the `ui` tier may not import (per the ESLint tier boundary rules).
- `src/infrastructure/utils/use-link-token.ts` — Helpers for a one-time token carried in the URL fragment (`#token=…`) of a mailed link. Fragments are never sent to a server, so the token stays out of access logs, proxy logs and `Referer` headers. The remaining exposure is the tab's own history and telemetry, which this file closes by stripping the fragment after the token has been read.
- `src/infrastructure/utils/use-missing-record.ts` — A composable for record detail pages that decides what to do when the API reports a record as missing or forbidden. A 404 or 403 redirects the visitor to the shell's Error page, so they are not left on loading placeholders forever. Any other failure is shown as an ambient toast.
- `src/infrastructure/utils/use-reset-on-viewer-change.ts` — Provides a composable that stops one person's store data from surviving into the next person's session. Pinia stores last as long as the browser tab, so data such as a cart or wishlist could otherwise still show after a different user signs in, until a refetch replaces it. The hook watches the signed-in viewer and calls a store-supplied reset when the viewer changes or leaves.
- `src/infrastructure/utils/use-stale-record.ts` — A Vue composable that handles what an edit form should do when its save is rejected with HTTP 412 (the record changed on the server since it was loaded). It shows a warning rather than a failure, offers "reload latest", and never resends the stale edit automatically. It pairs with `useBlockingError` (which displays the message) and the transport's `etag.ts` (which sends the `If-Match` header).

---
[[target-repo_INDEX|← target-repo index]]
