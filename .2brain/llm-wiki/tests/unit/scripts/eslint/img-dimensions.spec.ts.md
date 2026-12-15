---
source: tests/unit/scripts/eslint/img-dimensions.spec.ts
source_sha256: 5bcee1c5cea7b8d88b04e6101c595c465bfc0857dc541bc5a5dd80538d4997cf
context_sha256: f5c831dc3eccc213b0f7da2bee219f8782cd142d17672d8c411f9a1ec4c06314
generated_at: 2026-12-14T12:36:52.672570+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/scripts/eslint/img-dimensions.spec.ts

## Purpose
Vitest unit test for the custom ESLint rule `imgDimensions` in `scripts/eslint/img-dimensions.ts`. The rule reports an `<img>` without both `width` and `height`, and a `<v-img>` without an `aspect-ratio` or both dimensions. The test runs ESLint's `RuleTester` against `.vue` templates.

## Key elements
- **RuleTester wiring**: `RuleTester.describe` and `RuleTester.it` are set to vitest's `describe` and `it`, because vitest has no globals.
- **`tester`**: a `RuleTester` that uses `vue-eslint-parser` so templates are parsed. Script blocks go through `@typescript-eslint/parser` (`ecmaVersion: 'latest'`, `sourceType: 'module'`).
- **`sfc(template)`**: a helper that wraps a template string in `<template>…</template>` and returns `{ code, filename }`, where `filename` is a fixed virtual `.vue` name so the file is treated as a Vue single-file component.
- **`tester.run('img-dimensions', imgDimensions as never, …)`**: runs the cases below. The rule is cast to `never` to get past the typing.
  - **Valid cases**:
    - `<img>` with static or bound (`:width`/`:height`) width and height.
    - `<v-img>` with static or bound `aspect-ratio`.
    - `<v-img>` with `width` and `height`.
    - `<VImg>` (PascalCase) with `aspect-ratio`.
    - `<img v-bind="attrs" />`.
    - `<picture />`, which the rule ignores.
  - **Invalid cases**:
    - `<img>` with no dimensions, with only `width`, or with only `height`: error `imgSize`.
    - `<v-img>` with no dimensions or with only `width`: error `vImgSize`.
    - `<VImg>` with no dimensions: error `vImgSize`.

## Relationships
- Imports `imgDimensions` from `scripts/eslint/img-dimensions.ts`, the only module under test. The test depends on that rule's message IDs `imgSize` and `vImgSize`.

## Notes
- `<img v-bind="attrs" />` is valid, so the rule evidently accepts an `<img>` with a spread `v-bind`, which may supply the dimensions.
- Both `<v-img>` and `<VImg>` are covered, so the rule matches either tag casing.
- The `import` of the rule sits below the `tester` setup instead of with the other imports.
