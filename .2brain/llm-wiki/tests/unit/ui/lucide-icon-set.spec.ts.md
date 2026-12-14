---
source: tests/unit/ui/lucide-icon-set.spec.ts
generated_at: 2026-12-14T09:28:54.300948+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/ui/lucide-icon-set.spec.ts

## Purpose
Unit tests for the Vuetify icon set that renders lucide components (`lucideIconSet` in `src/ui/vuetify/icons.ts`). Vuetify's `IconValue` type is wider than a component (it can be a string or an array), and a stray string used to render as an unknown element with no error. These tests pin the current behavior: components render at a text-relative size, and anything else throws.

## Key elements
- `render(icon)` — test helper. Mounts a small component that renders `lucideIconSet.component` with `{ icon, tag: 'i' }`, as Vuetify's `VIcon` does, and returns the wrapper.
- `renders a lucide component at the text-relative size` — mounts the lucide `Check` icon and expects the `svg` to have `width="1.25em"` and `stroke-width="2"`.
- `renders every alias the app defines` — iterates `Object.values(lucideAliases)` and expects none to throw when rendered.
- `refuses %j, which is not a component` — parameterized over `'mdi-check'` (a string) and `['M0 0']` (an array). Each must throw `TypeError('lucide set got a non-component icon')`.

## Relationships
- Has no graph neighbors. It imports `lucideAliases` and `lucideIconSet` from the code under test, `src/ui/vuetify/icons.ts` (referenced via the `@/ui/vuetify/icons.ts` alias).
- Uses `Check` from `lucide-vue-next`, `IconProps` (type only) from `vuetify`, and `mount` from `@vue/test-utils`.

## Notes
- The alias test guards against alias values that the set would reject. It checks only that rendering doesn't throw, not what is rendered.
- The expected error is compared with `toThrow(new TypeError(...))`, so the test depends on the exact message `'lucide set got a non-component icon'`.
