---
source: scripts/eslint/template-directive-description.ts
source_sha256: d8ff672b25c510107f5af9a6699d526bc2f3a682c47963a6e1812384c71a3240
context_sha256: 9a42b735256884baecb622c9300404795a0f80ad661781a46945cfd4f177be04
generated_at: 2026-12-14T07:53:29.630384+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/eslint/template-directive-description.ts

## Purpose
Defines a custom ESLint rule, `template-directive-description`, that requires every `<!-- eslint-disable… -->` comment in a Vue template to carry a reason. It exists because `@eslint-community/eslint-comments/require-description` only reads script comments, so a template disable with no reason would otherwise pass all other rules.

## Key elements
- `templateDirectiveDescription` (exported): the rule, built with `ESLintUtils.RuleCreator`. It takes no options, is of type `problem`, and reports one message id, `missingDescription`. Its docs URL is `docs/build/design-lint.md#<name>`.
- `templateComments(program)`: reads `templateBody.comments` off a `vue-eslint-parser` `Program` node. It returns `[]` for a `.ts` file, a template-less SFC, or any node with no usable `comments` array.
- `DISABLE_DIRECTIVE`: regex matching `eslint-disable`, `eslint-disable-line`, and `eslint-disable-next-line` at the start of the comment text.
- `DESCRIPTION_SEPARATOR`: regex for the reason separator, which is whitespace, two or more dashes, then whitespace (` -- `).
- `TemplateComment`, `Options`, `MessageIds`: local types. `TemplateComment` is the minimal comment shape of `value` and `loc`.
- `create` handler: registers a `Program:exit` listener. It loops over the template comments and skips any that are not disable directives or that already contain the separator. It reports each remaining comment at that comment's `loc`.

## Relationships
- `scripts/eslint/index.ts` is a neighbor in the dependency graph, and the rule is presumably registered there (that file is not shown here).
- `tests/unit/scripts/eslint/template-directive-description.spec.ts` is the unit test for this rule.

## Notes
- The ` -- ` split deliberately matches `vue/comment-directive`, so both rules agree on what counts as a description.
- This rule does not flag unused template disables. That is left to `vue/comment-directive`.
- Script comments are out of scope. They are handled by `require-description`.
- The check runs on `Program:exit` so the template has been fully parsed before comments are inspected.
- `templateComments` casts the parser's untyped node to `TemplateComment[]`.
