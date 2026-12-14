---
source: tests/unit/scripts/e2e/reset-command.spec.ts
source_sha256: b319396c5df58b101fa5ffd9a416dcabca8e1f51f651e1c6dc7ec0dbda69fdbc
context_sha256: 3af6d203e79587e3384b0b92f9c9f4dcdc7684b63c7129d8ab75a9d7bb9c9954
generated_at: 2026-12-14T09:18:57.872012+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/scripts/e2e/reset-command.spec.ts

## Purpose
Vitest unit tests for `withScenario` from `scripts/e2e/reset-command.ts`, which builds the shell command that `cy.restore(scenario)` runs on the live profile. The tests guard against a silent failure: a named scenario paired with a reset command that cannot accept it would reseed the default scenario, and the spec would then assert against the wrong rows.

## Key elements
- `COMMAND` — a fixture reset command containing a `{scenario}` placeholder (`npm run host -- scenario:apply:reset -- {scenario} --describe-to=...`).
- `describe('withScenario')` — five cases:
  - A named scenario (`'blank'`) is substituted where the placeholder is.
  - With no scenario, the placeholder is replaced by nothing, so the backend uses its default. The result keeps a double space (`-- ` followed by ` --describe-to`).
  - A named scenario with a command that has no placeholder throws an error matching `/no \{scenario\} placeholder/`.
  - An unnamed restore with a placeholder-less command is accepted and returned unchanged.
  - A name that could break out of the shell command (`'shop; rm -rf /'`) throws an error matching `/not a scenario name/`.

## Relationships
- Imports and exercises `withScenario` from `scripts/e2e/reset-command.ts`, which is the only module under test. It does not run the command, only checks the string `withScenario` returns or the error it throws.

## Notes
- The exact-string assertion for the unnamed case depends on the double space left by the empty substitution.
- The last test covers shell-injection safety: scenario names are validated before being placed into the command.
