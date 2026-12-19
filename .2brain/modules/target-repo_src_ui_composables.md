---
tags:
  - 2brain
  - 2brain/module
  - project/target-repo
type: module
module: src/ui/composables/
files: 16
updated: 2026-12-19T04:54:37.056857+00:00
---

# src/ui/composables/

## Purpose

`src/ui/composables/` holds the app's shared Vue composables. Each one captures a UI behaviour that several pages or dialogs would otherwise repeat: list search, filtering, sorting and URL state, edit-form safety, dialog behaviour, responsive and touch sizing, and small browser integrations. Pages and components call these composables and don't reimplement the logic.

## Key parts

- **List pages**
  - `use-list-search.ts`: the "apply filters (restart from page 1)" and "clear filters" handlers shared by the filtered list pages.
  - `use-list-url-state.ts`: copies the URL query into the store once on load, then writes filters, page and page size back to the URL after searches and page changes. The store still owns the state.
  - `use-server-sort.ts`: binds `filters.sort` (a CSV string) to a table's `v-model:sort-by` and to a plain select. Any edit restarts from page 1.
  - `use-any-filter-choice.ts`: maps an "All / Any" select (`null`) onto the store's `undefined` for an unset filter.
  - `use-deleted-filter-options.ts`: the shared `exclude` / `include` / `only` choices for soft-deletable admin lists. They mirror the API's `deleted` filter.
  - `use-row-actions.ts`: one pipeline for row writes (delete, restore, revoke, status move). It clears the list alert, runs the write, toasts success, optionally reloads, and routes failures into the alert. A confirmed variant asks first.
- **Forms**
  - `use-leave-guard.ts`: warns before discarding unsaved input. In-app navigation uses the shared confirm dialog, and tab close or reload gets the browser's native prompt. It stays silent when the form is clean, was just saved, or the session has ended.
  - `use-hold-while-submitting.ts`: freezes the hydration source during an in-flight save, so an optimistic update's rollback can't overwrite what the user typed.
  - `use-axios-upload-progress.ts`: the app's single Axios wiring for the `@guebbit/vue-toolkit` upload tracker. It exposes a 0–1 `progress` ref and a `trackUpload` helper.
  - `use-translation-tab-order.ts`: the ordered list of open language tabs for per-locale translation screens.
- **Dialogs and feedback**
  - `use-fullscreen-dialog.ts`: tells a dialog whether to go fullscreen (on phones).
  - `use-return-focus.ts`: gives focus back to the opener when a dialog without an `activator` closes.
  - `use-copy-to-clipboard.ts`: copies text and toasts the outcome, announcing failure as loudly as success.
- **Device and theme**
  - `use-media-query.ts`: a reactive `matchMedia` boolean. It is the single place components query input modality (hover, pointer).
  - `use-touch-friendly-size.ts`: switches Vuetify controls from desktop-density sizes to 44px-class sizes where a tap replaces a click.
  - `use-theme-color-meta.ts`: keeps the browser address-bar colour in sync with the active Vuetify theme.

## How it connects

The listed dependency edges are `src/infrastructure/http/`, `src/infrastructure/utils/`, `scripts/lighthouse/` and `scripts/mutation/`. The evidence doesn't say which composable uses which, so only the plausible fits are noted here.

- `src/infrastructure/http/` is the likely counterpart of `use-axios-upload-progress.ts`, since that file is the app's Axios wiring for upload progress.
- The scripts directories are tooling (Lighthouse audits, mutation testing). They appear in the dependency graph, but nothing in the file descriptions says how they relate to specific composables.
- Outside the listed dependencies, several composables rely on the Vuetify and `@guebbit/vue-toolkit` libraries, the stores that own list and filter state, and the shared confirm dialog and toast facilities.

## Where to start

- `use-list-search.ts` with `use-list-url-state.ts`: together they show the common list-page pattern, where the store owns the state and the composables only wire it to the UI and URL.
- `use-row-actions.ts`: the clearest example of how a composable ties together alerts, toasts, confirmation and error handling.

## Connected modules
```mermaid
flowchart LR
    m_src_ui_composables["src/ui/composables/"]
    m_scripts_lighthouse["scripts/lighthouse/<br/>13 files"]
    m_scripts_mutation["scripts/mutation/<br/>10 files"]
    m_src_infrastructure_http["src/infrastructure/http/<br/>19 files"]
    m_src_infrastructure_utils["src/infrastructure/utils/<br/>20 files"]
    m_src_ui_composables --- m_scripts_lighthouse
    m_src_ui_composables --- m_scripts_mutation
    m_src_ui_composables --- m_src_infrastructure_http
    m_src_ui_composables --- m_src_infrastructure_utils
    style m_src_ui_composables stroke-width:3px
```

[[target-repo_scripts_lighthouse|scripts/lighthouse/]] · [[target-repo_scripts_mutation|scripts/mutation/]] · [[target-repo_src_infrastructure_http|src/infrastructure/http/]] · [[target-repo_src_infrastructure_utils|src/infrastructure/utils/]]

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
- `src/ui/composables/use-translation-tab-order.ts` — A Vue composable that derives the ordered list of open language tabs for per-locale translation screens. Several screens read different per-locale records but need the same ordering. This file holds that ordering in one place.

---
[[target-repo_INDEX|← target-repo index]]
