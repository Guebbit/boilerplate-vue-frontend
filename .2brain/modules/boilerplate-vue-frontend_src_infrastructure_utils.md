---
tags:
  - 2brain
  - 2brain/module
  - project/boilerplate-vue-frontend
type: module
module: src/infrastructure/utils/
files: 22
updated: 2026-12-29T05:18:56.375859+00:00
---

# src/infrastructure/utils/

## Purpose

`src/infrastructure/utils/` holds the app's shared, mostly framework-light helpers for talking to the API and handling what comes back. It covers error handling and failure strategy, form-to-request-body translation, display formatting, sorting, money, storage, and a few safety guards. It also holds several small Vue composables that depend on observability (Faro), which the `ui` tier is not allowed to import.

## Key parts

- **Failure handling**
  - `errors.ts` binds the app's fallback wording to the toolkit's message extractor and classifies rejections (transport failure, answered by the API, idempotency and gateway cases). It also provides `notifyErrorMessages` (toast + Faro) for ambient failures.
  - `use-ambient-error.ts` is the handler for failed background reads, which show a toast.
  - `use-blocking-error.ts` holds the inline error state for a blocked workflow (save, delete, refund, lookup). A view renders it through `InlineErrorAlert`.
  - `use-missing-record.ts` sends the visitor to the shell's Error page on a 404 or 403. Any other failure becomes an ambient toast.
  - `use-stale-record.ts` handles a 412 or a conflicting re-read with an in-place "reload latest" warning. It never resends the stale edit on its own.
  - `already-done.ts` re-reads the record when the server refuses a repeated write, to check whether the operation already took effect.
- **Request ordering and re-entry**
  - `request-ticket.ts` is a pure ticket scheme that stops a slow, old answer from overwriting a newer one. A reset invalidates all earlier tickets.
  - `single-flight.ts` drops repeat calls to an async handler while the first is still unsettled.
  - `use-page-gone.ts` reports whether the component or scope that started a request has been disposed.
  - `use-reset-on-viewer-change.ts` resets a per-person Pinia store when the viewer changes or leaves.
- **Request and response shaping**
  - `forms.ts` (`toRequestBody`, `shapeBody`) translates form state into request bodies: `null` clears a field, an omitted key leaves it unchanged, and `''` is sent only where the schema allows it.
  - `list-row.ts` handles list rows merged over cached records. It makes omitted keys explicit and detects when a row disagrees with the cache.
  - `sort.ts` reads the server's `sort` grammar and converts between the CSV string and Vuetify's `{ key, order }[]` model.
  - `day-range.ts` converts a `YYYY-MM-DD` string into the first or last instant of that day, in the browser's local time zone. The `…From` / `…To` list filters use it.
  - `money.ts` does arithmetic on decimal-string amounts using `BigInt` minor units, with no floats.
  - `uploads.ts` mirrors the backend's image-upload limits and builds a Zod rule from them. This is a UX hint only, because the backend re-checks every upload.
- **Display**
  - `formatters.ts` holds locale-bound formatters that supply the active locale and a shared empty-value glyph.
  - `images.ts` turns API image paths into fetchable URLs and supplies a bundled placeholder.
- **Platform and safety**
  - `logger.ts` is the only module allowed to use `console`. It gates output by a severity ceiling and an opt-in scope set for `debug`/`info`.
  - `safe-storage.ts` provides non-throwing wrappers around Web Storage and `JSON.parse`.
  - `same-origin-path.ts` validates `?continue=` redirect targets to block open redirects.
  - `use-link-token.ts` reads a one-time `#token=…` from the URL fragment, then erases the fragment.

## How it connects

- **`src/infrastructure/` and `src/infrastructure/http/`**: the utils sit inside the infrastructure tier next to the HTTP transport. `use-stale-record.ts` pairs with the transport's `etag.ts`, which sends the `If-Match` header. The error helpers work on API rejections.
- **`src/ui/composables/`**: `use-blocking-error.ts` lives here instead of in `ui/composables` because it touches observability, which the `ui` tier may not import (per the `eslint.config.ts` boundary rules).
- **`src/i18n/`**: `formatters.ts` binds to the active locale through `getCurrentLocale()`.
- **`src/modules/`, `src/app/` and `src/kernel/`**: these appear in the dependency graph. The listed docs don't say how each one uses these helpers. Feature modules are the natural callers of the form, sort, money, list and error helpers, and `docs/understand/request-flow.md` and `docs/understand/request-flow-strategies.md` describe the intended usage.

## Where to start

- `errors.ts`: it sets up the blocked-vs-ambient failure vocabulary that several other files build on. `docs/understand/request-flow.md` explains when to use which.
- `forms.ts`: it explains the null / omitted / empty-string contract between form state and request bodies. Much of the other request-shaping code relies on that contract.

