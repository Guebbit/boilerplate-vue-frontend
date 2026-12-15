---
source: src/ui/molecules/ListPagination.vue
source_sha256: 0ea05963fa08ddb2ca392b44f429fb5ea6da97651c9c879b00cb927057e9d3c6
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T11:30:20.925427+00:00
model: claude-code:claude-sonnet-5-5
---

# src/ui/molecules/ListPagination.vue

## Purpose
A thin wrapper around Vuetify's `v-pagination` for paged lists. It renders nothing when there is only one page, gives the pager an accessible name, adapts the number of visible pages to screen size, and moves focus to a fallback landmark if the pager disappears while focus is inside it.

## Key elements
- **Props** (destructured from `defineProps`):
  - `length` (default `0`): total number of pages.
  - `ariaLabel`: names the pager. Set it when a page has more than one pager, because Vuetify's default label is "Pagination Navigation" for all of them.
  - `focusFallback` (default `'main'`): CSS selector for the element that receives focus when the pager unmounts.
  - `testId` (default `'pagination'`): value for the `data-test` attribute. A page with two pagers should give each its own.
- **`modelValue`** (`defineModel<number>`, default `1`): the current page, one-based. Bound to `v-pagination` with `v-model`.
- **`mobile`** from Vuetify's `useDisplay()`: when true, `total-visible` is `MOBILE_PAGES` (3). Otherwise it is 7. A seven-page pager is 447 px wide, which is too wide for phone screens of 320–390 px.
- **`root`** ref: the wrapper `<div>`, used to check whether focus is inside the pager.
- **Focus watcher**: watches `length > 1`. When it changes from true to false and `document.activeElement` is inside `root`, it waits for `nextTick`. Then it focuses `document.querySelector(focusFallback)`.
- **Template**: `<div v-if="length > 1" class="contents">` wrapping `<v-pagination>` with `density="comfortable"` and `class="mt-4"`.

## Relationships
No graph neighbors. It depends on `vue` (`ref`, `watch`, `nextTick`) and `vuetify` (`useDisplay` and the globally resolved `v-pagination` component). It has no dependencies on other project files.

## Notes
- Focus is only moved when the pager goes from rendered to not rendered. The reason given is that a filter can narrow the list to one page, and the user may have been on that page with focus inside the pager. Focus would otherwise fall to `<body>` and a screen reader would go silent.
- The default `'main'` fallback is deliberate. A ui-kit molecule shouldn't know an app's layout markup, so callers with a more specific target override `focusFallback`.
- If `focusFallback` matches no element, the focus call does nothing.
- The `v-if` is on the wrapper, so the `root` ref exists only while the pager is rendered.
