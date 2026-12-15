---
source: scripts/eslint/template-elements.ts
source_sha256: 77578cf19e1c514ef2ff74d01a37ada1d670345d6790423d69dfb17600415eaa
context_sha256: bc0c0a95489a8fd574a8167e51bd0ef65c5f1a50e5315601c431ee48f163270e
generated_at: 2026-12-14T09:41:29.121702+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/eslint/template-elements.ts

## Purpose

Shared helper module for the UI-guideline ESLint rules that inspect Vue templates. It names the shapes of `vue-eslint-parser` elements and attributes, provides small lookup helpers over them, and exposes a single visitor hook that walks every template element. Each rule keeps its own checks; this file only describes what the parser produces.

## Key elements

- `ExpressionNode`: minimal type for an expression node inside a directive (`type`, `range`, plus arbitrary fields).
- `TemplateAttribute`: a static attribute (`type="email"`) or a directive (`:type`, `@click`), with `directive`, `loc`, `range`, `key` and `value`.
- `TemplateElement`: an element with `name`, `rawName`, `loc` and the `startTag` (range and attributes).
- `tagOf(element)`: the element's tag in kebab case, so `VTextField` and `v-text-field` give the same result.
- `findAttribute(element, name)`: finds a static or bound (`:name`) attribute. `v-on` and other directives never match.
- `findListener(element, event)`: finds an `@event` / `v-on:event` listener.
- `staticValue(attribute)`: the attribute's string value when it is static (`''` if it has no value), or `undefined` for a binding or a missing attribute.
- `spreadsAttributes(element)`: true if the element has an argument-less `v-bind="obj"`, which may carry any attribute.
- `appendPoint(element)`: the offset after the last attribute, or after the tag name if there are none. It is where a suggestion appends ` name="value"`.
- `forEachElement(context, check)`: returns a rule listener that calls `check` on every element through the parser's `defineTemplateBodyVisitor` (as a `VElement` visitor).

## Relationships

- `field-autofill.ts`, `no-number-input.ts`, `submit-button.ts`, `navigation-is-a-link.ts` and `img-dimensions.ts` are the rules this module serves, as its header comment states. They import its types and helpers and build their own checks on top.
- `tests/unit/infrastructure/observability/store-faro.spec.ts` is a graph neighbor, but nothing in this file shows an interaction with it.

## Notes

- `forEachElement` returns an empty listener `{}` when the parser has no `defineTemplateBodyVisitor`, for example in a plain `.ts` file with no `<template>`. The rule then does nothing.
- `directiveName` and `argumentOf` are private. They are what separate static attributes from `v-bind` and `v-on`.
- `tagOf` uses `rawName`, inserting a hyphen before every capital letter except a leading one.
