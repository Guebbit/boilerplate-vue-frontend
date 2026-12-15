---
source: scripts/eslint/navigation-is-a-link.ts
source_sha256: 2e4e384b15d95e684acf053e8008a5141bed1031f8faedc7fff6bef1a9138f06
context_sha256: f0f5182885113d6f78f9276703a56ed12d3fc7b117b61d6428769e9d69836e1b
generated_at: 2026-12-14T09:40:46.177754+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/eslint/navigation-is-a-link.ts

## Purpose
Defines the local ESLint rule `local/navigation-is-a-link`. It flags a Vue template `@click` handler whose only job is to call `router.push(…)` or `router.replace(…)`, because a link (`:to`) supports new tabs, Cmd/middle-click and showing the address, and a button does not. It is based on Vercel Web Interface Guidelines items WIG:19 and WIG:98.

## Key elements
- `navigationIsALink` (exported): the rule, built with `ESLintUtils.RuleCreator`. Docs URL is `docs/build/design-lint.md#<name>`. It has no options, type `problem`, `hasSuggestions: true`, and message ids `useLink` and `addTo`.
- `asNavigation(node)`: recognises `router.push/replace(...)` calls, including ones wrapped in an `AwaitExpression`. It accepts the object names `router` and `$router` and rejects computed member access. It returns a `Navigation` (`method`, `target`, `argumentCount`).
- `soleExpression(fn)`: returns the single expression a function body consists of. It handles `() => x`, `{ x; }` and `{ return x; }`, and returns `undefined` for longer bodies.
- `findFunction(program, name)`: finds a top-level function declaration, or a variable initialised with a function, in the script by name.
- `navigationOf(handler)` (inside `create`): resolves a handler to a navigation. It covers three forms:
  - an inline `VOnExpression` with one statement (`inline: true`);
  - an arrow or function expression (`inline: false`);
  - an identifier that names a top-level function in the same SFC script (`inline: false`).
- `checkElement`: finds the `click` listener on an element and reports on its location. It offers a suggestion only when the handler is inline, the call has exactly one argument, and the argument text contains no `"`.

## Relationships
- `./template-elements` supplies `findListener`, `forEachElement`, and the `ExpressionNode` and `TemplateElement` types. The rule returns `forEachElement(context, checkElement)` to visit template elements.
- `scripts/eslint/index.ts` is a neighbor in the same directory. This file does not import it, and the file's contents don't show how the rule is registered.
- `tests/unit/scripts/eslint/navigation-is-a-link.spec.ts` is the rule's unit test.

## Notes
- The rule only reports and suggests. It never autofixes.
- The suggestion replaces the `@click` attribute with `:to="<target>"`, and appends ` replace` when the method is `replace`.
- Handlers that are not a single `router.push/replace` call are ignored. So are non-top-level functions and computed or other receiver names.
