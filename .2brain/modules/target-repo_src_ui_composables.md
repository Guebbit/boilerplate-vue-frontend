---
tags:
  - 2brain
  - 2brain/module
  - project/target-repo
type: module
module: src/ui/composables/
files: 16
updated: 2026-12-14T12:55:34.679939+00:00
---

# src/ui/composables/

## Purpose

`src/ui/composables/` holds small, single-purpose Vue composables that the UI shares. They cover list-page behavior (filters, search, sorting, URL state, row actions), form and dialog behavior (leave guards, hydration, focus, fullscreen), and browser or device concerns (media queries, theme colour, touch sizing, clipboard). Each one exists so that call sites don't copy the same logic.

## Key parts

- **List pages**
  - `use-list-search.ts` provides the apply-filters-from-page-1 and clear-filters handlers.
  - `use-server-sort.ts` binds `filters.sort`, a CSV string, to a table's `v-model:sort-by` and to a plain select. Any edit restarts from page 1.
  - `use-list-url-state.ts` copies the URL query into the store once on load. After that it writes filters, page and optional page size back to the URL. The store still owns the state.
  - `use-row-actions.ts` is one pipeline for row writes such as delete, restore, revoke and status moves. It clears the blocking alert, runs the write, toasts success, optionally reloads, and routes failures into that alert. A confirmed variant asks first.
- **Filter options**
  - `use-any-filter-choice.ts` maps a `v-select`'s `null` "any" value to the store's `undefined`.
  - `use-deleted-filter-options.ts` offers the `exclude`/`include`/`only` choices that mirror the API's `deleted` filter. It also has a helper that keeps the default `exclude` out of the URL.
- **Forms and dialogs**
  - `use-leave-guard.ts` warns before a half-typed create or edit form is discarded. In-app navigation uses the shared confirm dialog. A tab close or reload gets the browser's native prompt.
  - `use-hold-while-submitting.ts` stops an optimistic-update rollback from overwriting what the user typed in an edit form's hydration.
  - `use-return-focus.ts` returns focus to the opener of a dialog that has no `activator`.
  - `use-fullscreen-dialog.ts` is a shared flag that sends dialogs fullscreen on phones.
  - `use-translation-tab-order.ts` orders the per-locale tabs with the fallback locale first.
  - `use-axios-upload-progress.ts` wires `@guebbit/vue-toolkit`'s upload-progress tracker to Axios. It only tracks an upload when a file is attached.
- **Browser and device**
  - `use-media-query.ts` returns a reactive ref for a CSS media query, such as hover or pointer capability. Vuetify's `useDisplay()` only covers width breakpoints.
  - `use-touch-friendly-size.ts` switches Vuetify components from the 28px desktop sizes to 44px touch targets where a tap replaces a click.
  - `use-theme-color-meta.ts` keeps the browser address-bar colour in step with the active Vuetify theme, including when the theme is forced against the OS setting.
  - `use-copy-to-clipboard.ts` copies text and always toasts the outcome, with a danger-styled message on failure.

## How it connects

- The dependency graph lists `src/infrastructure/http/` and `src/infrastructure/utils/`. The Axios-based upload-progress wiring is the only composable here that obviously concerns HTTP. The source material doesn't say which composables use which infrastructure module.
- Other composables rely on shared UI services: the shared confirm dialog, toasts, Vuetify theme and display, and the Pinia-style stores that own list filters. Those sit outside the listed dependencies.
- The graph also lists the repository root and `scripts/lighthouse/`. The source material doesn't describe how this module relates to either.
- `use-media-query.ts` points to `docs/understand/design-system.md` for background.

## Where to start

- `use-row-actions.ts` and `use-list-url-state.ts` show the shared list-page pattern, with the store as the source of truth and composables handling the repeated glue.
- `use-leave-guard.ts` is a good second read for the form-side conventions.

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

[[target-repo_ROOT|/ (repository root)]] · [[target-repo_scripts_lighthouse|scripts/lighthouse/]] · [[target-repo_src_infrastructure_http|src/infrastructure/http/]] · [[target-repo_src_infrastructure_utils|src/infrastructure/utils/]]

