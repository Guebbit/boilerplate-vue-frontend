---
source: scripts/e2e/reset-command.ts
generated_at: 2026-12-19T04:24:24.979395+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/e2e/reset-command.ts

## Purpose
Turns the `LIVE_RESET_COMMAND` template into the concrete shell command that gets run to restore a scenario. The command carries a `{scenario}` placeholder where the backend takes the scenario name as a positional argument. `{backend}` and `{describeTo}` are already filled in earlier, so the scenario, which varies per call, is filled in here at restore time.

## Key elements
- `SCENARIO_PLACEHOLDER` (exported): the literal `'{scenario}'` token a reset command carries.
- `SCENARIO_NAME` (private): the regex `/^[\w-]+$/`. It limits scenario names to word characters and hyphens, because the name is spliced into a shell command run by `cy.exec`.
- `withScenario(command, scenario?)` (exported): returns the command to execute.
  - **No scenario:** every placeholder is removed and the result is trimmed, so the backend uses its own default scenario.
  - **Scenario given:**
    - It throws if the name fails the regex.
    - It throws if the command has no placeholder. Running the reset anyway would silently seed the default scenario, and the spec would assert against the wrong rows.
    - Otherwise it replaces all placeholders with the name. The replacement is passed as a function, so `$` sequences in the name are not interpreted.

## Relationships
- `tests/support/e2e/commands.ts`: the Cypress support commands. The header comment says this file produces the command that `cy.restore(scenario)` runs, so the restore command is the consumer of `withScenario`.
- `tests/unit/scripts/e2e/reset-command.spec.ts`: the unit spec for this module.

## Notes
- Validation runs before the placeholder check, so an unsafe name is rejected whatever the command contains.
- An `undefined` scenario is the only way to get the default behavior. An empty string fails the regex and throws.
