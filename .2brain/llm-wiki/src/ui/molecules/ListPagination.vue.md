---
source: src/ui/molecules/ListPagination.vue
source_sha256: 0ea05963fa08ddb2ca392b44f429fb5ea6da97651c9c879b00cb927057e9d3c6
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T08:32:58.603322+00:00
model: claude-code:claude-sonnet-5-5
---

# src/ui/molecules/ListPagination.vue

## Purpose
A thin wrapper around Vuetify's `v-pagination` for paged lists. It renders nothing when there is only one page, gives the pager an accessible name, and keeps keyboard and screen-reader focus from being lost when the pager disappears.

## Key elements
- **Props** (destructured with defaults from `defineProps`):
  - `length` (default `0`): total number of pages.
  - `ariaLabel`: label naming what is being paged, e.g. "Ledger pages". It is passed to `v-pagination`.
  - `focusFallback` (default `'main'`): CSS selector of the element that receives focus if the pager unmounts while focus is inside it.
  - `testId` (default `'pagination'`): value of the `data-test` attribute.
- **`modelValue`**: `defineModel<number>` with default `1`. It is the one-based current page, bound to `v-pagination` with `v-model`.
- **`mobile`** (from Vuetify's `useDisplay`): when true, `total-visible` is `MOBILE_PAGES` (3). Otherwise it is 7.
- **`root`**: template ref to the wrapper `<div>`, used to check whether focus is inside the pager.
- **Focus watcher**: watches `length > 1`. When the pager goes from rendered to not rendered and `document.activeElement` is inside `root`, it focuses `document.querySelector(focusFallback)` on `nextTick`.

## Relationships
No graph neighbors. The file depends only on `vue` (`ref`, `watch`, `nextTick`) and on `vuetify` (`useDisplay` and the globally registered `v-pagination`).

## Notes
- The wrapper `<div v-if="length > 1">` carries the `contents` class, so it adds no layout box of its own.
- `v-pagination` is rendered with `density="comfortable"` and `class="mt-4"`.
- The comments say that two pagers on one page should each get a distinct `ariaLabel` and `testId`. Without an `ariaLabel`, Vuetify labels every pager "Pagination Navigation".
- The focus fallback defaults to the generic `<main>` landmark. The component deliberately does not know any app-specific layout markup, so callers override `focusFallback` for a more specific target.
- The focus move only happens on the transition from more than one page to one page or fewer, and only if focus was inside the pager. If the selector matches nothing, nothing is focused.
