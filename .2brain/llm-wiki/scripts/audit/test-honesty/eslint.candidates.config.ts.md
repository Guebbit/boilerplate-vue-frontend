---
source: scripts/audit/test-honesty/eslint.candidates.config.ts
source_sha256: 82ee66e6215262de31ccdf511c6f2fda91c29e65c3c762f70a4dcc4bd0bcacec
context_sha256: eadac567d1ea06e1484d40ed9f49d99bbf6497878dcda9ceebee80e81eec1f27
generated_at: 2026-12-14T09:28:32.149921+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/audit/test-honesty/eslint.candidates.config.ts

## Purpose
A report-only ESLint config for the `test-honesty` audit. It flags every `it(...)`/`test(...)` whose assertions are all weak, meaning matchers that pass for almost any value. It is not part of the lint gate and runs only via `npm run audit:test-candidates`. The gate's own rules refuse a conditional, a missing and a duplicate-titled `expect`.

## Key elements
- `WEAK_ONLY_SELECTOR` (exported): an esquery selector that matches an `it`/`test` call that has at least one weak assertion and no strong one.
- `WEAK_MATCHERS` (internal): the weak matcher names. They are `BeDefined`, `BeTruthy`, `BeInstanceOf`, `BeNull`, `BeUndefined`, `Throw`, `MatchSnapshot` and `MatchInlineSnapshot`. The snapshot matchers are included because they pin a whole render rather than check one behaviour.
- `WEAK_CALL` (internal): a `toXxx` matcher call from the weak list.
- `EXISTS_CALL` (internal): a `toXxx` call over an `.exists()` read. For example, `expect(wrapper.exists()).toBe(true)` looks strong but only checks that something mounted.
- `STRONG_CALL` (internal): a `toXxx` call that is neither in the weak list nor over `.exists()`.
- `candidatesConfig` (default export): a `Linter.Config[]` that applies to `**/*.ts` and uses the `typescript-eslint` parser. It enables `no-restricted-syntax` at `warn` with the selector and the message "every assertion in this test is weak".

## Relationships
- `tests/unit/scripts/audit/test-candidates.spec.ts` is the neighbor test file for this audit's candidate selection.

## Notes
- The selector has known false positives, which are acceptable for a candidate list. An asserting helper and Cypress `cy.*` assertions do not count as strong.
- The weak and strong matching is done by name on the matcher call (`callee.property.name`), not by the type of the value being checked.
