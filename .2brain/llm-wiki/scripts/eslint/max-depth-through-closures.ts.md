---
source: scripts/eslint/max-depth-through-closures.ts
source_sha256: 497d17bf742c673a47a87a3cc5f20f7689e67b308980f4038b6b58d61b566457
context_sha256: e188506c462dd43473e73df999a3b168c415a5e5cbac734247a9ea1adaffe480
generated_at: 2026-12-14T07:52:40.567373+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/eslint/max-depth-through-closures.ts

## Purpose
A custom ESLint rule (`maxDepthThroughClosures`) that limits block nesting while continuing to count through callbacks. ESLint's built-in `max-depth` resets to zero inside every function, so a `.then` callback or an arrow passed to `.map` hides the depth a reader still carries. This rule keeps counting through those closures.

## Key elements
- `maxDepthThroughClosures`: the exported rule, built with `ESLintUtils.RuleCreator.withoutDocs`. It registers one handler (`check`) on every level-opening statement type and reports with the message `tooDeep` (data: `level`, `max`).
- `RuleOptions`: exported config type, `{ max?: number }`. The schema is an object with an integer `max` (minimum 0) and no additional properties.
- `DEFAULT_MAX`: `3`, used when the rule is enabled without a number.
- `LEVEL_OPENERS`: `if`, `for`, `for…in`, `for…of`, `while`, `do…while`, `switch`, `try`.
- `opensLevelFor(parent, child)`: decides whether a given child part of a statement sits one level deeper.
  - `if`: everything except the `test`, and except an `else if`.
  - Loops: only the `body`.
  - `switch`: everything except the `discriminant`.
  - `try`: every child.
- `isElseIf`: true for an `if` that is the `alternate` of another `if`. Such a link opens no level of its own.
- `restartsDepth` / `MEMBERS`: nodes where the count restarts at 0.
  - Function declarations, methods, property definitions, static blocks, and the TS abstract method and property definitions.
  - Object-literal methods and getters/setters (`Property` with `method` true or `kind !== 'init'`).
- `levelOf(node, reported)`: walks up the parent chain, starting at level 1. It adds a level wherever `opensLevelFor` is true and stops at a restart point. It returns `undefined` if it passes through an already-reported block.

## Relationships
- `scripts/eslint/index.ts`: a neighbor in the dependency graph. The rule is exported for it to register.
- `tests/unit/scripts/eslint/max-depth-through-closures.spec.ts`: the unit tests for this rule.

## Notes
- Arrow functions and non-method function expressions neither add depth nor reset it.
- Only the first block past `max` is reported. A per-file `reported` set suppresses everything nested inside it.
- An `else if` is skipped by `check` and adds no level.
- Conditions, loop headers and switch discriminants are read at the outer level, so only bodies, branches, cases, `catch` and `finally` count as deeper.
- The `max` comparison is `level <= max`, so `max: 0` flags any block-opening statement.
