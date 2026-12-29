---
source: src/ui/molecules/ListPagination.vue
source_sha256: 6d786568c1c4c7c177053c2a65cb634006338d5635def71d03088403cb0cd641
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-29T06:14:34.857778+00:00
model: claude-code:claude-sonnet-5-5
---

# src/ui/molecules/ListPagination.vue

## Purpose
A thin wrapper around Vuetify's `v-pagination` for list pages. It renders nothing for a one-page list, gives the pager an accessible name, keeps the current page valid when the list shrinks, and rescues keyboard/screen-reader focus when the pager unmounts.

## Key elements
- **Props** (destructured with defaults from `defineProps`):
  - `length` (default `0`): total number of pages.
  - `ariaLabel`: names the pager (for example "Ledger pages"), so several pagers on one page stay distinguishable.
  - `focusFallback` (default `'main'`): CSS selector that receives focus if the pager unmounts while focus is inside it.
  - `testId` (default `'pagination'`): value for the `data-test` attribute.
- **`modelValue`** (`defineModel<number>`, default `1`): the current page, one-based. It binds to `v-pagination` through `v-model`.
- **`mobile`** (from Vuetify's `useDisplay`): when true, the pager shows `MOBILE_PAGES` (3) page buttons. Otherwise it shows 7.
- **Shrink watcher** (watches `length`): when `length` drops and the current page is past the new last page, it sets the page to `max(1, length)`. A list that is still loading is not clamped, so a deep link survives. The check is `next < previous`, so growth never triggers it.
- **Focus watcher** (watches `length > 1`): when the pager goes from rendered to not rendered and `document.activeElement` is inside `root`, it focuses `document.querySelector(focusFallback)` on `nextTick`.
- **Template**: `<div v-if="length > 1" ref="root" class="contents">` wraps `v-pagination`. The pager uses `density="comfortable"` and `class="mt-4"`.

## Relationships
No graph neighbors. It depends only on `vue` (`ref`, `watch`, `nextTick`) and `vuetify` (`useDisplay`, plus the globally resolved `v-pagination` component).

## Notes
- The whole component is gated by `v-if="length > 1"`, so with 0 or 1 pages nothing is in the DOM, not even the wrapper.
- The default `focusFallback` of `'main'` is deliberate. A ui-kit molecule shouldn't know an app's layout markup, so callers with a more specific target pass their own selector.
- The wrapper `div` uses the `contents` class, so it adds no box of its own to the layout.
- If the fallback selector matches nothing, the optional chaining makes the focus move a silent no-op.
