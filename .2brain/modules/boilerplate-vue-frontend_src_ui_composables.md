---
tags:
  - 2brain
  - 2brain/module
  - project/boilerplate-vue-frontend
type: module
module: src/ui/composables/
files: 17
updated: 2026-12-29T05:19:35.782579+00:00
---

# src/ui/composables/

## Purpose

`src/ui/composables/` holds the app's shared Vue composables. Each one puts a recurring UI behaviour in a single place: list filtering and URL state, form safety (leave guard, hold-while-submitting, error notice), dialog behaviour, touch and media-query sizing, and small helpers like clipboard copy and theme colour. Components and pages call these instead of repeating the logic.

## Key parts

- **List pages**
  - `use-list-search.ts` provides the shared "apply filters (restart from page 1)" and "clear filters" handlers.
  - `use-list-url-state.ts` copies the URL query into the store once on load, then writes filters, page and page size back to the URL. The store still owns the state.
  - `use-server-sort.ts` binds `filters.sort` (a CSV string) to a table's `sort-by` and to a plain select. Any edit resets to page 1.
  - `use-any-filter-choice.ts` converts a select's "any" item (`null`) into the store's unset filter value (`undefined`).
  - `use-deleted-filter-options.ts` supplies the `exclude` / `include` / `only` choices that mirror the API's `deleted` filter.
  - `use-row-actions.ts` is one pipeline for row writes (delete, restore, revoke, status moves). It clears the list's alert, runs the write, toasts success, optionally reloads, and routes failures into the alert. A confirmed variant asks first.
- **Forms**
  - `use-hold-while-submitting.ts` hydrates an edit form from a record without overwriting unsaved typing. It detects conflicts and saves that got no answer.
  - `use-leave-guard.ts` warns before a dirty form is discarded. It uses the shared confirm dialog for in-app navigation and the browser prompt for tab close or reload.
  - `use-form-notice.ts` owns the "fix the highlighted errors" notice. It is cleared only on resend, page leave or dialog close, never by a timer.
  - `use-axios-upload-progress.ts` wires Axios to `@guebbit/vue-toolkit`'s upload-progress tracker. It gives a progress fraction and a long upload timeout.
  - `use-translation-tab-order.ts` derives the ordered list of open language tabs for per-locale screens.
- **Dialogs**
  - `use-fullscreen-dialog.ts` returns whether a dialog should go fullscreen, which it does on phones.
  - `use-return-focus.ts` restores focus to the opener for dialogs that have no `activator`.
- **Device and environment**
  - `use-media-query.ts` is a reactive `matchMedia` wrapper for input modality such as hover and pointer.
  - `use-touch-friendly-size.ts` switches to 44px-class sizes where a tap replaces a click.
  - `use-theme-color-meta.ts` keeps the browser address-bar colour in step with the active Vuetify theme.
- **Feedback**
  - `use-copy-to-clipboard.ts` copies text and toasts success or failure.

## How it connects

- `src/infrastructure/http/`: `use-axios-upload-progress.ts` is the app's Axios wiring for upload progress, so it is the composable that works with the HTTP layer.
- `src/infrastructure/utils/`: this is a listed dependency, so these composables can draw on its shared helpers. The evidence here doesn't show which ones.
- `scripts/lighthouse/` and `scripts/mutation/`: these appear in the dependency graph, but the evidence doesn't describe a specific relationship. They are most likely tooling that exercises or measures this code.

## Where to start

- `use-list-url-state.ts` together with `use-list-search.ts`: they show how list pages tie the store, URL and search together, which most admin screens rely on.
- `use-hold-while-submitting.ts`: it holds the most involved logic here and explains how edit forms treat unsaved input.

## Connected modules
```mermaid
flowchart LR
    m_src_ui_composables["src/ui/composables/"]
    m_scripts_lighthouse["scripts/lighthouse/<br/>13 files"]
    m_scripts_mutation["scripts/mutation/<br/>10 files"]
    m_src_infrastructure_http["src/infrastructure/http/<br/>20 files"]
    m_src_infrastructure_utils["src/infrastructure/utils/<br/>22 files"]
    m_src_ui_composables --- m_scripts_lighthouse
    m_src_ui_composables --- m_scripts_mutation
    m_src_ui_composables --- m_src_infrastructure_http
    m_src_ui_composables --- m_src_infrastructure_utils
    style m_src_ui_composables stroke-width:3px
```

[[boilerplate-vue-frontend_scripts_lighthouse|scripts/lighthouse/]] · [[boilerplate-vue-frontend_scripts_mutation|scripts/mutation/]] · [[boilerplate-vue-frontend_src_infrastructure_http|src/infrastructure/http/]] · [[boilerplate-vue-frontend_src_infrastructure_utils|src/infrastructure/utils/]]

