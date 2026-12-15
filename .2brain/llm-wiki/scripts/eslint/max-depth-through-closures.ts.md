---
source: scripts/eslint/max-depth-through-closures.ts
source_sha256: 497d17bf742c673a47a87a3cc5f20f7689e67b308980f4038b6b58d61b566457
context_sha256: e188506c462dd43473e73df999a3b168c415a5e5cbac734247a9ea1adaffe480
generated_at: 2026-12-14T09:40:20.766668+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/eslint/max-depth-through-closures.ts

## Purpose
A custom ESLint rule, `maxDepthThroughClosures`, that limits block nesting while counting *through* callbacks. ESLint's built-in `max-depth` resets to zero inside every function, so depth hidden in a `.then` callback or an arrow passed to `.map` goes unnoticed. This rule keeps counting across those closures and reports the first block that goes past the limit.

## Key elements
- `maxDepthThroughClosures`: the exported rule, built with `ESLintUtils.RuleCreator.withoutDocs`. It is a `suggestion` rule with a single message, `tooDeep`, which reports `{{level}}` and `{{max}}`.
- `RuleOptions` (exported): the single option, `{ max?: number }`. The schema requires an integer of at least 0 and allows no extra properties.
- `DEFAULT_MAX`: `3`, used when the rule is enabled without a number.
- `LEVEL_OPENERS`: the statement types the rule listens to: `if`, the five loop kinds, `switch` and `try`.
- `opensLevelFor(parent, child)`: decides whether passing from `child` up through `parent` adds a level.
  - `if`: every part except the `test` counts, and an `else if` link adds no level of its own.
  - Loops: only the `body` counts.
  - `switch`: everything except the `discriminant` counts.
  - `try`: every part counts.
- `isElseIf`, `isLoop`: helpers for the above.
- `MEMBERS` and `restartsDepth`: the nodes where the count restarts at 0. These are function declarations, methods, properties, static blocks, the TS abstract method and property variants, and object-literal methods, getters and setters (`Property` nodes with `method` set or a `kind` other than `init`).
- `levelOf(node, reported)`: starts at 1 and walks up the parents, adding a level where `opensLevelFor` says so. It returns the level on reaching a restart point or the root, or `undefined` if an ancestor has already been reported.
- `create`: keeps a `reported` set. For each opener it skips `else if` nodes, computes the level, and reports when the level exceeds `max`.

## Relationships
- `scripts/eslint/index.ts` is a neighbor in the dependency graph. It is presumably where the rule is exposed or registered, but this file doesn't show that.
- `tests/unit/scripts/eslint/max-depth-through-closures.spec.ts` is the unit test for this rule.

## Notes
- Arrow functions and non-method function expressions neither add nor reset depth. Function declarations, class members and object-literal methods reset it.
- Only the first offending block is reported. Anything nested inside a reported block is skipped because the walk returns `undefined`.
- A condition, loop header or switch discriminant is counted at the outer level. Only the bodies, branches, cases, `catch` and `finally` sit one deeper.
