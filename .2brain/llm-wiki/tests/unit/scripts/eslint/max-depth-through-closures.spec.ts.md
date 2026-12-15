---
source: tests/unit/scripts/eslint/max-depth-through-closures.spec.ts
source_sha256: 8f6418c732ae997d6bf3963e481acd16586a590d14ae0ff94212437fdc06c141
context_sha256: 432e0ccfb01b4621c7e32c72473a58e6ebba185f365b9b2026ca83b4569227bb
generated_at: 2026-12-14T12:37:00.215503+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/scripts/eslint/max-depth-through-closures.spec.ts

## Purpose
Vitest-driven ESLint `RuleTester` suite for the custom `maxDepthThroughClosures` rule. It pins down what counts as a nesting level, what depth a callback inherits, and what resets the count. The header says the snippets match the paired backend's cases, so both repos give the same answer for the same code shape.

## Key elements
- **`RuleTester.describe` / `RuleTester.it`**: set to vitest's `describe` and `it`, because vitest has no globals and RuleTester looks for a runner on these statics.
- **`tester`**: a `RuleTester` configured with `ecmaVersion: 'latest'` and `sourceType: 'module'`.
- **`PROD`** (`[{ max: 3 }]`) and **`SPEC`** (`[{ max: 4 }]`): the limits for production code and test files.
- **`tester.run('max-depth-through-closures', maxDepthThroughClosures as never, {...})`**: holds the valid and invalid cases. The rule is cast to `never` to get past RuleTester's typing.
- **Valid cases** (visible in this excerpt):
  - A shallow block in a callback inside a loop.
  - Class methods and object-literal methods restart the count at zero.
  - An `else if` chain opens no level of its own.
  - A file-level callback, such as a spec's `it`, starts at zero.
  - Four blocks pass under `SPEC` but not `PROD`.
  - A loop header, a `switch` discriminant, and an `else if` condition sit on the outer level, so a callback inside them isn't counted one deeper.
  - With no options, the default limit is 3.
- **Invalid cases** (visible in this excerpt): errors use `messageId: 'tooDeep'` and sometimes assert `line` and `data: { level, max }`.
  - The fourth block is reported once.
  - The count carries through callbacks, which plain `max-depth` would restart. This includes an arrow returning a function expression and nested callbacks, which add up.
  - A callback in a condition stays at the current level.
  - A `switch` discriminant callback and an `else if` condition callback are counted from the outer level.
  - `catch` and `finally` are one level deeper than their `try`.
  - The last visible case is cut off, but it concerns `switch`, `try` and `while` each opening a level.

## Relationships
- Imports `maxDepthThroughClosures` from `scripts/eslint/max-depth-through-closures.ts`, the only unit under test, and runs it through ESLint's `RuleTester`.
- Its expectations (levels, reported lines, `tooDeep` message data) define the rule's behavior.

## Notes
- Class and object-literal members restart at zero, but arrows and function expressions used as callbacks carry the enclosing depth forward.
- Error line numbers and `level` values are asserted in several cases, so reformatting the snippets will break them.
- `as never` bypasses the type check on the rule object.
