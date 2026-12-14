---
source: tests/unit/scripts/eslint/img-dimensions.spec.ts
source_sha256: 5bcee1c5cea7b8d88b04e6101c595c465bfc0857dc541bc5a5dd80538d4997cf
context_sha256: f5c831dc3eccc213b0f7da2bee219f8782cd142d17672d8c411f9a1ec4c06314
generated_at: 2026-12-14T09:20:43.733196+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/scripts/eslint/img-dimensions.spec.ts

## Purpose
Vitest unit tests for the custom ESLint rule `imgDimensions` from `scripts/eslint/img-dimensions`. The rule reports an `<img>` lacking `width` and `height`, and a `<v-img>` lacking an `aspect-ratio` (or both `width` and `height`). The tests run it against `.vue` template sources.

## Key elements
- **`RuleTester.describe` / `RuleTester.it`**: assigned to vitest's `describe` and `it`, because RuleTester looks for its runner on these statics and vitest has no globals.
- **`tester`**: a `RuleTester` configured with `vue-eslint-parser` as the parser and `@typescript-eslint/parser` as the inner script parser (`ecmaVersion: 'latest'`, `sourceType: 'module'`), so templates are parsed.
- **`sfc(template)`**: helper that wraps a template string in `<template>…</template>` and returns `{ code, filename }`, where `filename` is a fixed placeholder `.vue` name used only so the file is treated as a Vue SFC (it does not refer to a real file).
- **`tester.run('img-dimensions', imgDimensions as never, …)`**: the test suite, with these cases:
  - **Valid**:
    - `<img>` with static or bound (`:width`/`:height`) width and height.
    - `<v-img>` with `aspect-ratio` (static or bound).
    - `<v-img>` with both `width` and `height`.
    - `<VImg>` (PascalCase) with `aspect-ratio`.
    - `<img v-bind="attrs" />`.
    - `<picture />`.
  - **Invalid**:
    - `<img>` with no size, only `width`, or only `height` → `imgSize`.
    - `<v-img>` with no size, or only `width` → `vImgSize`.
    - `<VImg>` with no size → `vImgSize`.

## Relationships
- Imports `imgDimensions` from `scripts/eslint/img-dimensions.ts` and tests it directly. The rule is cast `as never` to satisfy RuleTester's typing.
- The message IDs asserted (`imgSize`, `vImgSize`) are defined by that rule.

## Notes
- `<v-img>` and `<VImg>` are treated equivalently.
- A `v-bind="attrs"` spread on `<img>` is accepted as valid, since the dimensions can't be determined statically.
- Elements other than `img`/`v-img` (e.g. `<picture>`) are ignored.
