---
tags:
  - 2brain
  - 2brain/module
  - project/target-repo
type: module
module: src/infrastructure/utils/
files: 20
updated: 2026-12-14T09:37:15.326160+00:00
---

# src/infrastructure/utils/

## Purpose

`src/infrastructure/utils/` is the app's shared toolbox of small, mostly pure helpers and Vue composables that sit between the UI and the API. It covers error handling, display formatting, form-to-request translation, sorting, money, image URLs, safe browser storage, logging, and guards against races and duplicate submissions. Most files are self-contained; the composables live here (rather than in `ui/composables`) because they touch observability, which `ui` may not import.

## Key parts

- **Error handling**
  - `errors.ts`: binds the app's fallback wording to the toolkit's message extractor and classifies rejections (transport failure vs. answered by the API). It also holds idempotency predicates and `notifyErrorMessages` (toast plus Faro).
  - `use-ambient-error.ts`: error handler for fire-and-forget background reads, which shows a toast.
  - `use-blocking-error.ts`: inline error state for a workflow that cannot proceed (save, delete, refund, lookup). It still reports to Faro.
  - `use-missing-record.ts`: sends the visitor to the shell's Error page on a 404 or 403. Any other failure becomes an ambient toast.
  - `use-stale-record.ts`: handles a 412 on save with a warning and "reload latest". It never resends the edit automatically.
- **Data shaping**
  - `forms.ts`: `toRequestBody` turns form state into API bodies. `null` clears a field, an omitted key leaves it alone, and `''` is allowed only where the schema permits it.
  - `list-row.ts`: handles list rows stored with the toolkit's `partial` merge. It makes omitted keys explicit and detects disagreement with the cached record.
  - `sort.ts`: reads the server's `sort` grammar (for example `-price,title`) as a CSV string or as Vuetify's `{ key, order }[]`.
  - `money.ts`: decimal-string amounts, with arithmetic on `BigInt` minor units and no floats.
  - `formatters.ts`: locale-bound display formatters that use `getCurrentLocale()` and a shared empty-value glyph.
  - `day-range.ts`: turns a `YYYY-MM-DD` day into the first or last instant of that day, in the browser's local time zone, for the staff lists' `…From` / `…To` filters.
- **Concurrency and state safety**
  - `request-ticket.ts`: orders concurrent answers that write the same state. A reset invalidates all earlier tickets.
  - `single-flight.ts`: drops a repeat call to an async handler while the first is still unsettled.
  - `use-reset-on-viewer-change.ts`: resets a per-person Pinia store when the signed-in viewer changes or leaves.
- **Browser and security edges**
  - `safe-storage.ts`: non-throwing wrappers for Web Storage and `JSON.parse`.
  - `logger.ts`: the only module allowed to use `console`. Writes are gated by a severity ceiling and an opt-in scope set for `debug`/`info`.
  - `same-origin-path.ts`: validates a `?continue=` redirect target as a relative path on the current site.
  - `use-link-token.ts`: reads a one-time `#token=…` from the URL fragment and then strips the fragment.
- **Assets and uploads**
  - `images.ts`: resolves `imageUrl` / `thumbnailUrl` to a fetchable URL, with a bundled placeholder when there is none.
  - `uploads.ts`: a client-side mirror of the backend's image-upload limits plus a reusable Zod rule. It is a UX aid only, since the backend re-checks the file.

## How it connects

- **`src/infrastructure/http/`**: `use-stale-record.ts` pairs with the transport's `etag.ts`, which sends the `If-Match` header. The error helpers classify API rejections that come from this layer.
- **`src/ui/composables/` and `src/ui/molecules/`**: `use-blocking-error` is paired with the `InlineErrorAlert` molecule. The composables here sit in `infrastructure` so they can use observability, per the tier boundary rules in `eslint.config.ts`.
- **`src/i18n/`**: the formatters use the active locale through `getCurrentLocale()`.
- **`docs/`**: the ambient and blocking error composables implement the strategy described in `docs/understand/request-flow-strategies.md`.
- **Feature modules** such as `src/modules/notes/` and `src/modules/admin-key/`, plus `src/app/`: the dependency graph links these to the utils, and they consume the helpers listed above. The sign-in modules, for example, share the `same-origin-path.ts` rule.

## Where to start

- `errors.ts`: the blocked-vs-ambient error split runs through several files here and is easiest to follow from this file.
- `forms.ts`: a good example of this layer's role as a boundary that keeps wire-format rules in one place.

