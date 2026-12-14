---
source: scripts/e2e/reset-command.ts
generated_at: 2026-12-14T07:49:02.884563+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/e2e/reset-command.ts

## Purpose
Turns the `LIVE_RESET_COMMAND` template into the concrete shell command that `cy.restore(scenario)` runs. The command carries a `{scenario}` placeholder where the backend takes the scenario name as a positional argument. `{backend}` and `{describeTo}` are already filled in earlier by `scripts/pairing/paired-backend-path.ts`. The scenario varies per call, so this file fills it in at restore time.

## Key elements
- `SCENARIO_PLACEHOLDER` (`'{scenario}'`): exported constant for the placeholder string a reset command carries.
- `SCENARIO_NAME` (private): regex `/^[\w-]+$/`. A scenario name is spliced into a shell command (`cy.exec` runs it), so only word characters and hyphens are allowed.
- `withScenario(command, scenario?)`: returns the command to execute.
  - No scenario: every placeholder is removed and the result is trimmed, so the backend uses its own default scenario.
  - Scenario given: it must match `SCENARIO_NAME`, and the command must contain the placeholder. Every placeholder is then replaced with the name.
  - Throws an `Error` if the name is unsafe, or if a scenario is named but the command has no placeholder.

## Relationships
- `tests/support/e2e/commands.ts` is the related support file for the Cypress commands. This file's header says the command `withScenario` produces is the one that `cy.restore(scenario)` runs.
- `tests/unit/scripts/e2e/reset-command.spec.ts` is the unit spec for this module.

## Notes
- A named scenario with a placeholder-less command throws on purpose. Running the reset anyway would silently reseed the default scenario, and the spec would assert against the wrong rows.
- The replacement uses a function (`() => scenario`) so that special `$` replacement patterns in the name are not interpreted. The name regex already excludes `$`.
- Validation runs before the placeholder check, so an unsafe name always fails with the "is not a scenario name" error.
