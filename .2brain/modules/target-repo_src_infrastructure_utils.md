---
tags:
  - 2brain
  - 2brain/module
  - project/target-repo
type: module
module: src/infrastructure/utils/
files: 20
updated: 2026-12-19T06:53:18.232102+00:00
---

# src/infrastructure/utils/

## Purpose

`src/infrastructure/utils/` is the shared toolbox of the frontend's infrastructure tier. It holds small, mostly pure helpers and a few Vue composables that many feature modules reuse. They cover error handling, display formatting, form-to-request translation, money, sorting, images, storage, uploads and request ordering. Anything that touches observability (Faro, `console`) or must be shared across tiers lives here, so the `ui` tier doesn't have to import it.

## Key parts

- **Errors and failure handling**
  - `errors.ts` binds the app's fallback wording to the toolkit's `extractErrorMessage`. It classifies rejected API calls (no reply vs. answered, retryable, idempotency-related). It also provides `notifyErrorMessages`, the toast + Faro pair for ambient failures.
  - `use-ambient-error.ts` handles failed background reads with a toast.
  - `use-blocking-error.ts` keeps inline error state for blocked workflows (save, delete, lookup). It also reports real failures to Faro.
  - `use-missing-record.ts` redirects to the shell's `Error` page on 404/403 and falls back to a toast for other failures.
  - `use-stale-record.ts` handles HTTP 412 on edit forms: it shows a warning and offers "reload latest". It never resends the stale edit.
- **Data shaping for the API**
  - `forms.ts` turns form state into a request body. `null` clears a field, an omitted field leaves it alone, and `''` is allowed only where the Zod schema permits it.
  - `money.ts` does arithmetic on decimal-string amounts using `BigInt` minor units, and parses locale-formatted input.
  - `sort.ts` handles the server's `sort` grammar, in CSV form and as Vuetify's `{ key, order }[]`.
  - `day-range.ts` turns `YYYY-MM-DD` into the first or last instant of that day in the browser's time zone, for the `…From` / `…To` filters.
  - `list-row.ts` makes omitted keys explicit when rows are stored with the toolkit's `partial` merge. It also tracks cached records that a list row has contradicted.
  - `uploads.ts` mirrors the backend's image-upload limits and exposes a reusable Zod rule. It is a UX check only.
- **Presentation**
  - `formatters.ts` holds locale-bound display formatters that bind the active locale and the empty-value glyph. It also has small helpers for short ids, megabytes and addresses.
  - `images.ts` resolves API-relative image paths and supplies a placeholder.
- **Concurrency and state safety**
  - `request-ticket.ts` applies only the freshest answer among concurrent requests. A reset invalidates all earlier tickets.
  - `single-flight.ts` drops repeat calls while an async handler is unsettled.
  - `use-reset-on-viewer-change.ts` clears a Pinia store when the signed-in viewer changes or leaves.
- **Platform and security**
  - `logger.ts` is the only module allowed to use `console`. Writes are gated by a severity ceiling and by opt-in scopes for `debug`/`info`, both read from env vars at load.
  - `safe-storage.ts` provides non-throwing wrappers for Web Storage and `JSON.parse`.
  - `same-origin-path.ts` provides `isSameOriginPath`, which sign-in screens run before following a `?continue=` target.
  - `use-link-token.ts` reads a one-time `#token=…` from the URL fragment and then strips it.

## How it connects

The dependency graph links this module to its parent `src/infrastructure/` and to `src/infrastructure/http/`. The only HTTP relationship stated in the files is that `use-stale-record.ts` pairs with the transport's `etag.ts`, which sends `If-Match`. The files also link to `src/modules/observability/` (Faro reporting from `errors.ts` and `use-blocking-error.ts`), `src/ui/composables/` and `src/app/` (shell `Error` page). The feature modules in the graph (`account`, `api-keys`, `locales`, `notes`, `users`, `webhooks`) are consumers of these helpers. The file descriptions don't say which helper each one uses. The graph also lists `scripts/e2e/`, `scripts/lighthouse/` and `scripts/mutation/`, but nothing in the evidence says how they use these files.

`use-blocking-error.ts` sits here instead of `ui/composables` because the ESLint tier rules stop the `ui` tier from importing observability code. For choosing between blocked and ambient error handling, see `docs/understand/request-flow.md` and `request-flow-strategies.md`.

## Where to start

