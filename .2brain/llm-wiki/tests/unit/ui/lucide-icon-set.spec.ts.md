---
source: tests/unit/ui/lucide-icon-set.spec.ts
generated_at: 2026-12-15T05:42:03.372492+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/ui/lucide-icon-set.spec.ts

## Purpose
Unit tests for the Vuetify icon set that renders lucide components (`lucideIconSet`, defined in `src/ui/vuetify/icons.ts`). Vuetify's `IconValue` is wider than a component (it can be a string or an array). A stray string used to render as an unknown element with no error, so the set now fails loudly. These tests pin that behavior.

## Key elements
- `render(icon)`: test helper. It mounts a minimal component that renders `lucideIconSet.component` with `{ icon, tag: 'i' }`, as Vuetify's `VIcon` does, and returns the wrapper.
- `renders a lucide component at the text-relative size`: mounts the lucide `Check` icon. It expects the resulting `<svg>` to have `width="1.25em"` and `stroke-width="2"`.
- `renders every alias the app defines`: iterates `Object.values(lucideAliases)` and expects each to render without throwing.
- `refuses %j, which is not a component`: parameterized over the string `'mdi-check'` and the array `['M0 0']`. It expects rendering to throw `TypeError('lucide set got a non-component icon')`.

## Relationships
- This file has no dependency-graph neighbors.
- It imports `lucideAliases` and `lucideIconSet` from the module aliased as `@/ui/vuetify/icons.ts`, which is the code under test.
- It uses `Check` from `lucide-vue-next` as a sample icon.
- It uses the `IconProps` type from `vuetify`, `mount` from `@vue/test-utils`, and `h` from `vue`.
- It runs under Vitest.

## Notes
- The alias test is a guard: any alias added to `lucideAliases` that is not a valid component makes it fail.
- The error is checked with `toThrow(new TypeError(...))`, so the test depends on the error message text.
