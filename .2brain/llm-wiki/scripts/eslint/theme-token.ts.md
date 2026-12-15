---
source: scripts/eslint/theme-token.ts
source_sha256: 6057b60833e6f48286aebad1d1e936ff021b2622e6401a3963d8593b75b5fb6f
context_sha256: e7cb18bf4e078d4faf72520fcab79595fbf5a327608680c25eaa64d7d4ef2c85
generated_at: 2026-12-14T09:41:43.922667+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/eslint/theme-token.ts

## Purpose
Defines the custom ESLint rule `local/theme-token`, which enforces that every colour in source is either a named theme colour or a reported finding. It works on the AST, so it reports at the exact line and in the editor, and it never mistakes comments for strings. The valid names come from `scripts/design-policy.ts`, which derives them from the theme the app actually runs on (`src/ui/vuetify/theme.ts`).

## Key elements
- `themeToken`: the exported rule, built with `ESLintUtils.RuleCreator` (docs URL `docs/build/design-lint.md#<name>`). It is a `problem`-type rule named `theme-token` and takes no options.
- Message ids:
  - `colorLiteral`: a hex, `rgb(`/`hsl(`/`lab(`… without `var(`, or a CSS colour name, in a string, a template-literal quasi or a static attribute.
  - `unknownThemeVariable`: a `--v-theme-<name>` whose name the theme does not define.
  - `unknownThemeColor`: a colour prop on a `v-*` component whose static value, or whose conditional branches, is not a theme colour.
- `THEME_VARIABLE`: the regex `--v-theme-([\da-z-]*)` used to find theme variable references.
- `choiceLiterals(node)`: collects the string literals a colour-prop expression can evaluate to directly. It walks literals, both branches of a conditional, and both sides of `??`, `||` and `&&`. It does not walk call arguments, so `t('x')` is ignored.
- `attributeName(attribute)`: returns the attribute name for both `color=` and `:color=` (`v-bind` with an argument).
- `checkText` (inside `create`): runs the colour-literal and theme-variable checks on one piece of text.
- `scriptVisitor`: handles `Literal` (string values) and `TemplateElement` nodes.
- `templateVisitor`: extends `scriptVisitor` with `VAttribute`, which checks static attribute values and then colour props (`checkColorProp`).
- `TemplateNode` and `TemplateAttribute`: minimal local types for the `vue-eslint-parser` nodes the template visitor reads.

## Relationships
- `scripts/design-policy.ts`: supplies `isColorLiteral` and `themeColorNames()` (the set of valid theme colour names), plus the policy data that lists which props count as colour props.
- `scripts/eslint/index.ts`: the neighbouring ESLint entry point. It is expected to register this rule as `local/theme-token`, but that wiring is not visible in this file.
- `tests/unit/scripts/eslint/theme-token.spec.ts`: the unit spec for this rule.

## Notes
- In a template literal, a `--v-theme-` match that runs to the end of a quasi that an expression continues is skipped, because the name is not yet complete. An empty name is also skipped.
- Colour-prop checks apply only to elements whose tag name starts with `v-`. Empty values and values that are themselves colour literals are not reported as `unknownThemeColor`. The literal is reported by the `colorLiteral` check instead, where that check applies.
- Template support is optional. If `parserServices.defineTemplateBodyVisitor` is absent (a non-Vue parser), the rule returns only `scriptVisitor`.
- Generated variants such as `primary-darken-1` are mentioned in the error message as valid. Whether they pass depends on what `themeColorNames()` returns, which is not shown here.
