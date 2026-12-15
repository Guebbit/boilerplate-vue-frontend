---
source: tests/cross-cutting/utility-collisions.spec.ts
source_sha256: 5d231d99bba35574d48cdde7e604f4b57f9551bd69b706041fc726a115bf940d
context_sha256: 3f98cb4574b0ef3928dc5e3fa2bbcfdbdf62284097e5945e129620546680e17a
generated_at: 2026-12-14T11:42:16.000272+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/cross-cutting/utility-collisions.spec.ts

## Purpose
A Vitest spec that guards against ambiguous utility class names between Vuetify and Tailwind. Both libraries generate utility classes, and when they emit the same name, whichever layer comes later wins. The spec measures the actual collisions and compares them with the `ambiguousUtilities` list in `scripts/design-policy.ts`. A Vuetify or Tailwind upgrade that adds a collision fails the test. So does a listed entry that no longer collides.

## Key elements
- **`vuetifyUtilities()`**: parses `node_modules/vuetify/dist/vuetify.css` with PostCSS. It collects single-class rules inside `vuetify-utilities*` layers, keyed by class name.
- **`tailwindBuild(candidates)`**: gets a builder from `tailwindBuilder()`, builds the given class names, and returns the generated rules by class name plus the `:root` theme variables.
- **`declarationsOf`, `normaliseValue`, `expandProperty`, `normalise`**: put both libraries' declarations into a comparable form.
  - They drop `--tw-*` declarations.
  - They resolve theme variables and `var(--tw-border-style)` (to `solid`).
  - They convert rem to px, evaluate `calc(px * n)`, and map `thin` to `1px`.
  - They map `flex-start`/`flex-end` to `start`/`end`, lowercase values, and convert opacity percentages to fractions.
  - They expand logical `margin`/`padding` `-inline`/`-block` into physical sides.
  - They rewrite border logical sides to physical ones.
- **`collides(vuetify, tailwind)`**: true if the two share no property, or if any shared property has different values.
- **`measuredCollisions()`**: builds every Vuetify utility name in Tailwind and returns the sorted names that both define and `collides` flags.
- **Tests** (`describe('utility class collisions')`):
  1. Every measured collision matches some `entry.pattern` regex in the `ambiguousUtilities` list.
  2. No collision name starts with `rounded`.
  3. `src/styles/main.css` imports `tailwindcss/utilities.css` with `source(none)` and has `@source '../'`, so Tailwind scans `src/` only.

## Relationships
- `scripts/design-policy.ts`: provides `DESIGN_POLICY`, whose `ambiguousUtilities` list is the allow-list the first test checks against.
- `scripts/css-sources.ts`: provides `ROOT`, used to locate the Vuetify CSS and the app's stylesheet.
- `scripts/tailwind-build.ts`: provides `tailwindBuilder()`, which compiles the app's stylesheet with Tailwind.
- `scripts/lighthouse/evaluate.ts`: the spec's code doesn't use it directly.

## Notes
- The first test's header says it also fails when a listed entry stops colliding. The visible test body only checks that measured collisions are listed, so I can't confirm the stale-entry direction from this file.
- The radius test depends on the app's stylesheet giving Tailwind's radius scale Vuetify's values. Any `rounded*` collision fails it.
- Tests build Tailwind with every Vuetify utility name as a candidate, so they are async and may be slow.
- The `ROOT`-relative paths assume Vuetify is installed in `node_modules`.
