---
source: scripts/e2e/reset-command.ts
source_sha256: 950d88165effecdb1f0960ef93542e6f79a75549e9e8da9b6d7018e8292416b1
context_sha256: 3a0f31dbac8103b77572eb1a05b97b4bc21b71f2a0cedebef695e9e32fb71246
generated_at: 2026-12-24T04:14:34.110033+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/e2e/reset-command.ts

## Purpose
Turns the resolved `LIVE_RESET_COMMAND` into the command that `cy.restore(scenario)` actually executes. The command carries a `{scenario}` placeholder where the backend takes the scenario name as a positional argument. `{backend}` and `{describeTo}` are already filled in earlier, and the scenario is a per-call value, so it is filled in here at restore time.

## Key elements
- `SCENARIO_PLACEHOLDER` (exported): the literal string `'{scenario}'`.
- `SCENARIO_NAME` (private): the regex `/^[\w-]+$/`. It restricts scenario names to word characters and hyphens, because the name is spliced into a shell command run by `cy.exec`.
- `withScenario(command, scenario?)` (exported): returns the command to execute.
  - With no scenario, it removes every placeholder and trims the result, so the backend uses its default scenario.
  - If the scenario fails the name regex, it throws `restore: "<name>" is not a scenario name`.
  - If a scenario is named but the command has no placeholder, it throws an error telling the user to add `{scenario}` where the backend takes the scenario name.
  - Otherwise it replaces every placeholder with the scenario. The replacement is a function, so the scenario text is inserted literally, with no `$` pattern interpretation.

## Relationships
- `tests/support/e2e/commands.ts` is a graph neighbor. This file imports nothing and shows no reference to it, so any link is inferred from the header's description of how the command is used at restore time.
- `tests/unit/scripts/e2e/reset-command.spec.ts` is the unit spec for this module.

## Notes
- A named scenario with no placeholder throws on purpose. Running the reset anyway would silently reseed the default scenario, and the spec would assert against the wrong rows.
- The name validation is a shell-injection guard, not just a format check.
