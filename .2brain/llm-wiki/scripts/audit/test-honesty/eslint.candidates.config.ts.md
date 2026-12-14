---
source: scripts/audit/test-honesty/eslint.candidates.config.ts
source_sha256: 82ee66e6215262de31ccdf511c6f2fda91c29e65c3c762f70a4dcc4bd0bcacec
context_sha256: eadac567d1ea06e1484d40ed9f49d99bbf6497878dcda9ceebee80e81eec1f27
generated_at: 2026-12-14T07:40:29.885726+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/audit/test-honesty/eslint.candidates.config.ts

## Purpose
A report-only ESLint config for the `test-honesty` audit. It lists every `it`/`test` whose assertions are all weak, meaning they pass for almost any value. It is not part of the lint gate. It is run only by `npm run audit:test-candidates`. The output is a candidate list, not a verdict.

## Key elements
- `WEAK_ONLY_SELECTOR` (exported): an esquery selector that matches an `it(...)`/`test(...)` call that:
  - contains at least one weak assertion (a weak matcher call, or a matcher over an `.exists()` call), and
  - contains no strong assertion.
- `WEAK_MATCHERS` (internal): the weak matcher names are `BeDefined`, `BeTruthy`, `BeInstanceOf`, `BeNull`, `BeUndefined`, `Throw`, `MatchSnapshot` and `MatchInlineSnapshot`.
- `WEAK_CALL` (internal): matches a `toXxx` call from the weak list.
- `EXISTS_CALL` (internal): matches a `toXxx` call wrapping `.exists()`. In Vue Test Utils, `expect(wrapper.exists()).toBe(true)` looks strong but only checks that something mounted.
- `STRONG_CALL` (internal): matches a `toXxx` call that is neither weak nor over `.exists()`.
- `candidatesConfig` (default export): a `Linter.Config[]` that applies to `**/*.ts` and uses the `typescript-eslint` `parser`. It enables `no-restricted-syntax` at `warn` with `WEAK_ONLY_SELECTOR` and the message "every assertion in this test is weak".

## Relationships
- `tests/unit/scripts/audit/test-candidates.spec.ts` is the neighboring unit test for this audit. It is the only graph neighbor listed, and the file content does not show how it uses this config.

## Notes
- Known false positives, accepted for a candidate list:
  - A helper that asserts internally is not counted as strong.
  - Cypress `cy.*` assertions are not counted as strong.
- The two snapshot matchers are treated as weak because they pin a whole render without checking any one behaviour.
- The gate's own rules refuse a conditional, a missing and a duplicate-titled `expect`, so this config covers a different concern and is kept separate from the gate.
