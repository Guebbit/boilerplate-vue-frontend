---
source: tests/unit/ui/lucide-icon-set.spec.ts
generated_at: 2026-12-19T04:49:16.427770+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/ui/lucide-icon-set.spec.ts

## Purpose
Unit tests for the Vuetify icon set that renders lucide components (`lucideIconSet`, imported via the `@/ui/vuetify/icons.ts` alias). Vuetify's `IconValue` is wider than a component (it can be a string or an array). Before this guard, a stray string rendered as an unknown element with no error. The tests lock in the correct rendering and the explicit rejection of non-components.

## Key elements
- `render(icon)`: a helper that mounts a small component. It renders `lucideIconSet.component` with `{ icon, tag: 'i' }`, which mimics how Vuetify's `VIcon` calls the set. It returns the mounted wrapper.
- Test "renders a lucide component at the text-relative size": renders `Check` from `lucide-vue-next` and expects the `svg` to have `width="1.25em"` and `stroke-width="2"`.
- Test "renders every alias the app defines": renders every value in `lucideAliases` and expects none to throw.
- Parameterized test (`it.each`): passes `'mdi-check'` (a string) and `['M0 0']` (an array). It expects each to throw `TypeError('lucide set got a non-component icon')`.

## Relationships
- Imports `lucideAliases` and `lucideIconSet` from the `@/ui/vuetify/icons.ts` module, which is the code under test. The dependency graph lists no neighbors for this file.
- Uses `Check` from `lucide-vue-next`, `IconProps` from `vuetify` (type only), `mount` from `@vue/test-utils`, and `describe`/`it`/`expect` from `vitest`.

## Notes
- The alias test only checks that rendering doesn't throw. It doesn't check the output.
- Non-component icons fail with a thrown `TypeError` instead of silently rendering an unknown element.
