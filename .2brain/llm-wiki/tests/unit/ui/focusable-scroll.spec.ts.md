---
source: tests/unit/ui/focusable-scroll.spec.ts
source_sha256: 25893706b3f46f7ac6add13c29b5dafcc8fea693335eab0888a26342be1fd0f0
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T09:27:12.798854+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/ui/focusable-scroll.spec.ts

## Purpose
Vitest unit tests for the `v-focusable-scroll` directive, applied to a real Vuetify `v-table`. They pin the behavior axe's `scrollable-region-focusable` rule needs: the inner scroller (not the outer `.v-table`) must be keyboard-focusable, and should carry a region name when one is supplied.

## Key elements
- `mountTable(name?)`: test helper that mounts an inline component using `VTable` with `v-focusable-scroll="label"`. The `label` prop is passed as the directive value (the region's accessible name). It installs the Vuetify plugin from `@/ui/vuetify`.
- `describe('v-focusable-scroll')` with four tests:
  - With a name, `.v-table__wrapper` gets `tabindex="0"`, `role="region"` and `aria-label` equal to the name.
  - The outer `.v-table` gets no `tabindex`.
  - With no name, the wrapper is still `tabindex="0"` but has no `role`.
  - After `setProps({ label: 'Sales' })`, the wrapper's `aria-label` updates, so the directive follows name changes.

## Relationships
- Imports `vFocusableScroll` from `@/ui/directives/focusable-scroll`, the directive under test.
- Imports the configured Vuetify instance from `@/ui/vuetify` and `VTable` from `vuetify/components`.
- Uses `mount` from `@vue/test-utils` and `describe`/`it`/`expect` from `vitest`.

## Notes
- The tests run against the real `v-table` rather than a stub. They depend on Vuetify's `.v-table__wrapper` class as the inner scroller.
- `role="region"` is applied only when a name is given. A region without a name is not exposed as a landmark.
