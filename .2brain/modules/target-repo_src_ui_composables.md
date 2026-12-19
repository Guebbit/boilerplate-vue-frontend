---
tags:
  - 2brain
  - 2brain/module
  - project/target-repo
type: module
module: src/ui/composables/
files: 16
updated: 2026-12-19T06:55:08.481340+00:00
---

# src/ui/composables/

## Purpose

`src/ui/composables/` holds small, single-purpose Vue composables that the app's pages, forms and dialogs share. Each one puts a recurring UI behaviour in one place (list filtering and sorting, URL state, row actions, dialog accessibility, touch sizing, theming). That way call sites don't copy the same few lines.

## Key parts

- **List pages**
  - `use-list-search.ts`: the "apply filters from page 1" and "clear filters" handlers.
  - `use-server-sort.ts`: binds `filters.sort` (a CSV string) to a table's `sort-by` and to a plain select. Any edit re-runs the search from page 1.
  - `use-list-url-state.ts`: copies the URL query into the store once on load, then writes filters, page and optional page size back to the URL. The store still owns the state.
  - `use-any-filter-choice.ts`: converts between the `null` "Any" item in a `v-select` and the store's `undefined`.
  - `use-deleted-filter-options.ts`: the shared `exclude` / `include` / `only` choices for soft-deletable lists, plus a helper that keeps the default `exclude` out of the URL.
  - `use-row-actions.ts`: one pipeline for row writes (delete, restore, revoke, status moves). It clears the blocking alert, runs the write, toasts success, optionally reloads, and routes failures into the alert. A confirmed variant asks first.
- **Forms**
  - `use-leave-guard.ts`: warns before a dirty create/edit form is discarded. It uses the shared confirm dialog for in-app navigation and the native prompt for tab close or reload.
  - `use-hold-while-submitting.ts`: keeps the hydration source still during an optimistic save, so a rollback can't overwrite what the user typed.
  - `use-axios-upload-progress.ts`: the app's single Axios wiring for the `@guebbit/vue-toolkit` upload-progress tracker. It tracks only when a file is attached.
  - `use-translation-tab-order.ts`: derives the ordered open-language tabs for per-locale translation screens.
- **Dialogs and accessibility**
  - `use-fullscreen-dialog.ts`: a shared flag for going fullscreen on small screens.
  - `use-return-focus.ts`: returns focus to the opener for dialogs that have no `activator`.
  - `use-copy-to-clipboard.ts`: copies text and always toasts the outcome, success or danger-styled failure.
- **Device and theme**
  - `use-media-query.ts`: a reactive ref for a CSS media query, such as `(hover: hover)`. It is the one place components check input modality.
  - `use-touch-friendly-size.ts`: switches to larger touch-target sizes where a tap replaces a click.
  - `use-theme-color-meta.ts`: syncs the browser address-bar colour with the active Vuetify theme.

## How it connects

The composables build on Vue and Vuetify. `use-axios-upload-progress.ts` wraps the upload-progress tracker from `@guebbit/vue-toolkit` over Axios, so it ties into the HTTP layer in `src/infrastructure/http/`. `src/infrastructure/utils/` is a listed dependency, but the evidence doesn't show which composables use it. The list composables read and write the store's filters object, and `use-leave-guard.ts` uses the shared confirm dialog. The repository root and `scripts/lighthouse/` and `scripts/mutation/` appear as graph neighbours. The evidence doesn't describe any specific relationship with them, so none is claimed here.

## Where to start

- `use-list-url-state.ts`, with `use-list-search.ts`: they show how list pages tie the store, the URL and the search together.
- `use-row-actions.ts`: it shows the shared write, toast and alert flow that list rows follow.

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

[[target-repo_ROOT|/ (repository root)]] · [[target-repo_scripts_lighthouse|scripts/lighthouse/]] · [[target-repo_scripts_mutation|scripts/mutation/]] · [[target-repo_src_infrastructure_http|src/infrastructure/http/]] · [[target-repo_src_infrastructure_utils|src/infrastructure/utils/]]

