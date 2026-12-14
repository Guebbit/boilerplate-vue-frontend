---
source: scripts/eslint/template-elements.ts
source_sha256: 77578cf19e1c514ef2ff74d01a37ada1d670345d6790423d69dfb17600415eaa
context_sha256: bc0c0a95489a8fd574a8167e51bd0ef65c5f1a50e5315601c431ee48f163270e
generated_at: 2026-12-14T07:53:35.409827+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/eslint/template-elements.ts

## Purpose
Shared helpers for the project's UI-guideline ESLint rules that inspect Vue templates. It declares the types for the parts of a `vue-eslint-parser` template that the rules read (elements, attributes, expression nodes) and provides lookup helpers plus the one visitor hook that walks every element. Each rule keeps its own checks; this file only names the parser's shapes.

## Key elements
- `ExpressionNode`, `TemplateAttribute`, `TemplateElement` — minimal interfaces for expressions inside directives, static or directive attributes, and elements with their start tag.
- `tagOf(element)` — the element's tag in kebab case, so `VTextField` and `v-text-field` give the same result.
- `findAttribute(element, name)` — finds a static attribute or a `:name` binding. `v-on` and other directives never match.
- `findListener(element, event)` — finds an `@event` / `v-on:event` listener.
- `staticValue(attribute)` — the string value of a plain attribute (an empty string if it has no value), or `undefined` for a binding or a missing attribute.
- `spreadsAttributes(element)` — true if the element has an argument-less `v-bind="…"`, which may carry any attribute.
- `appendPoint(element)` — the offset just after the last attribute, or after the tag name if there are none. It is where a suggestion would append ` name="value"`.
- `forEachElement(context, check)` — returns a rule listener that runs `check` on every element through `parserServices.defineTemplateBodyVisitor` (`VElement` visitor).

## Relationships
- The module header names `field-autofill`, `no-number-input`, `submit-button`, `navigation-is-a-link` and `img-dimensions` as its consumers. They all use these types and helpers instead of redefining the parser shapes.
- It depends only on the `TSESLint` and `TSESTree` types from `@typescript-eslint/utils`.
- `tests/unit/infrastructure/observability/store-faro.spec.ts` is a graph neighbor, but nothing in this file ties them together.

## Notes
- `forEachElement` returns an empty listener when `defineTemplateBodyVisitor` is unavailable, such as in a plain `.ts` file with no `<template>`. Rules then do nothing there.
- `directiveName` and `argumentOf` are private. `findAttribute` and `findListener` build on them.
