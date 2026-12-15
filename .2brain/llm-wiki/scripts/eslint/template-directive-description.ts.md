---
source: scripts/eslint/template-directive-description.ts
source_sha256: d8ff672b25c510107f5af9a6699d526bc2f3a682c47963a6e1812384c71a3240
context_sha256: 9a42b735256884baecb622c9300404795a0f80ad661781a46945cfd4f177be04
generated_at: 2026-12-14T09:41:22.626519+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/eslint/template-directive-description.ts

## Purpose
Defines a custom ESLint rule, `template-directive-description`, that requires every `<!-- eslint-disable… -->` comment in a Vue template to give a reason. It exists because `@eslint-community/eslint-comments/require-description` only reads script comments, so a reason-less template disable would otherwise pass every other rule.

## Key elements
- `templateDirectiveDescription` (exported): the rule, built with `ESLintUtils.RuleCreator`.
  - Type `problem`, no options, one message id `missingDescription`.
  - Docs URL is `docs/build/design-lint.md#<name>`.
  - It listens on `Program:exit` and reports each offending comment at the comment's `loc`.
- `DISABLE_DIRECTIVE`: regex matching `eslint-disable`, `eslint-disable-line` and `eslint-disable-next-line` at the start of the comment text.
- `DESCRIPTION_SEPARATOR`: regex for the reason separator, two or more dashes surrounded by whitespace (e.g. ` -- `).
- `templateComments(program)`: safely reads `templateBody.comments` off a `vue-eslint-parser` `Program` node. It returns `[]` if there is no `templateBody` (a `.ts` file or a template-less SFC) or no comments array.
- `TemplateComment`, `Options`, `MessageIds`: local types for the comment node shape and the `RuleCreator` type parameters.

## Relationships
- `scripts/eslint/index.ts` is the neighboring module in the same ESLint scripts directory. It is the likely place where this rule is exported or registered (inferred from the neighbor listing; not visible in this file).
- `tests/unit/scripts/eslint/template-directive-description.spec.ts` is the unit test for this rule.

## Notes
- The ` -- ` split follows the logic of `vue/comment-directive`, so both agree on what counts as a description.
- This rule only checks for a missing reason. Unused template disables are left to `vue/comment-directive`.
- Reporting happens on `Program:exit`, so the whole file, template included, has been parsed first.
- The rule depends on `vue-eslint-parser` exposing `templateBody`. The comment array is cast with `as TemplateComment[]` because the parser's node is untyped.
