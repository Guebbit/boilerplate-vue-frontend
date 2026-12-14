---
source: tests/unit/ui/list-pagination.spec.ts
source_sha256: c9d6e78649a28b98e53aee1c3908d60ae6ef0f3af58db5fa15a5c57d261524bd
context_sha256: b5a646282845c91c8a6fd5aca21e1755b508a8135fd65614a472e8f61ffceac7
generated_at: 2026-12-14T09:28:36.113938+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/ui/list-pagination.spec.ts

## Purpose
Vitest spec for `ListPagination.vue` (`src/ui/molecules/ListPagination.vue`), a thin wrapper over Vuetify's `v-pagination`. Its only own logic is `v-if="length > 1"`, so the spec focuses on the boundaries of that comparison (0, 1, 2 pages), plus the model, the aria label, the focus fallback, and the test hook.

## Key elements
- `mountPager(props)`: mounts the component with the Vuetify plugin (`@/ui/vuetify`).
- `isRendered(wrapper)`: returns whether `.v-pagination` exists. Absence means the `v-if` refused to render.
- `mountAttached(props)`: like `mountPager`, but uses `attachTo: document.body`. The focus tests need this because `document.activeElement` only points inside an attached tree.
- **Render boundary** tests:
  - Nothing renders for `length` 0, 1, omitted (default 0), or -1.
  - The pager renders for `length` 2 and 50.
- **Model** tests:
  - The active item defaults to page 1.
  - `modelValue: 3` makes page 3 active.
  - Clicking the second page button emits `update:modelValue` with 2.
  - `length: 500` renders at most 9 `.v-pagination__item` elements (the `total-visible="7"` cap).
- **Name** test: the `ariaLabel` prop is forwarded to the `nav` element's `aria-label`.
- **Focus fallback** tests:
  - Focus is on a page button and `length` drops from 2 to 1, so the pager disappears.
  - Focus then moves to `<main>` by default.
  - Focus moves to the selector in the `focusFallback` prop when one is given.
  - Both use `vi.waitFor` to poll for the move.
- **Test hook** test: `data-test="pagination"` by default, or the value of `testId` when passed.

## Relationships
- Imports `nextRenderTick` from `tests/support/unit/mounted-vm.ts`. It is awaited after mounting or after props change in the model and name tests, so the render settles before assertions.

## Notes
- The focus tests overwrite `document.body.innerHTML` with a focus target (`<main tabindex="-1">` or a `div[data-test=target]`). The body is not reset between tests.
- The focus tests rely on the component's own guard, `root.value?.contains(document.activeElement)`, which is described in a comment.
- The default fallback is the plain `<main>` landmark. The comment says a ui-kit molecule should not name an app-specific selector.
- The "emits the page the user clicked" test assumes Vuetify's markup, where index 0 of `.v-pagination__item button` is the "previous" arrow. The test clicks index 1 and expects page 2.
- The negative-length case is described as unreachable through the API. It documents what the guard does with a nonsense result.
