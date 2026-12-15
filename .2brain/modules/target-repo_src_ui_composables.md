---
tags:
  - 2brain
  - 2brain/module
  - project/target-repo
type: module
module: src/ui/composables/
files: 16
updated: 2026-12-15T05:47:20.758866+00:00
---

# src/ui/composables/

## Purpose

`src/ui/composables/` holds the Vue composables shared by the app's pages, forms and dialogs. Each one captures a single piece of UI behaviour: list filtering and URL state, row-write handling, form safety, dialog behaviour, responsive and touch sizing, and browser integration. Pages and components call them instead of repeating the logic.

## Key parts

- **List pages**
  - `use-list-search.ts`: the apply-filters (restart from page 1) and clear-filters handlers.
  - `use-list-url-state.ts`: copies the URL query into the store on load and writes filters, page and page size back after searches and page changes. The store still owns the state.
  - `use-server-sort.ts`: binds `filters.sort` (a CSV string) to a table's `v-model:sort-by` and to a plain select. Any edit restarts from page 1.
  - `use-any-filter-choice.ts`: maps an "All / Any" select (`null`) to the store's `undefined` for an unset filter.
  - `use-deleted-filter-options.ts`: shared `exclude` / `include` / `only` choices that mirror the API's `deleted` filter.
  - `use-row-actions.ts`: one pipeline for row writes (delete, restore, revoke, status moves). It clears the list alert, runs the write, toasts the success, optionally reloads, and routes failures into the alert. A confirmed variant asks first.
- **Form safety and editing**
  - `use-leave-guard.ts`: asks through the confirm dialog on in-app navigation and gives the browser's native prompt on tab close or reload. It stays silent when the form is clean, was just saved, or the session ended.
  - `use-hold-while-submitting.ts`: freezes the hydration source during an optimistic save, so a rollback can't overwrite what the user typed.
  - `use-axios-upload-progress.ts`: the app's Axios wiring for the toolkit's upload tracker. It exposes a 0–1 `progress` ref and `trackUpload`.
  - `use-translation-tab-order.ts`: derives the open per-locale translation tabs, fallback locale first.
- **Dialogs and feedback**
  - `use-fullscreen-dialog.ts`: tells a dialog whether to go fullscreen on phones.
  - `use-return-focus.ts`: returns focus to the opener for dialogs with no `activator`.
  - `use-copy-to-clipboard.ts`: copies text and toasts success or failure.
- **Device and browser**
  - `use-media-query.ts`: a reactive `matchMedia` boolean, used for input modality (hover, pointer) rather than width.
  - `use-touch-friendly-size.ts`: switches Vuetify components to 44px-class targets where a tap replaces a click.
  - `use-theme-color-meta.ts`: syncs the browser address-bar colour with the active Vuetify theme.

## How it connects

The composables work with the stores, Vuetify and the shared confirm dialog and toast components. Of the listed dependencies, the evidence only supports a link to the HTTP layer: `use-axios-upload-progress.ts` is the Axios wiring for upload tracking, which fits `src/infrastructure/http/`. The data doesn't show how `src/infrastructure/utils/` or `scripts/lighthouse/` are used here, so this page doesn't claim any specific relationship with them.

## Where to start

- `use-row-actions.ts`: it shows the pattern most list pages follow for write, toast and error handling.
- `use-list-url-state.ts`, together with `use-list-search.ts`: they show how list filters, paging and the URL fit together.

## Connected modules
```mermaid
flowchart LR
    m_src_ui_composables["src/ui/composables/"]
    m_scripts_lighthouse["scripts/lighthouse/<br/>13 files"]
    m_src_infrastructure_http["src/infrastructure/http/<br/>19 files"]
    m_src_infrastructure_utils["src/infrastructure/utils/<br/>20 files"]
    m_src_ui_composables --- m_scripts_lighthouse
    m_src_ui_composables --- m_src_infrastructure_http
    m_src_ui_composables --- m_src_infrastructure_utils
    style m_src_ui_composables stroke-width:3px
```

[[target-repo_scripts_lighthouse|scripts/lighthouse/]] · [[target-repo_src_infrastructure_http|src/infrastructure/http/]] · [[target-repo_src_infrastructure_utils|src/infrastructure/utils/]]

