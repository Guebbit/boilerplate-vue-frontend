---
source: tests/unit/scripts/audit/test-candidates.spec.ts
source_sha256: 7aa044d882834a7ff2e1f87a7d41b7881ceee27adf1ffabf1cde39150c6a8b1e
context_sha256: 5cfa1b7de4446186375099714ca9e1b3af14e9ed48449322b53b54f352950a6f
generated_at: 2026-12-24T04:27:35.547849+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/scripts/audit/test-candidates.spec.ts

## Purpose
Unit tests for the ESLint flat config at `scripts/audit/test-honesty/eslint.candidates.config.ts`. That config flags test cases whose assertions are all weak, which is the one cut the audit's lint gate doesn't make. These tests lint small inline test snippets and check which ones the config reports.

## Key elements
- `linter`: an ESLint `Linter` created with `configType: 'flat'`, so it runs the config programmatically.
- `weakOnlyTests(code)`: lints a snippet under a dummy in-memory filename with the audit config. It returns the number of messages with `severity === 1` (warnings), which is the count of weak-only tests.
- `describe('test-honesty candidates config')` has three `it.each` tables:
  - **Real assertion present (expects 0):** a test with at least one strong assertion is not flagged, even next to weak ones. The examples are `toBeDefined()` plus `.id toBe(1)`, `rejects.toThrow('boom')` and `rejects.toEqual`, `exists()` plus `text() toBe(...)`, and a `.text()` `toContain`.
  - **Only weak assertions (expects 1):** the examples are `toBeDefined()`, `not.toThrow()` inside a `test(...)` call, `resolves.toBeTruthy()`, and `html()` `toMatchSnapshot()`.
  - **Only `exists()` assertions (expects 1):** the examples are `wrapper.exists()` `toBe(true)`, and `.find(...).exists()` `toBe(true)` combined with `exists()` `toBeTruthy()`.

## Relationships
- Imports the default export of `scripts/audit/test-honesty/eslint.candidates.config.ts` and tests it directly. It is the only module under test.

## Notes
- Findings are counted as severity 1, so the config reports weak-only tests as warnings, not errors.
- The weak-only cases include both `it` and `test` as test function names.
- A test counts as weak-only only when every assertion in it is weak. Adding one concrete assertion, such as a specific value or text match, clears it.
