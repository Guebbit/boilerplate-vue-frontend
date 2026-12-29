---
tags:
  - 2brain
  - 2brain/module
  - project/boilerplate-vue-frontend
type: module
module: src/ui/composables/
files: 17
updated: 2026-12-29T06:25:42.362708+00:00
---

# src/ui/composables/

## Purpose

`src/ui/composables/` holds the app's shared Vue composables: small, reusable pieces of UI behaviour that pages, forms and dialogs would otherwise each hand-copy. They cover list pages (search, URL state, sorting, filters, row actions), forms and dialogs (leave guard, form notice, fullscreen, focus return), and browser and device concerns (media queries, touch sizing, theme colour, clipboard, upload progress).

## Key parts

- **List pages**
  - `use-list-search.ts` provides the apply-filters-from-page-1 and clear-filters handlers.
  - `use-list-url-state.ts` mirrors filters, page and page size into the URL query. It copies the URL into the store once on load, then writes back with `router.replace`.
  - `use-server-sort.ts` binds `filters.sort` (a CSV string) to a table's `sort-by` and to a select. Any sort edit re-runs the search from page 1.
  - `use-any-filter-choice.ts` converts between a `v-select`'s `null` "any" item and the store's `undefined`.
  - `use-deleted-filter-options.ts` supplies the `exclude` / `include` / `only` deleted-filter choices and a helper that keeps the default out of the URL.
  - `use-row-actions.ts` is one pipeline for row writes (delete, restore, revoke, status moves). It clears the alert, runs the write, toasts success, optionally reloads, and routes failures into the same alert. A confirmed variant asks first.
- **Forms**
  - `use-hold-while-submitting.ts` fills an edit form from its record without overwriting unsaved typing. It reports a conflict if the record changes underneath.
  - `use-leave-guard.ts` warns before in-app navigation (shared confirm dialog) or tab close and reload (native prompt) discards a dirty form.
  - `use-form-notice.ts` manages the "fix the highlighted errors" notice. Only events dismiss it, never a timer (WCAG 2.2.1).
  - `use-axios-upload-progress.ts` is the single Axios wiring for `@guebbit/vue-toolkit`'s upload-progress tracker.
  - `use-translation-tab-order.ts` derives the ordered language tabs for per-locale translation screens.
- **Dialogs**
  - `use-fullscreen-dialog.ts` provides the shared flag for fullscreen dialogs on phones.
  - `use-return-focus.ts` returns keyboard focus to the opener for dialogs that have no `activator`.
- **Browser and device**
  - `use-media-query.ts` is a reactive `matchMedia` ref, used for input modality such as hover and pointer.
  - `use-touch-friendly-size.ts` switches row-action buttons from the 28px desktop size to touch-sized targets.
  - `use-theme-color-meta.ts` keeps the address-bar `theme-color` in sync with the active Vuetify theme.
  - `use-copy-to-clipboard.ts` copies text and always shows a success or failure toast.

## How it connects

The listed dependencies are `src/infrastructure/http/`, `src/infrastructure/utils/`, `scripts/lighthouse/` and `scripts/mutation/`. The evidence doesn't say which files use which, so only the following is firmly supported:

- `use-axios-upload-progress.ts` wires Axios (the HTTP layer) to the upload-progress tracker from `@guebbit/vue-toolkit`.
- `use-row-actions.ts` and `use-list-url-state.ts` work with the stores, which own list state. `use-list-url-state.ts` also uses the router.
- The `scripts/` links are tooling edges (Lighthouse audits, mutation testing). They aren't runtime dependencies, so they're not described further here.

## Where to start

- `use-list-search.ts` is the smallest example of the module's pattern. It is a thin handler layer over store filters.
- Then read `use-list-url-state.ts` and `use-row-actions.ts`. Together they show how list pages work: the store owns the state, the URL mirrors it, and row writes share one pipeline.

## Connected modules
```mermaid
flowchart LR
    m_src_ui_composables["src/ui/composables/"]
    m_scripts_lighthouse["scripts/lighthouse/<br/>13 files"]
    m_scripts_mutation["scripts/mutation/<br/>10 files"]
    m_src_infrastructure_http["src/infrastructure/http/<br/>20 files"]
    m_src_infrastructure_utils["src/infrastructure/utils/<br/>23 files"]
    m_src_ui_composables --- m_scripts_lighthouse
    m_src_ui_composables --- m_scripts_mutation
    m_src_ui_composables --- m_src_infrastructure_http
    m_src_ui_composables --- m_src_infrastructure_utils
    style m_src_ui_composables stroke-width:3px
```

[[boilerplate-vue-frontend_scripts_lighthouse|scripts/lighthouse/]] · [[boilerplate-vue-frontend_scripts_mutation|scripts/mutation/]] · [[boilerplate-vue-frontend_src_infrastructure_http|src/infrastructure/http/]] · [[boilerplate-vue-frontend_src_infrastructure_utils|src/infrastructure/utils/]]

