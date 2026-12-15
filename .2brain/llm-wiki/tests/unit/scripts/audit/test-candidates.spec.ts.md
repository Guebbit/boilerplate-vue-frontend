---
source: tests/unit/scripts/audit/test-candidates.spec.ts
generated_at: 2026-12-15T05:38:16.614070+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/scripts/audit/test-candidates.spec.ts

## Purpose
Unit tests for the audit's ESLint "candidates" config. That config flags tests whose assertions are all weak, which the lint gate does not otherwise catch. The spec lints small inline test snippets with the config and checks how many weak-only tests get flagged.

## Key elements
- `linter`: an ESLint `Linter` in flat-config mode (`configType: 'flat'`).
- `weakOnlyTests(code)`: lints a snippet using `candidatesConfig`, passing a placeholder filename of `sample.spec.ts` (a string given to the linter, not a real file). It returns the number of messages with severity `1` (warnings), which is the count of weak-only tests.
- Three `it.each` tables, each running against inline snippets:
  - **Real assertion present:** expects 0 warnings. Examples are `toBeDefined` next to `toBe(1)`, `rejects.toThrow`/`rejects.toEqual`, and `exists()` next to a `text()` check.
  - **Only weak assertions:** expects 1 warning. Examples are a lone `toBeDefined`, `not.toThrow`, `resolves.toBeTruthy`, and `toMatchSnapshot`. One snippet uses `test(...)` instead of `it(...)`.
  - **Only `exists()` assertions:** expects 1 warning. Examples are `wrapper.exists()` with `toBe(true)`, and `find('.row').exists()` plus `exists()` with `toBeTruthy()`.

## Relationships
- Imports the default export of `scripts/audit/test-honesty/eslint.candidates.config.ts` and uses it as the flat config under test. This is the only dependency in the audit code.

## Notes
- The warning count is the only thing checked, not message text or rule IDs. A flagged test is therefore one warning, and the test relies on the config reporting at warning severity.
- Mixed cases show that a single non-weak assertion, such as `toBe(1)` or `text()` compared to a value, exempts the whole test.
