---
source: tests/unit/ui/list-pagination.spec.ts
source_sha256: c9d6e78649a28b98e53aee1c3908d60ae6ef0f3af58db5fa15a5c57d261524bd
context_sha256: b5a646282845c91c8a6fd5aca21e1755b508a8135fd65614a472e8f61ffceac7
generated_at: 2026-12-14T12:44:49.562899+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/ui/list-pagination.spec.ts

## Purpose
Unit spec for the `ListPagination.vue` molecule (`src/ui/molecules/ListPagination.vue`), a thin wrapper over Vuetify's `v-pagination`. Its only logic is `v-if="length > 1"`, so the tests concentrate on the render boundaries (0, 1, 2 pages) plus the model, accessible name, focus fallback and test hook.

## Key elements
- `mountPager(props)`: mounts the component with the Vuetify plugin and the given props.
- `mountAttached(props)`: same, but with `attachTo: document.body`. The focus tests need this because `document.activeElement` only points inside an attached tree. The component's `root.value?.contains(document.activeElement)` guard depends on it too.
- `isRendered(wrapper)`: returns whether `.v-pagination` exists.
- **Render boundary** tests:
  - Nothing renders for `length` of 0, 1, omitted (the default is 0) or -1.
  - The pager renders for 2 and for 50.
- **Model** tests:
  - The default active page is 1.
  - `modelValue: 3` is reflected as the active page.
  - Clicking the second page button emits `update:modelValue` with 2.
  - With `length: 500`, at most 9 `.v-pagination__item` elements render. This is attributed to `total-visible="7"`.
- **Name** test: the `ariaLabel` prop is forwarded to the `nav` element's `aria-label`.
- **Focus fallback** tests:
  - If the pager had focus and `length` drops from 2 to 1, focus moves to `<main>` by default.
  - A caller-supplied `focusFallback` selector is used instead when one is given.
  - Both use `vi.waitFor` to poll until focus moves.
- **Test hook** test: `data-test` is `pagination` by default, and the `testId` prop overrides it.

## Relationships
- Imports `nextRenderTick` from `tests/support/unit/mounted-vm.ts` and awaits it after mounting, before asserting on rendered Vuetify markup, in the model and name tests.
- Also depends on the `@/ui/vuetify` plugin instance and `@vue/test-utils`'s `mount`.

## Notes
- The focus tests overwrite `document.body.innerHTML` to provide the fallback target. They don't unmount wrappers or restore the body.
- The click test relies on Vuetify's markup, where index 0 of `.v-pagination__item button` is the "previous" arrow. The cap assertion's bound of 9 is also tied to that markup.
- The negative-length case is documented as unreachable through the API. It is there to pin down what the guard does with a nonsense value.
