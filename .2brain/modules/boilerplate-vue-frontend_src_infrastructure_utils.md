---
tags:
  - 2brain
  - 2brain/module
  - project/boilerplate-vue-frontend
type: module
module: src/infrastructure/utils/
files: 23
updated: 2026-12-29T06:23:22.513380+00:00
---

# src/infrastructure/utils/

## Purpose

`src/infrastructure/utils/` is the shared toolbox for cross-cutting frontend concerns that sit between feature modules and the API or browser. It holds pure helpers (money, sort grammar, day ranges, formatting, form-to-wire translation, image URLs), safety wrappers (storage, logging, same-origin redirects, credential names), and Vue composables for the request lifecycle (error display, missing records, stale records, late answers, viewer changes). Each file applies one rule in one place, so feature modules don't reimplement it.

## Key parts

- **Error and failure strategy**
  - `errors.ts` binds the app's fallback wording to the toolkit's message extractor and classifies rejections as transport failures or answered ones. It also holds `notifyErrorMessages`, the toast plus Faro pair used for ambient failures.
  - `use-ambient-error.ts` is the handler for fire-and-forget background reads. It shows a toast and reports to Faro.
  - `use-blocking-error.ts` keeps an inline error for one blocked workflow (save, delete, lookup). `InlineErrorAlert` renders it.
  - `use-missing-record.ts` redirects to the shell's `Error` page on 404 or 403 for record pages. Other failures stay ambient toasts.
  - `use-stale-record.ts` handles an edit form whose record changed underneath it, for example after a 412 answer. It warns, offers "reload latest" and never resends the stale edit on its own.
- **Request ordering and re-entry**
  - `request-ticket.ts` applies an answer only if no fresher one has been applied. A reset invalidates all earlier tickets.
  - `single-flight.ts` drops repeat calls to an async handler while the first is unsettled.
  - `use-page-gone.ts` reports whether the starting component or effect scope was disposed before the response arrived.
  - `already-done.ts` re-reads the record before believing a refused write, so a repeated write that was in fact applied counts as success.
  - `use-reset-on-viewer-change.ts` calls a Pinia store's reset when the signed-in person changes or leaves.
- **Wire-format helpers**
  - `forms.ts` is the boundary between form state and the API wire format. Loaded-record diffing decides which fields changed. The Zod schema decides how an empty value is spelled.
  - `list-row.ts` makes omissions explicit for list rows stored with the toolkit's `partial` merge. It also tracks cached records that a list row has contradicted.
  - `sort.ts` converts the server's `sort` grammar between the CSV string and Vuetify's `{ key, order }[]` model.
  - `day-range.ts` turns `YYYY-MM-DD` into the first or last instant of that day in the browser's local time zone.
  - `money.ts` does decimal-string money arithmetic in `BigInt` minor units, with no floats. It also parses typed, locale-formatted amounts.
  - `uploads.ts` mirrors the backend's image-upload limits and builds a reusable Zod rule from them. It is a UX affordance only, because the backend re-checks every upload.
- **Display**
  - `formatters.ts` binds the toolkit's `formatXBase` functions to the app's active locale and a shared `EMPTY_VALUE`.
  - `images.ts` resolves stored image paths against the API host and supplies a placeholder.
- **Safety and browser access**
  - `logger.ts` is the only place allowed to use `console`. It gates writes by severity and, for `debug` and `info`, by an opt-in scope set. Both are read from env vars once, at module load.
  - `safe-storage.ts` provides non-throwing wrappers for Web Storage and `JSON.parse`.
  - `same-origin-path.ts` provides `isSameOriginPath`, which sign-in screens run before following a `?continue=` target.
  - `credential-name.ts` reduces `sk_` and `pat_` secrets to their public names, so a full secret doesn't reach URLs, history or logs.
  - `use-link-token.ts` reads a one-time `#token=…` from the URL fragment and then erases it.

## How it connects

The dependency graph links this module to the app shell (`src/app/`), the parent `src/infrastructure/` layer, `src/infrastructure/http/` (the transport; `use-stale-record.ts` pairs with its `etag.ts`), `src/kernel/`, `src/ui/composables/` and many feature modules. Those feature modules include `account`, `api-keys`, `locales`, `notes`, `observability`, `personal-tokens`, `users` and `webhooks`. The graph also lists the repository root and the `scripts/` folders `e2e`, `lighthouse` and `mutation`, but the evidence here doesn't describe how those relate.