## Connected modules
```mermaid
flowchart LR
    m_src_infrastructure_utils["src/infrastructure/utils/"]
    m_docs_vitepress["docs/.vitepress/<br/>4 files"]
    m_scripts_e2e["scripts/e2e/<br/>33 files"]
    m_scripts_lighthouse["scripts/lighthouse/<br/>13 files"]
    m_src["src/<br/>9 files"]
    m_src_app["src/app/<br/>31 files"]
    m_src_i18n["src/i18n/<br/>5 files"]
    m_src_infrastructure["src/infrastructure/<br/>13 files"]
    m_src_infrastructure_http["src/infrastructure/http/<br/>19 files"]
    m_src_kernel["src/kernel/<br/>9 files"]
    m_src_modules_admin_key["src/modules/admin-key/<br/>13 files"]
    m_src_modules_notes["src/modules/notes/<br/>38 files"]
    m_src_ui_composables["src/ui/composables/<br/>16 files"]
    m_src_infrastructure_utils --- m_docs_vitepress
    m_src_infrastructure_utils --- m_scripts_e2e
    m_src_infrastructure_utils --- m_scripts_lighthouse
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

[[target-repo_ROOT|/ (repository root)]] · [[target-repo_docs_.vitepress|docs/.vitepress/]] · [[target-repo_scripts_e2e|scripts/e2e/]] · [[target-repo_scripts_lighthouse|scripts/lighthouse/]] · [[target-repo_src|src/]] · [[target-repo_src_app|src/app/]] · [[target-repo_src_i18n|src/i18n/]] · [[target-repo_src_infrastructure|src/infrastructure/]] · [[target-repo_src_infrastructure_http|src/infrastructure/http/]] · [[target-repo_src_kernel|src/kernel/]] · [[target-repo_src_modules_admin-key|src/modules/admin-key/]] · [[target-repo_src_modules_notes|src/modules/notes/]] · [[target-repo_src_ui_composables|src/ui/composables/]]

## Files
- `src/infrastructure/utils/day-range.ts` — Converts a calendar day string (`YYYY-MM-DD`, as held by a date input or carried in a URL) into the first or last instant of that day. It supports the staff lists' `…From` / `…To` filters, which take instants that are inclusive at both ends. The module is pure, and days are interpreted in the browser's local time zone. The server's days follow its own zone, so the two differ only for a viewer far from the server.
- `src/infrastructure/utils/errors.ts` — Shared error-handling helpers for API failures. It binds the app's fallback wording to the toolkit's message extractor, classifies rejections (transport failure vs. answered by the API), and provides idempotency-related predicates. It also contains `notifyErrorMessages`, the toast+Faro pair that ambient failures (list refreshes, background polls) call. Blocked workflows (save, delete, lookup) use `useBlockingError` instead, which relies on `getErrorMessage`.
- `src/infrastructure/utils/formatters.ts` — Locale-bound display formatters for the app. Each function wraps a pure formatter (mostly from `@guebbit/js-toolkit`, or `Intl` directly) and binds it to the active locale (`getCurrentLocale()`) and a shared empty-value glyph, so call sites never pass either themselves.
- `src/infrastructure/utils/forms.ts` — The form-to-wire boundary. It translates form state into API request bodies: on the wire `null` clears an optional field (RFC 7396), an omitted key leaves it alone, and `''` is legal only where the schema allows it. A text input knows none of this, so `toRequestBody` does the translation in one place. It uses the loaded record to decide what changed and the generated Zod schema to decide how "empty" is spelled.
- `src/infrastructure/utils/images.ts` — Answers one question for `<img src>`: given a record's `imageUrl` or `thumbnailUrl`, what URL should the browser fetch? It turns API-relative paths into absolute URLs, and it supplies a bundled placeholder when a record has no image.
- `src/infrastructure/utils/list-row.ts` — Helpers for staff list rows that are stored with the toolkit's `partial` merge, which overlays a row on the full cached record. Because the API omits cleared fields instead of sending `null`, a plain merge would keep stale cached values. This file makes omitted keys explicit and detects when a list row disagrees with a cached record.
- `src/infrastructure/utils/logger.ts` — The single module in the app allowed to touch `console` (`no-console` is an error everywhere else). Every write is gated by a severity ceiling and, for `debug`/`info`, an opt-in scope set. Both are read once from configuration at module load, not per call.
- `src/infrastructure/utils/money.ts` — Pure, Vue-free helpers for money amounts as the API sends them: decimal strings written at the currency's own number of places (`"19.90"`, JPY `"1000"`, KWD `"1.500"`). The string carries its scale, so the client needs no currency table. Arithmetic is done on whole minor units in `BigInt` and written back at the same scale, so no float touches an amount.
- `src/infrastructure/utils/request-ticket.ts` — Orders the answers of concurrent requests that write the same piece of state. Each request takes a ticket when it is sent, and its answer is applied only if no fresher answer has been applied since, so a slow old response can't overwrite a newer one. A reset acts as a barrier that invalidates all earlier tickets, keeping a late answer for a previous person out of the next person's store. The module is pure: no Vue, no timers.
- `src/infrastructure/utils/safe-storage.ts` — Wraps Web Storage (`localStorage` / `sessionStorage`) and `JSON.parse` in non-throwing helpers. Both can throw (blocked storage, full quota, malformed text), and every caller treats a throw as "nothing saved", so the `try/catch` is centralized here and the helpers return `undefined` or do nothing on failure.
- `src/infrastructure/utils/same-origin-path.ts` — Provides a single validation helper that a sign-in screen runs before following a `?continue=` redirect target. It confirms the value is a relative path on the current site, which blocks open-redirect and phishing tricks. It sits in shared utils so every sign-in module applies the same rule.
- `src/infrastructure/utils/single-flight.ts` — Provides a small guard that drops a repeat call to an async handler while the first call is still unsettled. It exists for confirm-then-write handlers: the dialog store queues questions, so two quick presses on a trigger would ask twice and write twice. `:disabled="loading"` alone can't prevent this because the attribute only updates on the next render.
- `src/infrastructure/utils/sort.ts` — Pure helpers for the server's `sort` grammar (JSON:API style, e.g. `-price,title`) and its two client-side shapes: the CSV string held in a URL or filter box, and Vuetify's `{ key, order }[]` model edited by a table header. It gives every list page one shared reading of the grammar.
- `src/infrastructure/utils/uploads.ts` — Client-side mirror of the backend's image-upload limits, plus a reusable Zod rule built from them. It is a UX affordance only: it lets users learn early that a file is too large or the wrong type. The backend independently re-checks Content-Type and magic bytes.
- `src/infrastructure/utils/use-ambient-error.ts` — Composable that supplies the error handler for fire-and-forget background reads. When such a read fails, the handler shows an ambient toast with the error's messages. The module doc describes it as the "ambient" half of the blocked-vs-ambient failure strategy in `docs/understand/request-flow-strategies.md`, with `useMissingRecord` as the "record is not there" half.
- `src/infrastructure/utils/use-blocking-error.ts` — A Vue composable holding the inline error state for a workflow that cannot proceed (a failed save, delete, refund or lookup, or a lookup that returned nothing). It is the inline counterpart to `notifyErrorMessages`. Failures still reach Faro, but the message stays next to the form or panel it blocked instead of going into the toast queue. It is paired with `InlineErrorAlert` (`src/ui/molecules/`). It lives in `infrastructure` rather than `ui/composables` because it touches observability, which `ui` may not import (per the tier boundary rules in `eslint.config.ts`).
- `src/infrastructure/utils/use-link-token.ts` — Helpers for a one-time token carried in the URL fragment (`#token=…`) of a mailed link. A fragment is never sent to a server, so the token stays out of access logs, proxy logs and `Referer` headers. The remaining exposure is the tab's own history and telemetry, which this file closes by stripping the fragment after the token has been read.
- `src/infrastructure/utils/use-missing-record.ts` — A composable for record detail pages that handles the API reporting a record as missing (404) or forbidden (403). Instead of leaving the page stuck on loading placeholders, the visitor is sent to the shell's Error page. Any other failure is shown as an ambient toast.
- `src/infrastructure/utils/use-reset-on-viewer-change.ts` — A Vue composable that stops a Pinia store holding one person's data (e.g. a cart or wishlist) from leaking to the next person on the same tab. Pinia stores live as long as the tab, so without a reset the previous viewer's data would show until a refetch lands. The hook calls the store's own reset when the signed-in person changes or leaves. That covers a logout here, a logout in another tab (which clears the viewer the same way), and a different account taking over.
- `src/infrastructure/utils/use-stale-record.ts` — A Vue composable that handles what an edit form should do when its save is rejected with HTTP 412 (Precondition Failed), meaning the record changed on the server after the form loaded it. It shows a warning (not a failure), offers "reload latest", and never resends the stale edit automatically. It pairs with `useBlockingError` (which shows the message) and the transport's `etag.ts` (which sent the `If-Match` header).

---
[[target-repo_INDEX|← target-repo index]]