## Files
- `src/ui/composables/use-any-filter-choice.ts` — Provides the mapping between a `v-select` and the store's filters object for "All / Any" admin filters. The "any" item uses `value: null` on screen, while the store's filters carry `undefined`. This file holds that conversion in one place, so the roughly eleven filters that need it don't each hand-copy it.
- `src/ui/composables/use-axios-upload-progress.ts` — This file is the app's single Axios wiring for the upload-progress tracker from `@guebbit/vue-toolkit`. Every form that submits a picked file shares it. It exposes a reactive progress fraction and a helper that only tracks an upload when a file is attached. Call sites don't need to repeat `enabled: !!file`.
- `src/ui/composables/use-copy-to-clipboard.ts` — A Vue composable that copies a text to the clipboard and always tells the user the outcome with a toast: a success message or a danger-styled failure message. A user who believes they copied something (a one-time secret, a bank reference, a long request id) and didn't has no way back, so failure is shown as visibly as success.
- `src/ui/composables/use-deleted-filter-options.ts` — Provides the shared "Deleted" filter choices for admin lists whose records can be soft-deleted (products, users, orders). The values mirror the API's own `deleted` search filter: `exclude` (default, live records only), `include` (live and soft-deleted), and `only` (soft-deleted only). It also supplies a helper that keeps the default `exclude` out of the URL.
- `src/ui/composables/use-fullscreen-dialog.ts` — Provides a single shared flag that tells a dialog whether to go fullscreen. On a phone, a fixed `max-width` dialog would cramp its fields or letterbox a confirmation. A dialog binds `:fullscreen="fullscreen"` and never reads the breakpoint itself.
- `src/ui/composables/use-hold-while-submitting.ts` — Keeps an edit form's hydration source still while a save is in flight. The store's update is optimistic: it patches the record and restores the old one if the save fails. If that were fed directly to `activateAutoHydrate`, the rollback would overwrite what the user typed. This composable ensures a change the server did not confirm never reaches the form.
- `src/ui/composables/use-leave-guard.ts` — A Vue composable that warns before a user discards a half-typed form that creates or edits a lasting record. In-app navigation prompts through the shared confirm dialog, and a tab close or reload gets the browser's native prompt. It stays silent when nothing would be lost: the form is clean, it was just saved, or the session has ended (a forced sign-out is not the user's choice to leave).
- `src/ui/composables/use-list-search.ts` — Provides the two handlers every filtered list page needs: apply the current filters starting from page 1, and clear all filters. It replaces four-line blocks that five list pages each carried separately.
- `src/ui/composables/use-list-url-state.ts` — A Vue composable that keeps a list page's filters, page number and (optionally) page size in the URL query string, so a filtered view can be bookmarked, reloaded or shared. The store still owns the state. The composable copies the URL into the store once on load, then writes the store back to the URL after searches and page changes.
- `src/ui/composables/use-media-query.ts` — Provides `useMediaQuery`, a Vue composable that returns a reactive ref tracking whether a CSS media query (e.g. `(hover: hover)`) currently matches. Vuetify only reads `matchMedia` for its theme and width breakpoints (`useDisplay()`), and `@vueuse/core` is not a dependency. This file is therefore the one place a component asks the browser about input modality (hover, pointer), which is not the same as width. The file's header points to `docs/understand/design-system.md` for background.
- `src/ui/composables/use-return-focus.ts` — A Vue composable that returns keyboard focus to the element that opened a dialog once the dialog closes. It exists for dialogs with no `activator`: Vuetify has no element to hand focus back to, so closing with Escape would drop focus to the page body and send keyboard users back to the top of the page.
- `src/ui/composables/use-row-actions.ts` — Provides one pipeline for the writes a list row offers (delete, restore, revoke, a status move). It clears the list's blocking alert, runs the write, toasts the success, optionally reloads, and routes any failure into that same alert. A confirmed variant asks the viewer first and runs nothing on a "no".
- `src/ui/composables/use-server-sort.ts` — A Vue composable that binds a list page's `filters.sort` (a wire CSV string, so it can live in the URL) to the two things that edit it: a table's `v-model:sort-by` and a plain select. Any edit restarts the search from page 1, because the server sorts the whole result and a page number from the old order is meaningless.
- `src/ui/composables/use-theme-color-meta.ts` — Keeps the browser's address-bar colour in sync with the app's active Vuetify theme. `index.html` ships a pair of `theme-color` meta tags keyed to `prefers-color-scheme`. That works before the app boots and for the `system` theme. It fails when a visitor forces dark on a light OS, or the reverse, because the browser chrome keeps the OS colour. This composable closes that gap.
- `src/ui/composables/use-touch-friendly-size.ts` — Centralizes touch-target sizing for Vuetify components. Row-action buttons default to `small` (28px) for desktop density, which is too small for a finger (44px). These composables switch to larger sizes where a tap replaces a mouse click.
- `src/ui/composables/use-translation-tab-order.ts` — A Vue composable that derives which per-locale language tabs are open, with the fallback locale first. Several translation screens each pass a different per-locale record but need the same ordering, so the logic lives here.

---
[[target-repo_INDEX|← target-repo index]]