## Files
- `src/ui/composables/use-any-filter-choice.ts` — Provides the mapping between a `v-select` and the store's filters object for "All / Any" admin filters. The "any" item uses `value: null` on screen, while the store's filters carry `undefined`. This file holds that conversion in one place, so the roughly eleven filters that need it don't each hand-copy it.
- `src/ui/composables/use-axios-upload-progress.ts` — Provides this app's single Axios wiring for `@guebbit/vue-toolkit`'s upload-progress tracker. Every form that submits a picked file shares it. It exposes a reactive progress fraction and a `trackUpload` helper that only enables tracking when a file is attached.
- `src/ui/composables/use-copy-to-clipboard.ts` — A Vue composable that copies a text to the clipboard and always tells the user the outcome with a toast: a success message or a danger-styled failure message. A user who believes they copied something (a one-time secret, a bank reference, a long request id) and didn't has no way back, so failure is shown as visibly as success.
- `src/ui/composables/use-deleted-filter-options.ts` — Provides the shared "Deleted" filter choices for admin lists whose records can be soft-deleted (products, users, orders). The values mirror the API's own `deleted` search filter: `exclude` (default, live records only), `include` (live and soft-deleted), and `only` (soft-deleted only). It also supplies a helper that keeps the default `exclude` out of the URL.
- `src/ui/composables/use-form-notice.ts` — Owns the lifecycle of the shared "Please fix the highlighted form errors" notice that forms show when a send is refused. The notice is dismissed only by events (form re-sent, page left, surrounding dialog closed), never by a timer, so slow readers aren't deprived of it (WCAG 2.2.1). The fields keep their own errors regardless.
- `src/ui/composables/use-fullscreen-dialog.ts` — Provides a single shared flag that tells a dialog whether to go fullscreen. On a phone, a fixed `max-width` dialog would cramp its fields or letterbox a confirmation. A dialog binds `:fullscreen="fullscreen"` and never reads the breakpoint itself.
- `src/ui/composables/use-hold-while-submitting.ts` — Provides `holdWhileSubmitting`, a composable that fills an edit form from its record without overwriting words the person has typed but not saved. The form is held (not re-hydrated) while a save is running and while it differs from its starting baseline. If the record changes under unsaved edits, that is reported as a conflict for the page to show. A save the server accepted becomes the new baseline. A save that got no answer may still have been stored, so what it sent is not treated as a colleague's change.
- `src/ui/composables/use-leave-guard.ts` — A Vue composable that warns before a user discards a half-typed form that creates or edits a lasting record. In-app navigation triggers the shared confirm dialog, and closing or reloading the tab triggers the browser's native prompt. It stays silent when nothing would be lost: the form is clean, it was just saved, or the user is no longer signed in (a forced sign-out isn't a chosen leave).
- `src/ui/composables/use-list-search.ts` — Provides the two handlers every filtered list page needs: apply the current filters starting from page 1, and clear all filters. It replaces four-line blocks that five list pages each carried separately.
- `src/ui/composables/use-list-url-state.ts` — A Vue composable that mirrors a list page's filters, page and page size into the URL query string. A filtered view can then be bookmarked, reloaded or shared. The store still owns the state. The composable copies the URL into it once on load, then writes it back after each search or page change. It uses `router.replace`, so page changes don't add back-button stops.
- `src/ui/composables/use-media-query.ts` — Provides `useMediaQuery`, a Vue composable that returns a reactive ref tracking whether a CSS media query (e.g. `(hover: hover)`) currently matches. Vuetify only reads `matchMedia` for its theme and width breakpoints (`useDisplay()`), and `@vueuse/core` is not a dependency. This file is therefore the one place a component asks the browser about input modality (hover, pointer), which is not the same as width. The file's header points to `docs/understand/design-system.md` for background.
- `src/ui/composables/use-return-focus.ts` — A Vue composable that returns keyboard focus to the element that opened a dialog once the dialog closes. It exists for dialogs with no `activator`: Vuetify has no element to hand focus back to, so closing with Escape would drop focus to the page body and send keyboard users back to the top of the page.
- `src/ui/composables/use-row-actions.ts` — Provides one pipeline for the writes a list row offers (delete, restore, revoke, a status move). It clears the list's blocking alert, runs the write, toasts the success, optionally reloads, and routes any failure into that same alert. A confirmed variant asks the viewer first and runs nothing on a "no".
- `src/ui/composables/use-server-sort.ts` — A Vue composable that binds a list page's `filters.sort` (a wire CSV string, so it can live in the URL) to the two UI controls that edit it: a table's `v-model:sort-by` and a plain select. Any edit re-runs the search from page 1, because the server sorts the whole result and a page number from the old order is meaningless.
- `src/ui/composables/use-theme-color-meta.ts` — Keeps the browser's address-bar colour in sync with the app's active Vuetify theme. `index.html` ships a pair of `theme-color` meta tags keyed to `prefers-color-scheme`. That works before the app boots and for the `system` theme. It fails when a visitor forces dark on a light OS, or the reverse, because the browser chrome keeps the OS colour. This composable closes that gap.
- `src/ui/composables/use-touch-friendly-size.ts` — Centralizes touch-target sizing for Vuetify components. Row-action buttons default to `small` (28px) for desktop density, which is too small for a finger (44px). These composables switch to larger sizes where a tap replaces a mouse click.
- `src/ui/composables/use-translation-tab-order.ts` — A Vue composable that derives the ordered list of open language tabs for per-locale translation screens. Several translation screens each read a different record (for example `form.translations` or `drafts`) but need the same ordering, so the logic lives here.

---
[[boilerplate-vue-frontend_INDEX|← boilerplate-vue-frontend index]]
