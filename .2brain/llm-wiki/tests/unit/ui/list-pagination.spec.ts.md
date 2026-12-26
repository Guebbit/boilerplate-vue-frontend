---
source: tests/unit/ui/list-pagination.spec.ts
source_sha256: 46b117fb5fb245fcaa2e1bdcb1962fdf769ca6864fa95249c35986a787a15781
context_sha256: b5a646282845c91c8a6fd5aca21e1755b508a8135fd65614a472e8f61ffceac7
generated_at: 2026-12-25T00:02:34.288217+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/ui/list-pagination.spec.ts

## Purpose
Unit spec for the `ListPagination.vue` molecule (`src/ui/molecules/ListPagination.vue`), a thin wrapper over Vuetify's `v-pagination`. The component's main logic is `v-if="length > 1"`, so the spec focuses on the render boundaries (0, 1 and 2 pages). It also covers the v-model, the visible-button cap, the aria label, the focus fallback and the test hook.

## Key elements
- `mountPager(props)`: mounts `ListPagination` with the Vuetify plugin and the given props.
- `isRendered(wrapper)`: returns whether `.v-pagination` exists. If it doesn't, the `v-if` refused to render.
- `mountAttached(props)`: like `mountPager`, but uses `attachTo: document.body`. The focus tests need this so `document.activeElement` can point inside the component.
- **Render boundary** tests:
  - `length` 0, 1, or omitted renders nothing. The prop default is 0.
  - `length` 2 renders.
- **Model** tests:
  - The active item defaults to page 1.
  - `modelValue` is reflected in the active item.
  - Clicking the second page button emits `update:modelValue` with `2`.
  - With `length: 500`, at most 9 `.v-pagination__item` elements are rendered. The component sets `total-visible="7"`.
- **Name** test: the `ariaLabel` prop is forwarded to the `nav` element's `aria-label`.
- **Focus fallback** tests:
  - Focus a page button, then shrink `length` from 2 to 1 so the pager disappears. Focus then moves to a fallback element.
  - By default the fallback is the plain `<main>` landmark.
  - A `focusFallback` selector prop overrides it.
  - Both tests use `vi.waitFor` to wait for focus to move.
- **Test hook** test: `data-test="pagination"` by default, or the `testId` prop value when one is passed.

## Relationships
- Imports `nextRenderTick` from `tests/support/unit/mounted-vm.ts` and awaits it after mounting, before asserting on Vuetify's rendered markup.

## Notes
- The click test assumes Vuetify's markup, where `.v-pagination__item button` index 0 is the "previous" arrow, so `pageButtons[1]` is page 2. A Vuetify markup change could break this.
- The focus tests set `document.body.innerHTML` directly to create their targets. The `mountAttached` wrappers are never unmounted in the file.
- The component's own guard is `root.value?.contains(document.activeElement)`. This is why the focus tests focus a button inside the pager before changing `length`.