## Files
- `src/ui/composables/use-any-filter-choice.ts` — Provides a single composable that maps an "All / Any" `v-select` choice onto a store filter field. The select's "any" item uses `value: null`, while the store's filters object carries `undefined` for an unset filter. This file owns that conversion in one place.
- `src/ui/composables/use-axios-upload-progress.ts` — Provides this app's single Axios wiring for `@guebbit/vue-toolkit`'s upload-progress tracker. Any form that submits a picked file can use it to get a progress fraction for a bar and a long upload timeout, without repeating the setup.
- `src/ui/composables/use-copy-to-clipboard.ts` — A Vue composable that copies a text to the clipboard and shows a toast saying whether it worked. Failure is announced as loudly as success, because a visitor who believes they copied (for example a one-time secret, a bank reference or a request id) but did not has no way back.
- `src/ui/composables/use-deleted-filter-options.ts` — Provides the shared "Deleted" filter choices for admin lists whose records can be soft-deleted (products, users, orders). The values mirror the API's own `deleted` search filter: `exclude` (default, live records only), `include` (live and soft-deleted), and `only` (soft-deleted only). The two composables are meant to be used together at the call site.
- `src/ui/composables/use-form-notice.ts` — Owns the notice shown when a form send is refused ("Please fix the highlighted form errors"), and the logic for dismissing it. The notice is removed only when the form is sent again, the page is left, or the surrounding dialog closes. It is never removed by a timer, so slow readers aren't cut off (WCAG 2.2.1). Fields keep their own errors regardless.
- `src/ui/composables/use-fullscreen-dialog.ts` — A single composable that tells a dialog whether it should fill the screen. On phones, dialogs go fullscreen instead of floating at a fixed `max-width`, which would cramp fields or letterbox a confirmation on a narrow screen. Dialogs bind the returned flag and never read the breakpoint themselves.
- `src/ui/composables/use-hold-while-submitting.ts` — Provides `holdWhileSubmitting`, a Vue composable that hydrates an edit form from a record without overwriting words the user has typed but not saved. It holds the form while a save is running and while it differs from its baseline. It also detects when the record changed underneath unsaved edits (a conflict), and it handles saves that got no answer, which may still have been stored by the server.
- `src/ui/composables/use-leave-guard.ts` — A Vue composable that warns before a user discards a dirty form that creates or edits a lasting record. In-app navigation triggers the shared confirm dialog, and a tab close or reload triggers the browser's native prompt. It stays silent when nothing would be lost: the form is clean, it was just saved, or the user is no longer signed in (a forced sign-out is not a chosen leave).
- `src/ui/composables/use-list-search.ts` — Provides the two handlers every filtered list page needs: apply the current filters (restarting from page 1) and clear all filters. It exists so the five list pages that each carried the same few lines share one implementation.
- `src/ui/composables/use-list-url-state.ts` — A Vue composable that keeps a list page's filters, page number and (optionally) page size in the URL query string. This makes a filtered view bookmarkable, reloadable and shareable. The store still owns the state. This file copies the URL into the store once on load, then writes the store back to the URL after searches and page changes.
- `src/ui/composables/use-media-query.ts` — Provides `useMediaQuery`, a Vue composable that returns a reactive boolean tracking whether a CSS media query (e.g. `(hover: hover)`) currently matches. It exists because Vuetify only uses `matchMedia` for its theme and width breakpoints (`useDisplay()`), and `@vueuse/core` is not a dependency. This is therefore the single place components query the browser about input modality (hover, pointer), which is distinct from width (see `docs/understand/design-system.md`).
- `src/ui/composables/use-return-focus.ts` — A Vue composable that restores keyboard focus to the element that opened a dialog once the dialog closes. It exists for dialogs with no `activator`, where Vuetify has nothing to hand focus back to. Without it, closing such a dialog with Escape drops focus to the page body and the keyboard user restarts from the top of the page.
- `src/ui/composables/use-row-actions.ts` — Provides a single pipeline for the writes a list row offers (delete, restore, revoke, a status move). It clears the list's blocking alert, runs the write, toasts the success, optionally reloads, and routes any failure into that same alert. A confirmed variant asks the user first and does nothing on a "no".
- `src/ui/composables/use-server-sort.ts` — A Vue composable that binds a list page's `filters.sort` (a wire CSV string, so it can live in the URL) to the two UI controls that edit it: a table's `v-model:sort-by` and a plain select. Any edit restarts the search from page 1, because the server sorts the whole result set and a later page of the old order is meaningless.
- `src/ui/composables/use-theme-color-meta.ts` — Keeps the browser's address-bar colour in sync with the app's active Vuetify theme. `index.html` ships `theme-color` meta tags keyed to `prefers-color-scheme`, which are correct before the app boots and for the `system` theme. If a visitor forces dark on a light OS (or the reverse), the browser chrome would keep the OS colour. This composable closes that gap.
- `src/ui/composables/use-touch-friendly-size.ts` — Centralizes touch-target sizing for Vuetify components. Row-action buttons default to `small` (28px) for desktop density, which is too small for a finger. These composables switch to 44px-class sizes where a tap replaces a mouse click.
- `src/ui/composables/use-translation-tab-order.ts` — A Vue composable that derives the ordered list of open language tabs for per-locale translation screens. Several screens read different per-locale records but need the same ordering. This file holds that ordering in one place.

---
[[boilerplate-vue-frontend_INDEX|← boilerplate-vue-frontend index]]