## Connected modules
```mermaid
flowchart LR
    m_src_infrastructure_utils["src/infrastructure/utils/"]
    m_scripts_e2e["scripts/e2e/<br/>34 files"]
    m_scripts_lighthouse["scripts/lighthouse/<br/>13 files"]
    m_scripts_mutation["scripts/mutation/<br/>10 files"]
    m_src["src/<br/>5 files"]
    m_src_app["src/app/<br/>32 files"]
    m_src_i18n["src/i18n/<br/>5 files"]
    m_src_infrastructure["src/infrastructure/<br/>11 files"]
    m_src_infrastructure_http["src/infrastructure/http/<br/>20 files"]
    m_src_kernel["src/kernel/<br/>9 files"]
    m_src_modules["src/modules/<br/>36 files"]
    m_src_ui_composables["src/ui/composables/<br/>17 files"]
    m_src_infrastructure_utils --- m_scripts_e2e
    m_src_infrastructure_utils --- m_scripts_lighthouse
    m_src_infrastructure_utils --- m_scripts_mutation
    m_src_infrastructure_utils --- m_src
    m_src_infrastructure_utils --- m_src_app
    m_src_infrastructure_utils --- m_src_i18n
    m_src_infrastructure_utils --- m_src_infrastructure
    m_src_infrastructure_utils --- m_src_infrastructure_http
    m_src_infrastructure_utils --- m_src_kernel
    m_src_infrastructure_utils --- m_src_modules
    m_src_infrastructure_utils --- m_src_ui_composables
    style m_src_infrastructure_utils stroke-width:3px
```

[[boilerplate-vue-frontend_ROOT|/ (repository root)]] · [[boilerplate-vue-frontend_scripts_e2e|scripts/e2e/]] · [[boilerplate-vue-frontend_scripts_lighthouse|scripts/lighthouse/]] · [[boilerplate-vue-frontend_scripts_mutation|scripts/mutation/]] · [[boilerplate-vue-frontend_src|src/]] · [[boilerplate-vue-frontend_src_app|src/app/]] · [[boilerplate-vue-frontend_src_i18n|src/i18n/]] · [[boilerplate-vue-frontend_src_infrastructure|src/infrastructure/]] · [[boilerplate-vue-frontend_src_infrastructure_http|src/infrastructure/http/]] · [[boilerplate-vue-frontend_src_kernel|src/kernel/]] · [[boilerplate-vue-frontend_src_modules|src/modules/]] · [[boilerplate-vue-frontend_src_ui_composables|src/ui/composables/]]

