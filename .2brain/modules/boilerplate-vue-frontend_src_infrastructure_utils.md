---
tags:
  - 2brain
  - 2brain/module
  - project/boilerplate-vue-frontend
type: module
module: src/infrastructure/utils/
files: 20
updated: 2026-12-24T23:38:12.782406+00:00
---

# src/infrastructure/utils/

## Purpose

`src/infrastructure/utils/` holds the app's shared, mostly framework-light helpers: error handling, display formatting, form-to-API translation, storage and URL safety, request ordering, and a few composables for failure and session flows. It sits in the `infrastructure` tier so it can touch observability (Faro, toasts, `console`), which `ui` may not import.

## Key parts

- **Error handling and failure strategy**
  - `errors.ts` binds the app's fallback wording to the toolkit's message extractor. It classifies rejections as transport failures or API answers, provides the idempotency predicates, and exports `notifyErrorMessages` (toast plus Faro).
  - `use-ambient-error.ts` and `use-missing-record.ts` handle background read failures and 404/403 on detail pages.
  - `use-blocking-error.ts` keeps inline error state for blocked workflows such as save, delete and lookup.
  - `use-stale-record.ts` handles HTTP 412 on edit forms: a warning plus "reload latest", with no automatic resend.
- **Data shaping for the API**
  - `forms.ts` (`toRequestBody`) turns form state into request bodies. It uses the loaded record to decide what changed, and the generated Zod schema to decide how "empty" is spelled.
  - `list-row.ts` makes omitted keys explicit when a list row is merged over a cached record, and detects when the two disagree.
  - `sort.ts` reads the server's `sort` grammar and converts between the CSV string and Vuetify's `{ key, order }[]`.
  - `money.ts` does decimal-string money arithmetic on `BigInt` minor units, with no floats.
  - `day-range.ts` converts a `YYYY-MM-DD` string to the first or last instant of that day, for the `…From` / `…To` filters.
- **Display**
  - `formatters.ts` wraps the toolkit and `Intl` formatters, bound to the current locale and a shared empty-value glyph.
  - `images.ts` resolves API image paths to fetchable URLs and supplies a placeholder.
- **Safety and robustness**
  - `safe-storage.ts` provides non-throwing Web Storage and `JSON.parse` wrappers.
  - `same-origin-path.ts` validates `?continue=` redirect targets.
  - `use-link-token.ts` reads a one-time `#token=…` from the URL fragment and strips it afterwards.
  - `uploads.ts` mirrors the backend's image-upload limits and exposes a Zod rule. It is a UX hint only; the backend re-checks.
  - `logger.ts` is the only module allowed to use `console`. It gates output by severity and opt-in scopes, both read once from config at load.
- **Concurrency and session**
  - `request-ticket.ts` ensures only the freshest answer is applied, and a reset invalidates earlier tickets.
  - `single-flight.ts` drops repeat calls to an async handler while the first is unsettled.
  - `use-reset-on-viewer-change.ts` clears per-person stores on logout or account change.

## How it connects

- It lives inside `src/infrastructure/` alongside `src/infrastructure/http/`. `use-stale-record.ts` pairs with that module's `etag.ts`, which sends the `If-Match` header.
- `use-blocking-error.ts` pairs with `InlineErrorAlert` in `src/ui/molecules/`. It is placed here because `ui` cannot import observability, per the tier rules in `eslint.config.ts`. Note that `src/ui/composables/` is a listed neighbour.
- `docs/understand/request-flow-strategies.md` describes the blocked-versus-ambient failure strategy that the error helpers and composables implement.
- Feature modules such as `src/modules/admin-key/` and `src/modules/notes/`, and the app shell in `src/app/`, are in the dependency graph. The evidence here doesn't say which helpers each one uses.
- `use-missing-record.ts` sends the visitor to the shell's Error page.
- `formatters.ts` binds to the active locale through `getCurrentLocale()`, which ties it to the i18n setup (`src/i18n/`).

## Where to start

- `errors.ts` is the foundation of the error helpers. It shows how failures are classified and how `notifyErrorMessages` differs from `getErrorMessage`.
- `forms.ts` is the next read if you work on edit forms. It explains the `null` / omitted / `''` rules that the rest of the data-shaping helpers assume.

