---
source: tests/unit/ui/lucide-icon-set.spec.ts
source_sha256: b3cc782e422b664daf45fbc88f66182e16910a5861372c48aafec209f9b6fcf1
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T12:45:07.625372+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/ui/lucide-icon-set.spec.ts

## Purpose
Unit tests for the Vuetify icon set that renders lucide components (`lucideIconSet`, imported from `src/ui/vuetify/icons.ts`). Vuetify's `IconValue` is wider than a component (it can be a string or an array). Before this test existed, a stray string rendered as an unknown element with no error. The tests lock in a loud failure for that case.

## Key elements
- `render(icon)`: test helper. It mounts a tiny component that renders `lucideIconSet.component` with `{ icon, tag: 'i' }`, the way Vuetify's `VIcon` does. It returns the wrapper.
- Test "renders a lucide component at the text-relative size": renders `Check` and asserts the `<svg>` has `width="1.25em"` and `stroke-width="2"`.
- Test "renders every alias the app defines": renders each value of `lucideAliases` and asserts none throws.
- Parameterized test (`it.each`): `'mdi-check'` (a string) and `['M0 0']` (an array) must each throw `TypeError('lucide set got a non-component icon')`.

## Relationships
- It has no dependency-graph neighbors.
- It imports `lucideAliases` and `lucideIconSet` from the icon set module, which is the code under test.
- It uses `Check` from `lucide-vue-next` as a sample icon.
- It uses `IconProps` from `vuetify` only as a type.
- It uses `mount` from `@vue/test-utils` and Vitest's `describe`/`it`/`expect`.

## Notes
- The error assertion matches the thrown `TypeError` against the exact message `'lucide set got a non-component icon'`, so changing that message in the icon set will break the test.
- The alias test only checks that rendering doesn't throw. It doesn't check the output.
