---
source: tests/unit/scripts/eslint/max-depth-through-closures.spec.ts
source_sha256: 8f6418c732ae997d6bf3963e481acd16586a590d14ae0ff94212437fdc06c141
context_sha256: 432e0ccfb01b4621c7e32c72473a58e6ebba185f365b9b2026ca83b4569227bb
generated_at: 2026-12-14T09:20:50.898172+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/scripts/eslint/max-depth-through-closures.spec.ts

## Purpose
Vitest-driven ESLint `RuleTester` suite for the custom `maxDepthThroughClosures` rule. It specifies what counts as a nesting level, how depth carries through callbacks and arrows, and what resets the count. The snippets deliberately mirror the paired backend repo's cases, so both repos give the same answer for the same code shape.

## Key elements
- **`RuleTester.describe` / `RuleTester.it`**: assigned to vitest's `describe`/`it`, because vitest has no globals and RuleTester looks for them on these statics.
- **`tester`**: a `RuleTester` configured with `ecmaVersion: 'latest'` and `sourceType: 'module'`.
- **`PROD`** (`[{ max: 3 }]`) and **`SPEC`** (`[{ max: 4 }]`): production's and test files' depth limits, reused across cases.
- **`tester.run('max-depth-through-closures', maxDepthThroughClosures as never, {...})`**: holds the valid and invalid cases. The rule is cast `as never` to satisfy RuleTester's typing.
- **Valid cases** cover:
  - A shallow block in a callback inside a loop.
  - Class methods and object-literal methods restarting at zero.
  - `else if` chains opening no extra level.
  - A file-level callback (a spec's `it`) starting at zero.
  - Four blocks being fine under `SPEC`.
  - Loop headers, `switch` discriminants and `else if` conditions sitting on the outer level.
  - The default `max` of three when no option is given.
- **Invalid cases** all expect the `tooDeep` message ID, sometimes with `data: { level, max }` and a specific `line`. They cover:
  - The fourth block being reported once.
  - Depth carrying through a callback, an arrow returning a function expression, nested callbacks, and callbacks in conditions.
  - `switch` discriminant and `else if` condition callbacks counted from the outer level.
  - `catch` and `finally` each being one level deeper than their `try`.
  - Further cases involving `switch`, `try` and `while`, which are cut off in the excerpt I was given.

## Relationships
- Imports `maxDepthThroughClosures` from `scripts/eslint/max-depth-through-closures.ts` and is its only visible test. It exercises the rule's options (`max`), default limit and `tooDeep` report, including reported line and `level`/`max` data.

## Notes
- Valid and invalid cases pin which line is reported, e.g. the fourth block in a callback inside a `switch` discriminant or `else if` condition. This distinguishes counting from the outer level from counting the enclosing statement.
- The rule differs from ESLint's built-in `max-depth` in that it carries the count through callbacks rather than restarting there. Class and object-literal members and file-level callbacks do restart.
