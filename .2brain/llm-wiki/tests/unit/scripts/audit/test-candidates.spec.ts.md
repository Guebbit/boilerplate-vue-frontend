---
source: tests/unit/scripts/audit/test-candidates.spec.ts
generated_at: 2026-12-14T12:30:20.956987+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/scripts/audit/test-candidates.spec.ts

## Purpose
Unit tests for the ESLint flat config in `scripts/audit/test-honesty/eslint.candidates.config.ts`. That config flags tests whose assertions are all weak, which the audit's lint gate does not otherwise catch. The spec runs the config against small inline test snippets to check which ones it reports.

## Key elements
- `linter`: an ESLint `Linter` created with `configType: 'flat'`.
- `weakOnlyTests(code)`: lints a snippet using the imported candidates config, under the virtual filename `sample.spec.ts` (a name passed to `Linter#verify`, not a real file). It returns the number of messages with severity `1` (warnings), which counts as the number of weak-only tests.
- Three `it.each` groups inside `describe('test-honesty candidates config')`:
  - **Real assertion present** (expects 0): the test has at least one real assertion alongside weak ones. Examples are `toBeDefined` plus `toBe(1)`, `rejects.toThrow` and `rejects.toEqual`, `exists()` plus `text()` compared with `toBe`, and `.find().text()` with `toContain`.
  - **Only weak assertions** (expects 1): examples are a lone `toBeDefined()`, `not.toThrow()` (under `test(...)` rather than `it`), `resolves.toBeTruthy()`, and `html()` with `toMatchSnapshot()`.
  - **Only `exists()` assertions** (expects 1): `exists()` checked with `toBe(true)` or `toBeTruthy()`, including a call on a `find(...)` result.

## Relationships
- Imports the default export of `scripts/audit/test-honesty/eslint.candidates.config.ts` and passes it to `Linter#verify`. That config is the only code under test.

## Notes
- Only warnings (severity 1) are counted. Other messages, such as parse errors, are not counted.
- In the "real assertion" cases, a weak assertion such as `toBeDefined()` or `exists()` does not make a test a candidate when a stronger assertion sits next to it.
- `exists()` is only treated as strong when it is combined with another real assertion. The 0 case `expect(w.exists()).toBe(true); expect(w.text()).toBe('Total 12')` shows this.