- `errors.ts` is the foundation of the app's error handling. Read it with `use-blocking-error.ts` to see the blocked vs. ambient split.
- `forms.ts` defines the wire semantics (`null` / omitted / `''`) that most edit screens depend on.

## Connected modules
```mermaid
flowchart LR
    m_src_infrastructure_utils["src/infrastructure/utils/"]
    m_scripts_e2e["scripts/e2e/<br/>34 files"]
    m_scripts_lighthouse["scripts/lighthouse/<br/>13 files"]
    m_scripts_mutation["scripts/mutation/<br/>10 files"]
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
    m_src_infrastructure_utils --- m_scripts_e2e
    m_src_infrastructure_utils --- m_scripts_lighthouse
    m_src_infrastructure_utils --- m_scripts_mutation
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

[[target-repo_ROOT|/ (repository root)]] · [[target-repo_scripts_e2e|scripts/e2e/]] · [[target-repo_scripts_lighthouse|scripts/lighthouse/]] · [[target-repo_scripts_mutation|scripts/mutation/]] · [[target-repo_src|src/]] · [[target-repo_src_app|src/app/]] · [[target-repo_src_infrastructure|src/infrastructure/]] · [[target-repo_src_infrastructure_http|src/infrastructure/http/]] · [[target-repo_src_modules_account_components|src/modules/account/components/]] · [[target-repo_src_modules_account_views|src/modules/account/views/]] · [[target-repo_src_modules_api-keys|src/modules/api-keys/]] · [[target-repo_src_modules_locales|src/modules/locales/]] · [[target-repo_src_modules_notes|src/modules/notes/]] · [[target-repo_src_modules_observability|src/modules/observability/]] · [[target-repo_src_modules_users|src/modules/users/]] · … and 2 more

## Files
- `src/infrastructure/utils/day-range.ts` — Converts a calendar day string (`YYYY-MM-DD`, as held by a date input or carried in a URL) into the first or last instant of that day. It supports the staff lists' `…From` / `…To` filters, which take instants inclusive at both ends. The module is pure, and days are interpreted in the browser's local time zone, not the server's.
- `src/infrastructure/utils/errors.ts` — Shared error-handling helpers for the app. It binds the app's fallback wording to the toolkit's `extractErrorMessage`, classifies rejected API calls (no reply vs. answered, retryable, idempotency-related), and provides `notifyErrorMessages`, the toast + Faro pair used for *ambient* failures such as list refreshes and background polls. Blocked workflows (save, delete, lookup) use `useBlockingError` instead, which reuses `getErrorMessage` but keeps the error local and renders it through `InlineErrorAlert`. `docs/understand/request-flow.md` explains which to use.
- `src/infrastructure/utils/formatters.ts` — Locale-bound display formatters for the app. Each function wraps a pure formatter (mostly from `@guebbit/js-toolkit`, otherwise `Intl` directly) and binds the active locale and the shared empty-value glyph, so call sites never pass either. It also holds a few small presentation helpers (short ids, megabytes, addresses).
- `src/infrastructure/utils/forms.ts` — The form-to-wire boundary. On the wire, `null` clears an optional field (RFC 7396), an omitted field leaves it alone, and `''` is legal only where the schema allows it. Text inputs know none of this, so this file translates form state into a request body once, using the loaded record to decide what changed and the generated Zod schema to decide how "empty" is spelled.
- `src/infrastructure/utils/images.ts` — Turns the image paths an API record stores (`imageUrl`, `thumbnailUrl`) into something `<img src>` can fetch. It also supplies a bundled placeholder for records with no image. The API returns paths relative to the API host. Left unchanged, the browser resolves them against the frontend origin, which gives broken images when `VITE_API_URL` points at another host.
- `src/infrastructure/utils/list-row.ts` — Helpers for staff list rows stored with the toolkit's `partial` merge. That merge overlays a row on the full cached record, so a key the row omits (the API never sends `null`, so absent means unset) would keep its stale cached value. This file makes omissions explicit and tracks cached records that a list row has contradicted.
- `src/infrastructure/utils/logger.ts` — The single module in the app allowed to touch `console` (`no-console` is an error everywhere else). It gates every write by a severity ceiling and, for `debug`/`info`, an opt-in scope set. Both are read once from env vars at module load.
- `src/infrastructure/utils/money.ts` — Pure, Vue-free helpers for money as the API sends it: decimal strings written at the currency's own number of places (`"19.90"`, JPY `"1000"`, KWD `"1.500"`). Because the text carries its scale, no currency table is needed. Arithmetic is done on whole minor units in `BigInt` and written back at the same scale, so no float touches an amount. The file also parses typed, locale-formatted amounts into plain decimals.
- `src/infrastructure/utils/request-ticket.ts` — Orders the answers of concurrent requests that write the same state. Each request takes a ticket when it is sent, and its answer is applied only if no fresher answer has been applied since, so a slow old response cannot overwrite a newer one. A reset acts as a barrier that invalidates all earlier tickets, which keeps a late answer for a previous person out of the next person's store. The module is pure: no Vue, no timers.
- `src/infrastructure/utils/safe-storage.ts` — Wraps Web Storage (`localStorage` / `sessionStorage`) and `JSON.parse` in non-throwing helpers. Both can throw (blocked storage, full quota, malformed text), and every caller treats a throw as "nothing saved". The `try/catch` therefore lives here once, and the helpers return `undefined` or do nothing on failure.
- `src/infrastructure/utils/same-origin-path.ts` — Provides a single validator, `isSameOriginPath`, that sign-in screens run before following a `?continue=` redirect target. It guards against open-redirect and malformed-location attacks. It lives in a shared utils file so every sign-in module applies the same rule.
- `src/infrastructure/utils/single-flight.ts` — Provides a small guard that drops repeat calls to an async handler while the first call is still unsettled. It exists for confirm-then-write handlers: the dialog store queues questions, so two quick presses on a trigger would ask twice and write twice. `:disabled="loading"` can't prevent this alone, because the attribute only updates on the next render.
- `src/infrastructure/utils/sort.ts` — Pure helpers for the server's `sort` grammar (JSON:API style, e.g. `-price,title`) and its two client-side shapes: the CSV string held in a URL or filter box, and Vuetify's `{ key, order }[]` model edited by a table header. It exists so every list page shares one interpretation of the grammar.
- `src/infrastructure/utils/uploads.ts` — Client-side mirror of the backend's image-upload limits, plus a reusable Zod rule built from them. It is a UX affordance only: it spares users from waiting out a large upload just to be rejected. The backend independently re-checks Content-Type and magic bytes.
- `src/infrastructure/utils/use-ambient-error.ts` — Provides the error handler for background (fire-and-forget) reads that fail. Instead of blocking the UI, the failure is shown as an ambient toast notification. The module doc describes it as the "ambient" half of the blocked-vs-ambient failure strategy in `docs/understand/request-flow-strategies.md`. `useMissingRecord` covers the "record is not there" half.
- `src/infrastructure/utils/use-blocking-error.ts` — A Vue composable that holds the inline error state for a workflow that cannot proceed (a failed save, delete, refund or lookup, or a lookup that returned nothing). It is the inline counterpart to a toast. The message stays next to the form or panel it blocked, and real failures are still reported to Faro. It lives in `infrastructure/utils` rather than `ui/composables` because it touches observability, which the `ui` tier may not import (per the ESLint tier boundary rules).
- `src/infrastructure/utils/use-link-token.ts` — Helpers for a one-time token carried in the URL fragment (`#token=…`) of a mailed link. Fragments are never sent to a server, so the token stays out of access logs, proxy logs and `Referer` headers. The remaining exposure is the tab's own history and telemetry, which this file closes by stripping the fragment after the token has been read.
- `src/infrastructure/utils/use-missing-record.ts` — A composable for record (detail) pages. It decides what happens when the API reports that a record is missing or off-limits. A 404 or 403 redirects the visitor to the shell's `Error` page, so the page isn't stuck on its loading placeholders. Any other failure stays an ambient toast.
- `src/infrastructure/utils/use-reset-on-viewer-change.ts` — A Vue composable that clears a Pinia store holding one person's data (for example a cart or wishlist) when the signed-in viewer changes or leaves. Pinia stores last as long as the tab, so without this the previous visitor's data would still be shown to the next person until a refetch completes.
- `src/infrastructure/utils/use-stale-record.ts` — A Vue composable that handles what an edit form should do when its save is rejected with HTTP 412 (the record changed on the server since it was loaded). It shows a warning rather than a failure, offers "reload latest", and never resends the stale edit automatically. It pairs with `useBlockingError` (which displays the message) and the transport's `etag.ts` (which sends the `If-Match` header).

---
[[target-repo_INDEX|← target-repo index]]
