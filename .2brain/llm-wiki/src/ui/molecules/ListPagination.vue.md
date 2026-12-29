---
source: src/ui/molecules/ListPagination.vue
source_sha256: 6d786568c1c4c7c177053c2a65cb634006338d5635def71d03088403cb0cd641
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-29T05:13:09.155457+00:00
model: claude-code:claude-sonnet-5-5
---

# src/ui/molecules/ListPagination.vue

## Purpose
A thin wrapper around Vuetify's `v-pagination` for paged lists. It renders nothing when there is only one page. It gives the pager an accessible name. It handles two edge cases: the current page vanishing when the list shrinks, and focus being lost when the pager unmounts.

## Key elements
- **Props** (destructured with defaults from `defineProps`):
  - `length` (default `0`): total number of pages.
  - `ariaLabel`: names the pager for assistive tech. It should be set when a page has several pagers, because Vuetify's default label is the same for all of them.
  - `focusFallback` (default `'main'`): CSS selector that receives focus when the pager unmounts while holding focus.
  - `testId` (default `'pagination'`): value for the `data-test` attribute.
- **`modelValue`** (`defineModel<number>`, default `1`): the current page, one-based, bound with `v-model`.
- **`mobile`** (from Vuetify's `useDisplay`): switches `total-visible` to `MOBILE_PAGES` (3) on small screens and 7 otherwise.
- **Clamp watcher** on `length`: if the list shrinks (`next < previous`) and the current page is beyond the new last page, it moves to `max(1, next)`.
- **Focus watcher** on `length > 1`: when the pager goes from rendered to not rendered and focus was inside `root`, it focuses `document.querySelector(focusFallback)` after `nextTick`.
- **Template**: a `div.contents` wrapper (`v-if="length > 1"`, with `ref="root"`) around `<v-pagination>`. The pager uses `density="comfortable"` and the `mt-4` class.

## Relationships
No graph neighbors. It depends only on `vue` (`ref`, `watch`, `nextTick`) and Vuetify (`useDisplay` and the globally resolved `v-pagination` component).

## Notes
- The clamp only runs when the length decreases. A list that is still loading (length growing from 0) keeps a deep-linked page.
- The wrapper `div` carries the `v-if`, so `root` is only set while the pager is shown. Focus is checked against it before the pager unmounts.
- The default `focusFallback` of `main` is deliberate. A ui-kit molecule should not know about an app's own layout markup, so callers with a more specific target should override it.
- `data-test` and `aria-label` go to `v-pagination`, not the wrapper `div`.