Specific relationships the file docs support:
- `use-blocking-error.ts` lives here instead of `ui/composables` because it touches observability, which `ui` may not import. Its messages are rendered by `InlineErrorAlert` in `src/ui/molecules/`.
- The error, reset and missing-record composables report to or depend on observability (Faro). The shell's `Error` page is the redirect target for missing records.
- Feature modules such as account, api-keys and personal-tokens are the likely consumers of the credential, link-token and same-origin helpers. The evidence doesn't confirm which modules call which files.
- The design rationale lives in `docs/understand/request-flow.md` and `docs/understand/request-flow-strategies.md`.

## Where to start

- `errors.ts` is the entry point to the failure strategy. It shows the blocked-vs-ambient split and the toast-and-Faro helper, and it points to `docs/understand/request-flow.md` for which one to use at a call site.
- `use-blocking-error.ts` is a good second read. It shows the composable pattern used across the request-lifecycle files.

## Connected modules
```mermaid
flowchart LR
    m_src_infrastructure_utils["src/infrastructure/utils/"]
    m_scripts_e2e["scripts/e2e/<br/>34 files"]
    m_scripts_lighthouse["scripts/lighthouse/<br/>13 files"]
    m_scripts_mutation["scripts/mutation/<br/>10 files"]
    m_src["src/<br/>19 files"]
    m_src_app["src/app/<br/>32 files"]
    m_src_infrastructure["src/infrastructure/<br/>13 files"]
    m_src_infrastructure_http["src/infrastructure/http/<br/>20 files"]
    m_src_kernel["src/kernel/<br/>9 files"]
    m_src_modules_account["src/modules/account/<br/>18 files"]
    m_src_modules_account_components["src/modules/account/components/<br/>21 files"]
    m_src_modules_account_stores["src/modules/account/stores/<br/>9 files"]
    m_src_modules_account_views["src/modules/account/views/<br/>14 files"]
    m_src_modules_api_keys["src/modules/api-keys/<br/>9 files"]
    m_src_modules_locales["src/modules/locales/<br/>21 files"]
    m_src_modules_notes["src/modules/notes/<br/>18 files"]
    m_src_infrastructure_utils --- m_scripts_e2e
    m_src_infrastructure_utils --- m_scripts_lighthouse
    m_src_infrastructure_utils --- m_scripts_mutation
    m_src_infrastructure_utils --- m_src
    m_src_infrastructure_utils --- m_src_app
    m_src_infrastructure_utils --- m_src_infrastructure
    m_src_infrastructure_utils --- m_src_infrastructure_http
    m_src_infrastructure_utils --- m_src_kernel
    m_src_infrastructure_utils --- m_src_modules_account
    m_src_infrastructure_utils --- m_src_modules_account_components
    m_src_infrastructure_utils --- m_src_modules_account_stores
    m_src_infrastructure_utils --- m_src_modules_account_views
    m_src_infrastructure_utils --- m_src_modules_api_keys
    m_src_infrastructure_utils --- m_src_modules_locales
    m_src_infrastructure_utils --- m_src_modules_notes
    style m_src_infrastructure_utils stroke-width:3px
```

[[boilerplate-vue-frontend_ROOT|/ (repository root)]] · [[boilerplate-vue-frontend_scripts_e2e|scripts/e2e/]] · [[boilerplate-vue-frontend_scripts_lighthouse|scripts/lighthouse/]] · [[boilerplate-vue-frontend_scripts_mutation|scripts/mutation/]] · [[boilerplate-vue-frontend_src|src/]] · [[boilerplate-vue-frontend_src_app|src/app/]] · [[boilerplate-vue-frontend_src_infrastructure|src/infrastructure/]] · [[boilerplate-vue-frontend_src_infrastructure_http|src/infrastructure/http/]] · [[boilerplate-vue-frontend_src_kernel|src/kernel/]] · [[boilerplate-vue-frontend_src_modules_account|src/modules/account/]] · [[boilerplate-vue-frontend_src_modules_account_components|src/modules/account/components/]] · [[boilerplate-vue-frontend_src_modules_account_stores|src/modules/account/stores/]] · [[boilerplate-vue-frontend_src_modules_account_views|src/modules/account/views/]] · [[boilerplate-vue-frontend_src_modules_api-keys|src/modules/api-keys/]] · [[boilerplate-vue-frontend_src_modules_locales|src/modules/locales/]] · … and 6 more

