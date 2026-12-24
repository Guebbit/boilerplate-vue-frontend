---
source: tests/unit/ui/lucide-icon-set.spec.ts
source_sha256: b3cc782e422b664daf45fbc88f66182e16910a5861372c48aafec209f9b6fcf1
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-24T04:29:56.822626+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/ui/lucide-icon-set.spec.ts

## Purpose
Unit tests for the Vuetify icon set that renders lucide components (`lucideIconSet`, imported from the `src/ui/vuetify/icons.ts` module). Vuetify's `IconValue` type is wider than a component (it can be a string or an array). Previously, a stray string rendered as an unknown element with no error. These tests pin the intended behavior: components render, and non-components throw.

## Key elements
- `render(icon)`: test helper. It mounts a component that renders `lucideIconSet.component` with `{ icon, tag: 'i' }`, which is how Vuetify's `VIcon` calls it. It returns the mounted wrapper.
- Test "renders a lucide component at the text-relative size": mounts the lucide `Check` icon and asserts the `svg` has `width="1.25em"` and `stroke-width="2"`.
- Test "renders every alias the app defines": iterates `Object.values(lucideAliases)` and asserts that rendering each one does not throw.
- Parameterized test "refuses %j, which is not a component": runs with `'mdi-check'` (a string) and `['M0 0']` (an array). It expects rendering to throw `TypeError('lucide set got a non-component icon')`.

## Relationships
- No graph neighbors. The file's only link to app code is its import of `lucideAliases` and `lucideIconSet`, the code under test.
- Uses `Check` from `lucide-vue-next` as a sample icon.
- Uses the `IconProps` type from `vuetify`, and `mount` from `@vue/test-utils`.
- Runs under Vitest.

## Notes
- The alias test guards against any app-defined alias that isn't a valid lucide component.
- The error test checks the thrown `TypeError`'s message through `toThrow(new TypeError(...))`.
