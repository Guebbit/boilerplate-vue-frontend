---
source: scripts/e2e/reset-command.ts
generated_at: 2026-12-15T05:15:37.267785+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/e2e/reset-command.ts

## Purpose
Turns the resolved `LIVE_RESET_COMMAND` into the shell command that `cy.restore(scenario)` actually runs. The command carries a `{scenario}` placeholder where the backend takes the scenario name as a positional argument. The other placeholders (`{backend}`, `{describeTo}`) are already filled in earlier by `scripts/pairing/paired-backend-path.ts`. The scenario is a per-call value, so it is filled in here at restore time.

## Key elements
- `SCENARIO_PLACEHOLDER` (exported const): the literal `'{scenario}'`.
- `SCENARIO_NAME` (private regex): `/^[\w-]+$/`. It lets through only the characters a registry key can hold, because the name is spliced into a shell command run by `cy.exec`.
- `withScenario(command, scenario?)`: returns the command to execute.
  - **No scenario:** every placeholder is removed and the result is trimmed, so the backend uses its own default scenario.
  - **Unsafe scenario name:** throws `restore: "<name>" is not a scenario name`.
  - **Scenario given but no placeholder in the command:** throws an error telling the user to add the placeholder.
  - **Otherwise:** every placeholder is replaced with the scenario name.

## Relationships
- `tests/support/e2e/commands.ts` is the e2e support file related to this module in the graph. It is the likely home of the `cy.restore()` command that this module's doc comments describe as its consumer.
- `tests/unit/scripts/e2e/reset-command.spec.ts` is the unit spec for this module.

## Notes
- The thrown error for a missing placeholder is deliberate. Running the reset anyway would silently reseed the default scenario, and the spec would then assert against the wrong rows.
- The name check runs before the placeholder check, so an unsafe name is rejected even when the command has no placeholder.
- The replacement uses a function (`() => scenario`) rather than a string. This stops `$` patterns in the replacement from being interpreted. The name regex already excludes `$`, so this is a second layer of protection.
- `replaceAll` handles several `{scenario}` occurrences in one command.
