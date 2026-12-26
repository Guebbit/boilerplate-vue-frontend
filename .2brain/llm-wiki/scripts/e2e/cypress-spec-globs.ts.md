---
source: scripts/e2e/cypress-spec-globs.ts
source_sha256: 28b67835ab99c986e74564246a959890c365d01d66b6dddc1da517687f7a9d8b
context_sha256: 5df1533ba63fcf39b355d1ecf7fff268b02a384764d01cc913a135eaa0eb452f
generated_at: 2026-12-24T23:15:35.074924+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/e2e/cypress-spec-globs.ts

## Purpose
Single definition of where the Cypress specs live, so every consumer that must agree about the spec set reads the same constants. A wrong glob fails silently: Cypress intersects `--spec` with `specPattern`, so a spec outside the pattern can't be run even when named explicitly. A glob that is too shallow just schedules fewer specs under a green run.

## Key elements
- `FUNCTIONAL_SPEC_GLOBS`: the specs the default gate runs (`npm run test:e2e` and its serial and live siblings). It covers `tests/e2e/specs/**` and `src/modules/*/tests/e2e/**`, and excludes `*.antibot.cy.ts`. In module folders it also excludes `*.visual.cy.ts`.
- `VISUAL_SPEC_GLOBS`: the pixel-diff specs (`src/modules/*/tests/e2e/**/*.visual.cy.ts`). They sit outside `npm run complete` because a screenshot depends on the machine that recorded it, so they are a report rather than a gate.
- `ANTIBOT_SPEC_GLOBS`: specs (`*.antibot.cy.ts`) that need a backend booted with a human-challenge provider. They are found both centrally and in modules.
- `ALL_SPEC_GLOBS`: the union of the three lists above, used as Cypress's `specPattern`.

## Relationships
- `cypress.config.ts` uses the constants for `specPattern`.
- `eslint.config.ts` uses them to decide which parser claims a file.
- `scripts/e2e/run-shards.ts` uses them to decide what the default gate schedules.
- `tests/unit/scripts/e2e/cypress-spec-globs.spec.ts` asserts that the `--spec` strings in `package.json` (which can't import anything) resolve to the same files as these constants.
- `print-live-shard.ts`, `touched-specs.ts` and `write-spec-seconds.ts` are graph neighbors of this file. The `live-shard.spec.ts` and `spec-durations.spec.ts` unit specs are also neighbors. The file content doesn't show how any of them use it.

## Notes
- Visual specs sit beside the functional ones (`<name>.visual.cy.ts`) so each module owns its baselines. That is why they are excluded by suffix rather than by directory. Without the exclusion the gate would pick up screenshot comparisons, and a font update would look like an app regression.
- Antibot specs are kept out of the functional run because the provider changes what every signup and login asks for. They run in their own shard against their own backend (`antibot-backend.ts`): one more shard in the demo run and one more entry in the nightly live matrix.
- `specPattern` must be the full union. A narrower pattern would make `test:e2e:visual`'s own `--spec` match nothing.
- Only the Cypress TypeScript suffix is matched. The repo is TypeScript-only and lint enforces that, so a JavaScript spec is meant to fail rather than be supported.
- Specs live in two places on purpose: the cross-cutting suite is central, and each domain's specs sit inside the domain so deleting the folder removes them.