## Files
- `src/ui/composables/use-any-filter-choice.ts` — Provides the mapping between a `v-select` and the store's filters object for "All / Any" admin filters. The "any" item uses `value: null` on screen, while the store's filters carry `undefined`. This file holds that conversion in one place, so the roughly eleven filters that need it don't each hand-copy it.
- `src/ui/composables/use-axios-upload-progress.ts` — This file is the app's single Axios wiring for the upload-progress tracker from `@guebbit/vue-toolkit`. Every form that submits a picked file shares it. It exposes a reactive progress fraction and a helper that only tracks an upload when a file is attached. Call sites don't need to repeat `enabled: !!file`.
- `src/ui/composables/use-copy-to-clipboard.ts` — A Vue composable that copies a text to the clipboard and always tells the user the outcome with a toast: a success message or a danger-styled failure message. A user who believes they copied something (a one-time secret, a bank reference, a long request id) and didn't has no way back, so failure is shown as visibly as success.
- `src/ui/composables/use-deleted-filter-options.ts` — Provides the shared "Deleted" filter choices for admin lists whose records can be soft-deleted (products, users, orders). The values mirror the API's own `deleted` search filter: `exclude` (default, live records only), `include` (live and soft-deleted), and `only` (soft-deleted only). It also supplies a helper that keeps the default `exclude` out of the URL.
- `src/ui/composables/use-fullscreen-dialog.ts` — Provides a single shared flag that tells a dialog whether to go fullscreen. On a phone, a fixed `max-width` dialog would cramp its fields or letterbox a confirmation. A dialog binds `:fullscreen="fullscreen"` and never reads the breakpoint itself.
- `src/ui/composables/use-hold-while-submitting.ts` — Keeps an edit form's hydration source still while a save is in flight. The store's update is optimistic: it patches the record and restores the old one if the save fails. If that were fed directly to `activateAutoHydrate`, the rollback would overwrite what the user typed. This composable ensures a change the server did not confirm never reaches the form.
- `src/ui/composables/use-leave-guard.ts` — A Vue composable that warns before a user discards a half-typed form that creates or edits a lasting record. In-app navigation prompts through the shared confirm dialog, and a tab close or reload gets the browser's native prompt. It stays silent when nothing would be lost: the form is clean, it was just saved, or the session is over (a forced sign-out is not the user's choice to leave).
- `src/ui/composables/use-list-search.ts` — Provides the two handlers every filtered list page needs: apply the current filters starting from page 1, and clear all filters. It replaces four-line blocks that five list pages each carried separately.
- `src/ui/composables/use-list-url-state.ts` — A Vue composable that keeps a list page's filters, page number and (optionally) page size in the URL query string, so a filtered view can be bookmarked, reloaded or shared. The store still owns the state. The composable copies the URL into the store once on load, then writes the store back to the URL after searches and page changes.
- `src/ui/composables/use-media-query.ts` — Provides `useMediaQuery`, a Vue composable that returns a reactive ref tracking whether a CSS media query (e.g. `(hover: hover)`) currently matches. Vuetify only reads `matchMedia` for its theme and width breakpoints (`useDisplay()`), and `@vueuse/core` is not a dependency. This file is therefore the one place a component asks the browser about input modality (hover, pointer), which is not the same as width. The file's header points to `docs/understand/design-system.md` for background.
- `src/ui/composables/use-return-focus.ts` — A Vue composable that returns keyboard focus to the element that opened a dialog once the dialog closes. It exists for dialogs with no `activator`: Vuetify has no element to hand focus back to, so closing with Escape would drop focus to the page body and send keyboard users back to the top of the page.
- `src/ui/composables/use-row-actions.ts` — Provides one pipeline for the writes a list row offers (delete, restore, revoke, a status move). It clears the list's blocking alert, runs the write, toasts the success, optionally reloads, and routes any failure into that same alert. A confirmed variant asks the viewer first and runs nothing on a "no".
- `src/ui/composables/use-server-sort.ts` — A Vue composable that binds a list page's `filters.sort` (a wire CSV string, so it can live in the URL) to the two UI controls that edit it: a table's `v-model:sort-by` and a plain select. Any edit re-runs the search from page 1, because the server sorts the whole result and a page number from the old order is meaningless.
- `src/ui/composables/use-theme-color-meta.ts` — Keeps the browser's address-bar colour in sync with the app's active Vuetify theme. `index.html` ships a pair of `theme-color` meta tags keyed to `prefers-color-scheme`. That works before the app boots and for the `system` theme. It fails when a visitor forces dark on a light OS, or the reverse, because the browser chrome keeps the OS colour. This composable closes that gap.
- `src/ui/composables/use-touch-friendly-size.ts` — Centralizes touch-target sizing for the UI. Row-action buttons default to Vuetify's `small` size (28px) for desktop density, which is below the 44px a finger needs. These composables switch to larger sizes wherever a tap replaces a mouse click.
- `src/ui/composables/use-translation-tab-order.ts` — A Vue composable that derives the ordered list of open language tabs for per-locale translation screens. Several translation screens each read a different record (for example `form.translations` or `drafts`) but need the same ordering, so the logic lives here.

---
[[target-repo_INDEX|← target-repo index]]
