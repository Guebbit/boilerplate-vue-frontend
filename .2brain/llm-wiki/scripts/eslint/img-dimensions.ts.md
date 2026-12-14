---
source: scripts/eslint/img-dimensions.ts
source_sha256: 9a3ed615b280cdd0dd9742ac482a3453d40a52a57056079c0eb50a07824ed22d
context_sha256: bec57a62c2729fae9cc96010c4c1548d3518d8c87151fbd6516acf0bf4ef5056
generated_at: 2026-12-14T07:52:28.930412+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/eslint/img-dimensions.ts

## Purpose
Defines the custom ESLint rule `local/img-dimensions`, which requires images to reserve their box before loading so the page does not jump (layout shift). It is derived from the Vercel Web Interface Guidelines (WIG:80). It checks Vue template elements: `<img>` and `<v-img>`.

## Key elements
- `imgDimensions`: the exported rule, built with `ESLintUtils.RuleCreator`. Rule name is `img-dimensions`, type `problem`, with no options. Its docs URL is `docs/build/design-lint.md#<name>`.
- `Options` / `MessageIds`: internal types. The rule takes no options and has two message ids, `imgSize` and `vImgSize`.
- `checkElement` (inside `create`): the per-element check.
  - `<img>` must have both `width` and `height`, or it is reported with `imgSize`.
  - `<v-img>` must have both `width` and `height`, or an `aspect-ratio`, or it is reported with `vImgSize`.
  - Reports are located at `element.loc`.
  - Other tags are ignored.

## Relationships
- `scripts/eslint/template-elements.ts`: supplies the helpers the rule uses: `findAttribute`, `forEachElement`, `spreadsAttributes`, `tagOf` and the `TemplateElement` type. `create` returns `forEachElement(context, checkElement)`.
- `scripts/eslint/index.ts`: a neighbor in the dependency graph. It is presumably where this rule is registered under the `local/` namespace, though that is not visible in this file.
- `tests/unit/scripts/eslint/img-dimensions.spec.ts`: the unit tests for this rule.

## Notes
- An element that spreads attributes (`v-bind="props"`) is skipped entirely, because the rule cannot see what the spread carries. This is checked through `spreadsAttributes`.
- The check only tests whether the attributes exist (`findAttribute(...) !== undefined`, or truthy for `aspect-ratio`). It does not validate their values.
