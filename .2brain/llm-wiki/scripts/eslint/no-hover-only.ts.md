---
source: scripts/eslint/no-hover-only.ts
source_sha256: 334f3441b0c766007e18617d84caaf4032365c7386cac6fa424a25495362b808
context_sha256: c983d9db7401cb12261676c290dbc9fb57450c56d52ee71ebfc180ab798c24f7
generated_at: 2026-12-14T07:53:06.621031+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/eslint/no-hover-only.ts

## Purpose
Defines the custom ESLint rule `local/no-hover-only`, which flags Vue template interactions that only work by hover or gesture. Phones have no hover and keyboards have no gesture, so each finding asks for a tap, click, or visible control that does the same thing. Hover cues in Tailwind classes (`hover:underline`) are left to the `no-restricted-classes` rule.

## Key elements
- `noHoverOnly`: the exported rule, built with `ESLintUtils.RuleCreator`. Its docs URL is `docs/build/design-lint.md#<name>`, the rule is `type: 'problem'`, and it takes no options.
- Message ids:
  - `hoverHandler`: `@mouseenter`, `@mouseover`, `@pointerenter`, or `@pointerover` on an element with no `@click`.
  - `openOnHover`: `open-on-hover` on a `v-menu` or `v-list-group` without `open-on-click`.
  - `gestureOnly`: `@contextmenu`, `@dragstart`, `@drag`, `@dragover`, `@drop`, `draggable`, or `v-touch`. The message names the offender through `{{ what }}`.
  - `hoverTitle`: a native `title` on an element whose static `class` contains `truncate`, `line-clamp-N`, or `text-ellipsis`.
- `HOVER_EVENTS`, `GESTURE_EVENTS`, `HOVER_MENU_TAGS`, `TRUNCATING_CLASS`: the constants that define what counts as a hover, a gesture, a hover menu, and truncation.
- `directiveName`, `argumentOf`, `listensFor`, `setsAttribute`, `staticClasses`: helpers that read `vue-eslint-parser` attributes through the local `TemplateAttribute` and `TemplateElement` interfaces. `setsAttribute` accepts a static or `:bound` attribute, and ignores a static `"false"` or a bound literal `false`.
- `checkElement` (inside `create`): runs all four checks on one element and reports at the offending attribute's location.

## Relationships
- `scripts/eslint/index.ts` is the plugin entry point that registers the rule under the `local/` namespace.
- `tests/unit/scripts/eslint/no-hover-only.spec.ts` is the rule's unit test.
- `tests/unit/infrastructure/observability/store-faro.spec.ts` is in the dependency graph, but the file content shows no direct interaction with it.

## Notes
- The rule only works on Vue templates. If `parserServices.defineTemplateBodyVisitor` is missing, `create` returns an empty listener and reports nothing.
- `hoverTitle` only reads the static `class` attribute, so a bound `:class` that truncates is not detected.
- `hoverHandler` is skipped when the element has any `@click`. The comment in the file says the a11y rule only asks for `@focus`.
- `open-on-hover` is only checked on `v-menu` and `v-list-group`.
