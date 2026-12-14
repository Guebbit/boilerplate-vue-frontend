---
source: scripts/eslint/navigation-is-a-link.ts
source_sha256: 2e4e384b15d95e684acf053e8008a5141bed1031f8faedc7fff6bef1a9138f06
context_sha256: f0f5182885113d6f78f9276703a56ed12d3fc7b117b61d6428769e9d69836e1b
generated_at: 2026-12-14T07:52:59.531807+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/eslint/navigation-is-a-link.ts

## Purpose
Defines the custom ESLint rule `local/navigation-is-a-link` for Vue templates. It flags an `@click` handler whose only job is calling `router.push(…)` or `router.replace(…)`, because navigation should be a link (`:to`) that supports new tabs, Cmd/middle-click and shows its address. The rule is based on Vercel Web Interface Guidelines items WIG:19 and WIG:98.

## Key elements
- `navigationIsALink`: the exported rule, built with `ESLintUtils.RuleCreator`. It takes no options, has message ids `useLink` and `addTo`, declares `hasSuggestions`, and links to `docs/build/design-lint.md#<name>`.
- `asNavigation(node)`: recognizes `router.push(...)` / `router.replace(...)` (also `$router`, optionally awaited, non-computed member access only). It returns a `Navigation` (method, first-argument node, argument count) or `undefined`.
- `soleExpression(fn)`: returns the single expression a function body consists of (`() => x`, `{ x; }`, `{ return x; }`), or `undefined` for longer bodies.
- `findFunction(program, name)`: finds a top-level function declaration, or a variable initialized with a function, in the SFC script by name.
- `navigationOf(handler)` (inside `create`): classifies a handler as inline (`VOnExpression` with one statement), a function expression or arrow, or an identifier resolved via `findFunction`. It returns `{ navigation, inline }`.
- `checkElement`: finds the `click` listener on an element, reports `useLink` at the listener's location, and optionally offers a suggestion.
- `isNode`, `isFunction`, `ROUTER_NAMES`, `FUNCTION_TYPES`: small helpers and constants for reading parser nodes as plain data.

## Relationships
- `./template-elements` supplies `findListener`, `forEachElement`, and the `TemplateElement` and `ExpressionNode` types. The rule uses them to walk template elements and read the `click` listener.
- `scripts/eslint/index.ts` is a neighbor in the same directory. This file's exported rule is meant to be registered there under the `local/` name.
- `tests/unit/scripts/eslint/navigation-is-a-link.spec.ts` is the rule's unit test.

## Notes
- Suggestions only, never an autofix.
- A suggestion is offered only for the inline form, with exactly one call argument and a target text containing no double quote. The suggestion replaces `@click` with `:to="<target>"` and appends ` replace` for `router.replace`.
- Handlers that are method references to non-top-level functions, or functions with more than one statement, are not detected.
