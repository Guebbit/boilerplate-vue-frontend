---
source: tests/unit/ui/list-pagination.spec.ts
source_sha256: 46b117fb5fb245fcaa2e1bdcb1962fdf769ca6864fa95249c35986a787a15781
context_sha256: b5a646282845c91c8a6fd5aca21e1755b508a8135fd65614a472e8f61ffceac7
generated_at: 2026-12-24T23:33:40.386416+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/ui/list-pagination.spec.ts

## Purpose
Vitest unit spec for the `ListPagination.vue` molecule (`src/ui/molecules/ListPagination.vue`), a thin wrapper over Vuetify's `v-pagination`. The spec exists because of the component's pagination boundaries (0, 1 and 2 pages), not its size. It also covers the model binding, the visible-button cap, the aria label, the focus fallback and the test hook.

## Key elements
- `mountPager(props)`: mounts `ListPagination` with the Vuetify plugin and the given props.
- `isRendered(wrapper)`: returns whether `.v-pagination` exists. Absence means the component's `v-if` hid the pager.
- `mountAttached(props)`: same as `mountPager`, but with `attachTo: document.body`. The focus tests need this because `document.activeElement` only points into attached trees. The component's own `root.value?.contains(document.activeElement)` guard depends on it too.
- **Render boundary** tests:
  - `length` 0, 1 and omitted render nothing.
  - `length` 2 renders.
  - The omitted case relies on the prop default of 0.
- **Model** tests:
  - The default active page is 1.
  - A given `modelValue` is shown as active.
  - Clicking the second page button emits `update:modelValue` with 2. Index 0 of the `.v-pagination__item button` list is Vuetify's "previous" arrow.
  - With `length: 500`, at most 9 `.v-pagination__item` elements render. This reflects `total-visible="7"`.
- **Name** test: the `ariaLabel` prop is forwarded to the `nav` element's `aria-label`.
- **Focus fallback** tests:
  - Focus is placed on a pager button, then `length` is set to 1 so the pager disappears.
  - Focus then moves to `<main>` by default, or to the selector given in `focusFallback`.
  - Both tests use `vi.waitFor` to wait for the move.
- **Test hook** test: `data-test` is `pagination` by default, or the `testId` prop when one is passed.

## Relationships
- Imports `nextRenderTick` from `tests/support/unit/mounted-vm.ts` and awaits it after mounting, before querying Vuetify's rendered DOM. It is used in the model and name tests.
- Also imports the component under test (`src/ui/molecules/ListPagination.vue`) and the Vuetify plugin (`@/ui/vuetify`). These are not graph neighbors.

## Notes
- The focus tests overwrite `document.body.innerHTML` with the target element and never unmount the attached wrappers. Nothing in the spec cleans up between tests.
- The default-fallback test asserts that a ui-kit molecule names no app-specific selector, so it falls back to the plain `<main>` landmark.
- The Vuetify class names used (`.v-pagination__item`, `.v-pagination__item--is-active`) tie the tests to Vuetify's markup.