## Connected modules
```mermaid
flowchart LR
    m_src_infrastructure_utils["src/infrastructure/utils/"]
    m_docs["docs/<br/>9 files"]
    m_scripts_e2e["scripts/e2e/<br/>34 files"]
    m_scripts_lighthouse["scripts/lighthouse/<br/>13 files"]
    m_scripts_mutation["scripts/mutation/<br/>10 files"]
    m_src["src/<br/>9 files"]
    m_src_app["src/app/<br/>31 files"]
    m_src_i18n["src/i18n/<br/>5 files"]
    m_src_infrastructure["src/infrastructure/<br/>13 files"]
    m_src_infrastructure_http["src/infrastructure/http/<br/>19 files"]
    m_src_kernel["src/kernel/<br/>9 files"]
    m_src_modules_admin_key["src/modules/admin-key/<br/>15 files"]
    m_src_modules_notes["src/modules/notes/<br/>38 files"]
    m_src_ui_composables["src/ui/composables/<br/>16 files"]
    m_src_infrastructure_utils --- m_docs
    m_src_infrastructure_utils --- m_scripts_e2e
    m_src_infrastructure_utils --- m_scripts_lighthouse
    m_src_infrastructure_utils --- m_scripts_mutation
    m_src_infrastructure_utils --- m_src
    m_src_infrastructure_utils --- m_src_app
    m_src_infrastructure_utils --- m_src_i18n
    m_src_infrastructure_utils --- m_src_infrastructure
    m_src_infrastructure_utils --- m_src_infrastructure_http
    m_src_infrastructure_utils --- m_src_kernel
    m_src_infrastructure_utils --- m_src_modules_admin_key
    m_src_infrastructure_utils --- m_src_modules_notes
    m_src_infrastructure_utils --- m_src_ui_composables
    style m_src_infrastructure_utils stroke-width:3px
```

[[boilerplate-vue-frontend_ROOT|/ (repository root)]] · [[boilerplate-vue-frontend_docs|docs/]] · [[boilerplate-vue-frontend_scripts_e2e|scripts/e2e/]] · [[boilerplate-vue-frontend_scripts_lighthouse|scripts/lighthouse/]] · [[boilerplate-vue-frontend_scripts_mutation|scripts/mutation/]] · [[boilerplate-vue-frontend_src|src/]] · [[boilerplate-vue-frontend_src_app|src/app/]] · [[boilerplate-vue-frontend_src_i18n|src/i18n/]] · [[boilerplate-vue-frontend_src_infrastructure|src/infrastructure/]] · [[boilerplate-vue-frontend_src_infrastructure_http|src/infrastructure/http/]] · [[boilerplate-vue-frontend_src_kernel|src/kernel/]] · [[boilerplate-vue-frontend_src_modules_admin-key|src/modules/admin-key/]] · [[boilerplate-vue-frontend_src_modules_notes|src/modules/notes/]] · [[boilerplate-vue-frontend_src_ui_composables|src/ui/composables/]]

