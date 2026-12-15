---
source: tests/unit/scripts/e2e/reset-command.spec.ts
source_sha256: b319396c5df58b101fa5ffd9a416dcabca8e1f51f651e1c6dc7ec0dbda69fdbc
context_sha256: 3af6d203e79587e3384b0b92f9c9f4dcdc7684b63c7129d8ab75a9d7bb9c9954
generated_at: 2026-12-14T12:34:58.639167+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/scripts/e2e/reset-command.spec.ts

## Purpose
Vitest unit spec for `withScenario` from `scripts/e2e/reset-command.ts`, the helper that builds the reset command `cy.restore(scenario)` runs on the live profile. It guards against the silent failure where a named scenario is requested but the reset command can't take it. That would reseed the default and let the spec assert against the wrong rows.

## Key elements
- `COMMAND`: a sample reset command containing a `{scenario}` placeholder (`npm run host -- scenario:apply:reset -- {scenario} --describe-to=...`).
- `describe('withScenario')` covers five cases:
  - A named scenario replaces the placeholder.
  - With no scenario, the placeholder is replaced by an empty string. The result keeps a double space (`-- ` followed by ` --describe-to`), so the backend uses its default.
  - A named scenario with a command that has no placeholder throws an error matching `/no \{scenario\} placeholder/`.
  - An unnamed call with a placeholder-less command returns the command unchanged.
  - A scenario name that could break out of the shell command (e.g. `'shop; rm -rf /'`) throws an error matching `/not a scenario name/`.

## Relationships
- Imports `withScenario` from `scripts/e2e/reset-command.ts`, the only module under test. The spec checks its output strings and thrown errors, and mocks nothing.

## Notes
- The unnamed case asserts the exact string, including the double space left where the placeholder was removed.
- The last test is a shell-injection guard. Scenario names are validated before they are interpolated into a shell command.