## Files
- `src/infrastructure/utils/already-done.ts` — Helpers for treating a refused write as successful when it was actually already applied. A write that was sent twice, or whose answer was lost, can be refused on the second attempt even though the record already reflects it. These helpers re-read the record before the refusal is believed. Background is in `docs/understand/request-flow-strategies.md#forms-and-late-answers`.
- `src/infrastructure/utils/credential-name.ts` — Reduces a typed or pasted credential to its public name, so a whole secret never lands in a filter's address, the browser's history or a request log. It covers keys and personal tokens in the `sk_` and `pat_` formats.
- `src/infrastructure/utils/day-range.ts` — Converts a calendar day string (`YYYY-MM-DD`, as held by a date input or carried in a URL) into the first or last instant of that day. It supports the staff lists' `…From` / `…To` filters, which take instants inclusive at both ends. The module is pure, and days are interpreted in the browser's local time zone, not the server's.
- `src/infrastructure/utils/errors.ts` — Shared error-handling helpers for API failures. It binds the app's fallback wording to the toolkit's message extractor and classifies rejections as transport failures or answered ones. It also holds `notifyErrorMessages`, the toast plus Faro pair that ambient failures (list refreshes, background polls) call. Blocked workflows (save, delete, lookup) use `useBlockingError` instead. That hook reuses `getErrorMessage` but keeps the error local and renders it through `InlineErrorAlert`. `docs/understand/request-flow.md` says which one to use at a given call site.
- `src/infrastructure/utils/formatters.ts` — Locale-bound formatting wrappers for display values. The pure `formatXBase` functions from `@guebbit/js-toolkit` take a locale and an empty-value glyph as arguments. This file binds them to the app's active locale and to a shared `EMPTY_VALUE`, so call sites never pass either one.
- `src/infrastructure/utils/forms.ts` — This file is the boundary between form state and the API wire format. On the wire, `null` clears an optional field (RFC 7396), an omitted key leaves the field alone, and `''` is legal only where the schema allows it. Text inputs know none of this, so the file translates once, here. The loaded record decides which fields changed. The generated Zod schema decides how an empty value is spelled.
- `src/infrastructure/utils/images.ts` — Turns the image paths an API record stores (`imageUrl` or `thumbnailUrl`) into URLs a browser can fetch. It also supplies a bundled placeholder for records with no image. The API returns paths relative to the API host. If those paths went straight into `<img src>`, the browser would resolve them against the frontend origin and every stored image would 404.
- `src/infrastructure/utils/list-row.ts` — Helpers for staff list rows stored with the toolkit's `partial` merge. That merge overlays a row on the full cached record, so a key the row omits (the API never sends `null`, so absent means unset) would keep its stale cached value. This file makes omissions explicit and tracks cached records that a list row has contradicted.
- `src/infrastructure/utils/logger.ts` — The single module in the app allowed to touch `console` (`no-console` is an error elsewhere). It gates every write by a severity ceiling and, for `debug`/`info`, an opt-in scope set. Both are read once from env vars at module load.
- `src/infrastructure/utils/money.ts` — Pure, Vue-free helpers for money as the API sends it: decimal strings written at the currency's own number of places (`"19.90"`, JPY `"1000"`, KWD `"1.500"`). Because the text carries its scale, no currency table is needed. Arithmetic is done on whole minor units in `BigInt` and written back at the same scale, so no float touches an amount. The file also parses typed, locale-formatted amounts into plain decimals.
- `src/infrastructure/utils/request-ticket.ts` — Orders the answers of concurrent requests that write the same state. Each request takes a ticket when it is sent, and its answer is applied only if no fresher answer has been applied since, so a slow old response cannot overwrite a newer one. A reset acts as a barrier that invalidates all earlier tickets, which keeps a late answer for a previous person out of the next person's store. The module is pure: no Vue, no timers.
- `src/infrastructure/utils/safe-storage.ts` — Wraps Web Storage (`localStorage` / `sessionStorage`) and `JSON.parse` in non-throwing helpers. Both can throw (blocked storage, full quota, malformed text), and every caller treats a throw as "nothing saved". The `try/catch` therefore lives here once, and the helpers return `undefined` or do nothing on failure.
- `src/infrastructure/utils/same-origin-path.ts` — Provides a single validator, `isSameOriginPath`, that sign-in screens run before following a `?continue=` redirect target. It guards against open-redirect and malformed-location attacks. It lives in a shared utils file so every sign-in module applies the same rule.
- `src/infrastructure/utils/single-flight.ts` — Provides a small guard that drops repeat calls to an async handler while the first call is still unsettled. It exists for confirm-then-write handlers: the dialog store queues questions, so two quick presses on a trigger would ask twice and write twice. `:disabled="loading"` can't prevent this alone, because the attribute only updates on the next render.
- `src/infrastructure/utils/sort.ts` — Pure helpers for the server's `sort` grammar (JSON:API style, e.g. `-price,title`) and its two client-side shapes: the CSV string held in a URL or filter box, and Vuetify's `{ key, order }[]` model edited by a table header. It exists so every list page shares one interpretation of the grammar.
- `src/infrastructure/utils/uploads.ts` — Client-side mirror of the backend's image-upload limits, plus a reusable Zod rule built from them. It is a UX affordance only: it spares users from waiting out a large upload just to be rejected. The backend independently re-checks Content-Type and magic bytes.
- `src/infrastructure/utils/use-ambient-error.ts` — Provides the error handler for fire-and-forget background reads. When such a read fails, the handler shows an "ambient" toast, and the module header says the failure is also reported to Faro. It is the "ambient" half of the blocked-vs-ambient failure strategy described in `docs/understand/request-flow-strategies.md#blocked-vs-ambient-failures`. `useMissingRecord` is the "record is not there" half.
- `src/infrastructure/utils/use-blocking-error.ts` — A Vue composable holding the error state for one blocked workflow (a save, delete, refund or lookup that failed or came back empty). It is the inline counterpart to toast-based `notifyErrorMessages` in `errors.ts`. The message stays next to the form or panel it blocked, where `InlineErrorAlert` (`src/ui/molecules/`) renders it. Real failures are still reported to Faro. It lives in `infrastructure` instead of `ui/composables` because it touches observability, which `ui` may not import.
- `src/infrastructure/utils/use-link-token.ts` — Handles the one-time token carried in the URL fragment (`#token=…`) of a mailed link. A fragment is never sent to a server, so it avoids access logs, proxy logs and `Referer` headers. This file closes the remaining exposure, which is the tab's own history and telemetry. It reads the token and then erases it from the URL.
- `src/infrastructure/utils/use-missing-record.ts` — A composable for record (detail) pages. It decides what happens when the API reports that a record is missing or off-limits. A 404 or 403 redirects the visitor to the shell's `Error` page, so the page isn't stuck on its loading placeholders. Any other failure stays an ambient toast.
- `src/infrastructure/utils/use-page-gone.ts` — A small Vue composable that reports whether the component (or effect scope) that started a request has been disposed by the time the response arrives. A late success must not navigate the user, and a late failure has no page left to display on. The module's doc comment points to `docs/understand/request-flow-strategies.md#forms-and-late-answers`.
- `src/infrastructure/utils/use-reset-on-viewer-change.ts` — A Vue composable that stops a Pinia store holding one person's data (for example a cart or wishlist) from outliving that person's session. Pinia stores last as long as the page does. Without a reset, the next visitor to sign in would see the previous visitor's data until a refetch landed. The hook calls the store's own reset function when the viewer changes or leaves.
- `src/infrastructure/utils/use-stale-record.ts` — A Vue composable that handles what an edit form should do when the record changed underneath it. This happens when a save is answered with HTTP 412 (precondition failed), or when a re-read moves a field under unsaved edits (`holdWhileSubmitting`'s conflict). It shows an in-place warning (not an error), offers "reload latest", and never resends the stale edit on its own. A 412 with no field in conflict only asks the user to try again. It pairs with `useBlockingError` (which displays the message) and the transport's `etag.ts` (which sends the `If-Match` header).

---
[[boilerplate-vue-frontend_INDEX|← boilerplate-vue-frontend index]]