## Files
- `src/infrastructure/utils/day-range.ts` — Converts a calendar day string (`YYYY-MM-DD`, as held by a date input or carried in a URL) into the first or last instant of that day. It supports the staff lists' `…From` / `…To` filters, which take instants that are inclusive at both ends. The module is pure, and days are interpreted in the browser's local time zone. The server's days follow its own zone, so the two differ only for a viewer far from the server.
- `src/infrastructure/utils/errors.ts` — Shared error-handling helpers for API failures. It binds the app's fallback wording to the toolkit's message extractor, classifies rejections (transport failure vs. answered by the API), and provides idempotency-related predicates. It also contains `notifyErrorMessages`, the toast+Faro pair that ambient failures (list refreshes, background polls) call. Blocked workflows (save, delete, lookup) use `useBlockingError` instead, which relies on `getErrorMessage`.
- `src/infrastructure/utils/formatters.ts` — Locale-bound display formatters for the app. Each function wraps a pure formatter (mostly from `@guebbit/js-toolkit`, or `Intl` directly) and binds it to the active locale (`getCurrentLocale()`) and a shared empty-value glyph, so call sites never pass either themselves.
- `src/infrastructure/utils/forms.ts` — The form-to-wire boundary. It translates form state into API request bodies: on the wire `null` clears an optional field (RFC 7396), an omitted key leaves it alone, and `''` is legal only where the schema allows it. A text input knows none of this, so `toRequestBody` does the translation in one place. It uses the loaded record to decide what changed and the generated Zod schema to decide how "empty" is spelled.
- `src/infrastructure/utils/images.ts` — Turns the image paths the API stores (`imageUrl` / `thumbnailUrl`) into URLs a browser can fetch, and supplies a bundled placeholder for records with no image. The API returns paths relative to the API host (e.g. `/images/<hash>.png`). Passed straight to `<img src>`, those resolve against the frontend origin and 404 when the API is on a different host.
- `src/infrastructure/utils/list-row.ts` — Helpers for staff list rows that are stored with the toolkit's `partial` merge, which overlays a row on the full cached record. Because the API omits cleared fields instead of sending `null`, a plain merge would keep stale cached values. This file makes omitted keys explicit and detects when a list row disagrees with a cached record.
- `src/infrastructure/utils/logger.ts` — The single module in the app allowed to touch `console` (`no-console` is an error elsewhere). It gates every write by a severity ceiling and, for the quieter levels, an opt-in scope set. Both are read once from config at module load.
- `src/infrastructure/utils/money.ts` — Pure, Vue-free helpers for money amounts as the API sends them: decimal strings written at the currency's own number of places (`"19.90"`, JPY `"1000"`, KWD `"1.500"`). The string carries its scale, so the client needs no currency table. Arithmetic is done on whole minor units in `BigInt` and written back at the same scale, so no float touches an amount.
- `src/infrastructure/utils/request-ticket.ts` — Orders the answers of concurrent requests that write the same piece of state. Each request takes a ticket when it is sent, and its answer is applied only if no fresher answer has been applied since, so a slow old response can't overwrite a newer one. A reset acts as a barrier that invalidates all earlier tickets, keeping a late answer for a previous person out of the next person's store. The module is pure: no Vue, no timers.
- `src/infrastructure/utils/safe-storage.ts` — Wraps Web Storage (`localStorage` / `sessionStorage`) and `JSON.parse` in non-throwing helpers. Both can throw (blocked storage, full quota, malformed text), and every caller treats a throw as "nothing saved", so the `try/catch` is centralized here and the helpers return `undefined` or do nothing on failure.
- `src/infrastructure/utils/same-origin-path.ts` — Provides a single validation helper that a sign-in screen runs before following a `?continue=` redirect target. It confirms the value is a relative path on the current site, which blocks open-redirect and phishing tricks. It sits in shared utils so every sign-in module applies the same rule.
- `src/infrastructure/utils/single-flight.ts` — Provides a small guard that drops a repeat call to an async handler while the first call is still unsettled. It exists for confirm-then-write handlers: the dialog store queues questions, so two quick presses on a trigger would ask twice and write twice. `:disabled="loading"` alone can't prevent this because the attribute only updates on the next render.
- `src/infrastructure/utils/sort.ts` — Pure helpers for the server's `sort` grammar (JSON:API style, e.g. `-price,title`) and its two client-side shapes: the CSV string held in a URL or filter box, and Vuetify's `{ key, order }[]` model edited by a table header. It gives every list page one shared reading of the grammar.
- `src/infrastructure/utils/uploads.ts` — Client-side mirror of the backend's image-upload limits, plus a reusable Zod rule built from them. It is a UX affordance only: it lets users learn early that a file is too large or the wrong type. The backend independently re-checks Content-Type and magic bytes.
- `src/infrastructure/utils/use-ambient-error.ts` — Provides the error handler for background (fire-and-forget) reads that fail. Instead of blocking the UI, a failure shows an ambient toast. The module doc says the failure is also reported to Faro. This file doesn't do that reporting itself. It is the "ambient" half of the blocked-vs-ambient failure strategy in `docs/understand/request-flow-strategies.md`. `useMissingRecord` is the "record is not there" half.
- `src/infrastructure/utils/use-blocking-error.ts` — A Vue composable holding the inline error state for a workflow that cannot proceed (a failed save, delete, refund or lookup, or a lookup that returned nothing). It is the inline counterpart to `notifyErrorMessages`. Failures still reach Faro, but the message stays next to the form or panel it blocked instead of going into the toast queue. It is paired with `InlineErrorAlert` (`src/ui/molecules/`). It lives in `infrastructure` rather than `ui/composables` because it touches observability, which `ui` may not import (per the tier boundary rules in `eslint.config.ts`).
- `src/infrastructure/utils/use-link-token.ts` — Helpers for a one-time token carried in the URL fragment (`#token=…`) of a mailed link. A fragment is never sent to a server, so the token stays out of access logs, proxy logs and `Referer` headers. The remaining exposure is the tab's own history and telemetry, which this file closes by stripping the fragment after the token has been read.
- `src/infrastructure/utils/use-missing-record.ts` — A composable for record detail pages that handles the API reporting a record as missing (404) or forbidden (403). Instead of leaving the page stuck on loading placeholders, the visitor is sent to the shell's Error page. Any other failure is shown as an ambient toast.
- `src/infrastructure/utils/use-reset-on-viewer-change.ts` — A Vue composable that clears a store holding one person's data when the signed-in viewer changes or leaves. Pinia stores last as long as the tab, so without this a cart or wishlist loaded for one visitor could still show for the next one on the same tab until a refetch lands. The cases it covers are logout, logout in another tab (which clears the viewer the same way), and a different account taking over.
- `src/infrastructure/utils/use-stale-record.ts` — A Vue composable that handles what an edit form should do when its save is rejected with HTTP 412 (Precondition Failed), meaning the record changed on the server after the form loaded it. It shows a warning (not a failure), offers "reload latest", and never resends the stale edit automatically. It pairs with `useBlockingError` (which shows the message) and the transport's `etag.ts` (which sent the `If-Match` header).

---
[[boilerplate-vue-frontend_INDEX|← boilerplate-vue-frontend index]]