## Files
- `src/infrastructure/utils/already-done.ts` — Handles the case where a write was sent twice, or its response was lost, so the server refuses the repeat even though the operation succeeded. Before the refusal is accepted, the helper reads the record again to check whether the operation had in fact already taken effect. The module doc links to `docs/understand/request-flow-strategies.md#forms-and-late-answers`.
- `src/infrastructure/utils/day-range.ts` — Converts a calendar day string (`YYYY-MM-DD`, as held by a date input or carried in a URL) into the first or last instant of that day. It supports the staff lists' `…From` / `…To` filters, which take instants that are inclusive at both ends. The module is pure, and days are interpreted in the browser's local time zone. The server's days follow its own zone, so the two differ only for a viewer far from the server.
- `src/infrastructure/utils/errors.ts` — Shared error-handling helpers for API failures. It binds the app's fallback wording to the toolkit's message extractor, classifies rejections (transport failure vs. answered by the API, idempotency and gateway cases), and provides `notifyErrorMessages`, the toast + Faro pair that ambient failures (list refreshes, background polls) call. Blocked workflows (save, delete, lookup) use `getErrorMessage` through `useBlockingError` instead. That pairing keeps the error local and renders it through `InlineErrorAlert`. See `docs/understand/request-flow.md` for choosing between them.
- `src/infrastructure/utils/formatters.ts` — Locale-bound display formatters for the app. Each function wraps a pure formatter (mostly from `@guebbit/js-toolkit`, or `Intl` directly) and binds it to the active locale (`getCurrentLocale()`) and a shared empty-value glyph, so call sites never pass either themselves.
- `src/infrastructure/utils/forms.ts` — This file is the boundary between form state and request bodies. On the wire, `null` clears an optional field (RFC 7396), an omitted key leaves it unchanged, and `''` is legal only where the schema allows it. Text inputs know none of this, so `toRequestBody` and `shapeBody` translate once, in this file. The loaded record decides what changed. The generated Zod schema decides how an empty value is spelled.
- `src/infrastructure/utils/images.ts` — Turns the image paths the API stores (`imageUrl` / `thumbnailUrl`) into URLs a browser can fetch, and supplies a bundled placeholder for records with no image. The API returns paths relative to the API host (e.g. `/images/<hash>.png`). Passed straight to `<img src>`, those resolve against the frontend origin and 404 when the API is on a different host.
- `src/infrastructure/utils/list-row.ts` — Helpers for staff list rows that are stored with the toolkit's `partial` merge, which overlays a row on the full cached record. Because the API omits cleared fields instead of sending `null`, a plain merge would keep stale cached values. This file makes omitted keys explicit and detects when a list row disagrees with a cached record.
- `src/infrastructure/utils/logger.ts` — The single module in the app allowed to touch `console` (`no-console` is an error elsewhere). Every write is gated by a severity ceiling and, for `debug`/`info`, an opt-in scope set. Both are read once from env/runtime config at module load.
- `src/infrastructure/utils/money.ts` — Pure, Vue-free helpers for money amounts as the API sends them: decimal strings written at the currency's own number of places (`"19.90"`, JPY `"1000"`, KWD `"1.500"`). The string carries its scale, so the client needs no currency table. Arithmetic is done on whole minor units in `BigInt` and written back at the same scale, so no float touches an amount.
- `src/infrastructure/utils/request-ticket.ts` — Orders the answers of concurrent requests that write the same piece of state. Each request takes a ticket when it is sent, and its answer is applied only if no fresher answer has been applied since, so a slow old response can't overwrite a newer one. A reset acts as a barrier that invalidates all earlier tickets, keeping a late answer for a previous person out of the next person's store. The module is pure: no Vue, no timers.
- `src/infrastructure/utils/safe-storage.ts` — Wraps Web Storage (`localStorage` / `sessionStorage`) and `JSON.parse` in non-throwing helpers. Both can throw (blocked storage, full quota, malformed text), and every caller treats a throw as "nothing saved", so the `try/catch` is centralized here and the helpers return `undefined` or do nothing on failure.
- `src/infrastructure/utils/same-origin-path.ts` — Provides a single validation helper that a sign-in screen runs before following a `?continue=` redirect target. It confirms the value is a relative path on the current site, which blocks open-redirect and phishing tricks. It sits in shared utils so every sign-in module applies the same rule.
- `src/infrastructure/utils/single-flight.ts` — Provides a small guard that drops a repeat call to an async handler while the first call is still unsettled. It exists for confirm-then-write handlers: the dialog store queues questions, so two quick presses on a trigger would ask twice and write twice. `:disabled="loading"` alone can't prevent this because the attribute only updates on the next render.
- `src/infrastructure/utils/sort.ts` — Pure helpers for the server's `sort` grammar (JSON:API style, e.g. `-price,title`) and its two client-side shapes: the CSV string held in a URL or filter box, and Vuetify's `{ key, order }[]` model edited by a table header. It gives every list page one shared reading of the grammar.
- `src/infrastructure/utils/uploads.ts` — Client-side mirror of the backend's image-upload limits, plus a reusable Zod rule built from them. It is a UX affordance only: it lets users learn early that a file is too large or the wrong type. The backend independently re-checks Content-Type and magic bytes.
- `src/infrastructure/utils/use-ambient-error.ts` — Provides the error handler for background (fire-and-forget) reads that fail. Instead of blocking the UI, a failure shows an ambient toast. The module doc says the failure is also reported to Faro. This file doesn't do that reporting itself. It is the "ambient" half of the blocked-vs-ambient failure strategy in `docs/understand/request-flow-strategies.md`. `useMissingRecord` is the "record is not there" half.
- `src/infrastructure/utils/use-blocking-error.ts` — A Vue composable holding the inline error state of one blocked workflow (a failed save, delete, refund or lookup, or an empty lookup). A view renders it through `InlineErrorAlert` instead of a toast, so the message stays next to whatever it blocked. It is the inline counterpart of `notifyErrorMessages` in `errors.ts`: real failures are still reported to Faro, but the message isn't queued as a toast. It lives in `infrastructure/utils` rather than `ui/composables` because it touches observability, which the `ui` tier may not import (per `eslint.config.ts` boundary rules).
- `src/infrastructure/utils/use-link-token.ts` — Handles the one-time token that a mailed link carries in its URL fragment (`#token=…`). Fragments are never sent to a server, so the token stays out of access logs, proxy logs and `Referer` headers. This file closes the remaining exposure, which is the tab's own history and telemetry, by erasing the fragment after the token has been read.
- `src/infrastructure/utils/use-missing-record.ts` — A composable for record detail pages that handles the API reporting a record as missing (404) or forbidden (403). Instead of leaving the page stuck on loading placeholders, the visitor is sent to the shell's Error page. Any other failure is shown as an ambient toast.
- `src/infrastructure/utils/use-page-gone.ts` — A small Vue composable that tells a caller whether the component (or effect scope) that started a request has since been disposed. It lets async handlers skip navigation when an answer arrives late. It also lets them skip showing a failure when the page it would appear on no longer exists. The module doc points to `docs/understand/request-flow-strategies.md#forms-and-late-answers`.
- `src/infrastructure/utils/use-reset-on-viewer-change.ts` — A Vue composable that stops a Pinia store holding one person's data (for example a cart or wishlist) from outliving that person's session. Pinia stores last as long as the page, so without this the next visitor to sign in could see the previous person's data until a refetch finished. The hook calls the store's own reset function when the viewer changes or leaves.
- `src/infrastructure/utils/use-stale-record.ts` — A Vue composable that handles what an edit form does when the record changed underneath it: a save rejected with HTTP 412, or a re-read that moved a field under unsaved edits (a `holdWhileSubmitting` conflict). It shows an in-place warning (not a failure), offers "reload latest", and never resends the stale edit on its own. It pairs with `useBlockingError` (which displays the message) and the transport's `etag.ts` (which sent the `If-Match` header).

---
[[boilerplate-vue-frontend_INDEX|← boilerplate-vue-frontend index]]
