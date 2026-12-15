---
source: scripts/e2e/reset-command.ts
source_sha256: 950d88165effecdb1f0960ef93542e6f79a75549e9e8da9b6d7018e8292416b1
context_sha256: 3a0f31dbac8103b77572eb1a05b97b4bc21b71f2a0cedebef695e9e32fb71246
generated_at: 2026-12-14T09:36:41.649738+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/e2e/reset-command.ts

## Purpose
Turns the `LIVE_RESET_COMMAND` template into the concrete command to run for a scenario restore. The command carries a `{scenario}` placeholder where the backend expects the scenario name as a positional argument. `{backend}` and `{describeTo}` are filled in earlier, so the scenario, which varies per call, is substituted here at restore time.

## Key elements
- `SCENARIO_PLACEHOLDER` — exported constant `'{scenario}'`, the marker a reset command uses for the scenario name.
- `withScenario(command, scenario?)` — returns the command to execute:
  - No scenario: every placeholder is replaced with an empty string and the result is trimmed, so the backend uses its default scenario.
  - Scenario given: it must match `/^[\w-]+$/`, otherwise it throws `restore: "<name>" is not a scenario name`.
  - Scenario given but the command has no placeholder: it throws, with a message telling the user to add the placeholder.
  - Otherwise every placeholder is replaced with the scenario name.

## Relationships
- `tests/support/e2e/commands.ts` — the Cypress support commands file; per the doc comment, the resolved command is the one that `restore` runs.
- `tests/unit/scripts/e2e/reset-command.spec.ts` — the unit spec for this module.

## Notes
- The name check is a shell-injection guard. The scenario is spliced into a shell command, so only word characters and hyphens are allowed.
- Throwing when a scenario is named but there is no placeholder is deliberate. Running the reset anyway would silently reseed the default scenario, and the spec would assert against the wrong rows.
- The scenario is inserted using a replacer function (`() => scenario`), so `$` sequences in the name cannot be interpreted as replacement patterns.
- Without a scenario, the validation and placeholder-presence checks are skipped.