## Files
- `src/ui/composables/use-any-filter-choice.ts` — Provides a single composable that maps an "All / Any" `v-select` choice onto a store filter field. The select's "any" item uses `value: null`, while the store's filters object carries `undefined` for an unset filter. This file owns that conversion in one place.
- `src/ui/composables/use-axios-upload-progress.ts` — This is the app's single Axios wiring for the upload-progress tracker in `@guebbit/vue-toolkit`. Every form that submits a picked file shares it. It exposes a 0–1 `progress` ref and a `trackUpload` helper, so call sites don't hand-write `enabled: !!file` against the toolkit's `track`.
- `src/ui/composables/use-copy-to-clipboard.ts` — A Vue composable that copies a text to the clipboard and shows a toast saying whether it worked. Failure is announced as loudly as success, because a visitor who believes they copied (for example a one-time secret, a bank reference or a request id) but did not has no way back.
- `src/ui/composables/use-deleted-filter-options.ts` — Provides the shared "Deleted" filter choices for admin lists whose records can be soft-deleted (products, users, orders). The values mirror the API's own `deleted` search filter: `exclude` (default, live records only), `include` (live and soft-deleted), and `only` (soft-deleted only). The two composables are meant to be used together at the call site.
- `src/ui/composables/use-fullscreen-dialog.ts` — A single composable that tells a dialog whether it should fill the screen. On phones, dialogs go fullscreen instead of floating at a fixed `max-width`, which would cramp fields or letterbox a confirmation on a narrow screen. Dialogs bind the returned flag and never read the breakpoint themselves.
- `src/ui/composables/use-hold-while-submitting.ts` — A Vue composable that keeps an edit form's hydration source frozen while a save is in flight. The store's update is optimistic: it patches the record, then restores the old one if the save fails. If that were fed directly to `activateAutoHydrate`, the rollback would overwrite what the user typed. This helper ensures a change the server did not confirm never reaches the form.
- `src/ui/composables/use-leave-guard.ts` — A Vue composable that warns before a user discards a half-typed form that creates or edits a lasting record. In-app navigation asks through the shared confirm dialog, and a tab close or reload gets the browser's native prompt. It stays silent when nothing would be lost: the form is clean, it was just saved, or the session has ended (a forced sign-out is not the user's choice to leave).
- `src/ui/composables/use-list-search.ts` — Provides the two handlers every filtered list page needs: apply the current filters (restarting from page 1) and clear all filters. It exists so the five list pages that each carried the same few lines share one implementation.
- `src/ui/composables/use-list-url-state.ts` — A Vue composable that keeps a list page's filters, page number and (optionally) page size in the URL query string, so a filtered view can be bookmarked, reloaded or shared. The store still owns the state; this file copies the URL into the store once on load and writes the store back to the URL after searches and page changes.
- `src/ui/composables/use-media-query.ts` — Provides `useMediaQuery`, a Vue composable that returns a reactive boolean tracking whether a CSS media query (e.g. `(hover: hover)`) currently matches. It exists because Vuetify only uses `matchMedia` for its theme and width breakpoints (`useDisplay()`), and `@vueuse/core` is not a dependency. This is therefore the single place components query the browser about input modality (hover, pointer), which is distinct from width (see `docs/understand/design-system.md`).
- `src/ui/composables/use-return-focus.ts` — A Vue composable that restores keyboard focus to the element that opened a dialog once the dialog closes. It exists for dialogs with no `activator`, where Vuetify has nothing to hand focus back to. Without it, closing such a dialog with Escape drops focus to the page body and the keyboard user restarts from the top of the page.
- `src/ui/composables/use-row-actions.ts` — Provides a single pipeline for the writes a list row offers (delete, restore, revoke, a status move). It clears the list's blocking alert, runs the write, toasts the success, optionally reloads, and routes any failure into that same alert. A confirmed variant asks the user first and does nothing on a "no".
- `src/ui/composables/use-server-sort.ts` — A Vue composable that binds a list page's `filters.sort` (a wire CSV string, so it can live in the URL) to the two UI controls that edit it: a table's `v-model:sort-by` and a plain select. Any edit restarts the search from page 1, because the server sorts the whole result set and a later page of the old order is meaningless.
- `src/ui/composables/use-theme-color-meta.ts` — Keeps the browser's address-bar colour in sync with the app's active Vuetify theme. `index.html` ships `theme-color` meta tags keyed to `prefers-color-scheme`, which are correct before the app boots and for the `system` theme. If a visitor forces dark on a light OS (or the reverse), the browser chrome would keep the OS colour. This composable closes that gap.
- `src/ui/composables/use-touch-friendly-size.ts` — Centralizes touch-target sizing for Vuetify components. Row-action buttons default to `small` (28px) for desktop density, which is too small for a finger. These composables switch to 44px-class sizes where a tap replaces a mouse click.
- `src/ui/composables/use-translation-tab-order.ts` — Provides a shared Vue composable that derives which per-locale translation tabs are open, with the fallback locale placed first. Translation screens that read different per-locale records (for example `form.translations` or `drafts`) need the same ordering, so the logic lives here.

---
[[target-repo_INDEX|← target-repo index]]
