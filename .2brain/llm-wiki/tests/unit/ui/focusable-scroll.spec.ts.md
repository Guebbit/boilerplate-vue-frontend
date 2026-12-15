---
source: tests/unit/ui/focusable-scroll.spec.ts
source_sha256: 25893706b3f46f7ac6add13c29b5dafcc8fea693335eab0888a26342be1fd0f0
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T12:43:25.766112+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/ui/focusable-scroll.spec.ts

## Purpose
Unit tests for the `v-focusable-scroll` directive applied to a real Vuetify `v-table`. They pin the behavior needed to satisfy the axe rule `scrollable-region-focusable`: the inner scroller, not the outer `.v-table`, must be keyboard-focusable and must carry a region name when one is given.

## Key elements
- `mountTable(name?)`: test helper. It mounts a small component that renders `<v-table v-focusable-scroll="label">` with one row. The component registers `VTable` and the `vFocusableScroll` directive, and the Vuetify plugin is installed globally. `name` is passed as the `label` prop, which is the directive value.
- Test "makes the scroller focusable and names it as a region": with a name, `.v-table__wrapper` has `tabindex="0"`, `role="region"` and `aria-label` equal to the name.
- Test "leaves the outer table alone": the outer `.v-table` has no `tabindex`.
- Test "still makes it focusable, without a role, when given no name": with no name, the wrapper has `tabindex="0"` and no `role`.
- Test "follows a name that changes": after `setProps({ label: 'Sales' })`, the wrapper's `aria-label` becomes `Sales`.

## Relationships
- Imports `vFocusableScroll` from `@/ui/directives/focusable-scroll`, which is the directive under test.
- Imports the Vuetify instance from `@/ui/vuetify` and uses it as the mount plugin.
- Uses `VTable` from `vuetify/components`, `mount` from `@vue/test-utils`, and `describe`/`it`/`expect` from `vitest`.

## Notes
- The tests rely on Vuetify's `.v-table__wrapper` class as the inner scroll element. A change to Vuetify's table markup would break them.
- The tests check attributes only. They do not simulate focus or keyboard interaction.
