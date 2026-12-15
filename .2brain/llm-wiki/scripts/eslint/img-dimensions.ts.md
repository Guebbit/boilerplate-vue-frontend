---
source: scripts/eslint/img-dimensions.ts
source_sha256: 9a3ed615b280cdd0dd9742ac482a3453d40a52a57056079c0eb50a07824ed22d
context_sha256: bec57a62c2729fae9cc96010c4c1548d3518d8c87151fbd6516acf0bf4ef5056
generated_at: 2026-12-14T09:40:08.683471+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/eslint/img-dimensions.ts

## Purpose
Defines the custom ESLint rule `local/img-dimensions`. It reports images that do not reserve their box before loading, so the page does not jump (layout shift). The rule is sourced from WIG:80 of the Vercel Web Interface Guidelines. It checks Vue template elements.

## Key elements
- `imgDimensions`: the exported rule, built with `ESLintUtils.RuleCreator`. Its rule name is `img-dimensions`, its type is `problem`, it has no schema and no options, and its docs URL is `docs/build/design-lint.md#<name>`.
- `Options` / `MessageIds`: type parameters for the rule. `MessageIds` is `'imgSize' | 'vImgSize'`.
- `checkElement` (inside `create`): the per-element check.
  - It ignores any tag other than `img` and `v-img`.
  - It also ignores any element that spreads attributes.
  - `<img>` needs both `width` and `height`; otherwise it reports `imgSize`.
  - `<v-img>` needs both `width` and `height`, or an `aspect-ratio`; otherwise it reports `vImgSize`.
  - Reports are anchored at `element.loc`.

## Relationships
- `scripts/eslint/template-elements.ts`: provides the helpers `findAttribute`, `forEachElement`, `spreadsAttributes`, `tagOf` and the `TemplateElement` type. The rule's `create` returns `forEachElement(context, checkElement)`.
- `scripts/eslint/index.ts`: a neighbor in the dependency graph. The rule is presumably registered there, but that is not visible in this file.
- `tests/unit/scripts/eslint/img-dimensions.spec.ts`: the unit tests for this rule.

## Notes
- An element that spreads `v-bind="props"` is skipped entirely, because the rule cannot see which attributes the spread carries.
- The checks only test whether the attributes are present, via `findAttribute(...) !== undefined`. For `<v-img>`, the `aspect-ratio` check is a truthiness test on the result. Attribute values are not inspected.
