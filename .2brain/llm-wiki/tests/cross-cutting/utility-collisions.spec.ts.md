---
source: tests/cross-cutting/utility-collisions.spec.ts
source_sha256: 5d231d99bba35574d48cdde7e604f4b57f9551bd69b706041fc726a115bf940d
context_sha256: 3f98cb4574b0ef3928dc5e3fa2bbcfdbdf62284097e5945e129620546680e17a
generated_at: 2026-12-14T08:43:05.372383+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/cross-cutting/utility-collisions.spec.ts

## Purpose
A Vitest spec that guards against ambiguous utility class names between Vuetify and Tailwind. Both generate utility classes, and whichever layer comes later in `main.css` wins. The spec compares the two libraries' generated CSS and checks the result against the list in `scripts/design-policy.ts`. A Vuetify or Tailwind upgrade that adds a collision fails the test. So does a listed entry that no longer collides.

## Key elements
- **`vuetifyUtilities()`**: parses `node_modules/vuetify/dist/vuetify.css` with PostCSS. It collects single-class rules inside `vuetify-utilities*` layers, keyed by class name.
- **`tailwindBuild(candidates)`**: builds `main.css` through `tailwindBuilder()` with the given class names as candidates. It returns the generated rules by class name, plus the `:root` theme variables (`--*`) the build declared.
- **`declarationsOf`, `expandProperty`, `normaliseValue`, `normalise`**: reduce each rule to a comparable property→value map.
  - Drop `--tw-*` declarations.
  - Expand `margin`/`padding` `-inline`/`-block` shorthands into physical sides.
  - Map logical `border-block-*`/`border-inline-*` to physical sides.
  - Resolve `var()` references (including `--tw-border-style` → `solid`).
  - Convert rem to px and evaluate `calc(px * n)`.
  - Treat `thin` as `1px` and `flex-start`/`flex-end` as `start`/`end`.
  - Lower-case values and normalise `0px` to `0`.
  - Convert opacity percentages to fractions.
- **`collides(vuetify, tailwind)`**: returns true if the two share no property at all, or if any shared property has a different value.
- **`measuredCollisions()`**: returns the sorted class names present in both libraries that collide.
- **Tests**:
  1. Every measured collision matches some `ambiguousUtilities` entry's `pattern` regex.
  2. No collision name starts with `rounded`.
  3. `src/styles/main.css` imports `tailwindcss/utilities.css` with `source(none)` and has `@source '../'`, so Tailwind scans only `src/`.

## Relationships
- `scripts/design-policy.ts`: exports `DESIGN_POLICY`, whose `ambiguousUtilities` list the measured collisions are checked against.
- `scripts/tailwind-build.ts`: exports `tailwindBuilder()`, which compiles Tailwind for the candidate classes.
- `scripts/css-sources.ts`: exports `ROOT`, used to locate the files the spec reads.
- `scripts/lighthouse/evaluate.ts`: no interaction is visible in this file.

## Notes
- The first test's header says it also fails when a listed entry stops colliding. The assertion shown only checks that measured collisions are listed.
- The radius test assumes `main.css` gives Tailwind's radius scale Vuetify's values, so no `rounded*` name should collide.
- `REM` is 16, used for the rem→px conversion.
