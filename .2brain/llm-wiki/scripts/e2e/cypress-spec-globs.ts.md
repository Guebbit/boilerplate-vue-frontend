---
source: scripts/e2e/cypress-spec-globs.ts
generated_at: 2026-12-15T05:15:00.392914+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/e2e/cypress-spec-globs.ts

## Purpose
Single source of truth for where Cypress spec files live. Several tools must agree on the set of specs, and a mismatch fails silently: Cypress intersects `--spec` with `specPattern`, so a spec outside the pattern can't be run even when named explicitly. A glob that is too shallow quietly schedules fewer specs while the run stays green. This file defines the globs once.

## Key elements
- `FUNCTIONAL_SPEC_GLOBS`: the specs the default gate runs (`npm run test:e2e` and its serial and live siblings). It covers `tests/e2e/specs/**` and `src/modules/*/tests/e2e/**`, and excludes antibot specs everywhere. In module folders it also excludes visual specs.
- `VISUAL_SPEC_GLOBS`: `src/modules/*/tests/e2e/**/*.visual.cy.ts`, the pixel-diff suite. It sits outside `npm run complete` because screenshots depend on the machine that recorded them, so it is a report rather than a gate.
- `ANTIBOT_SPEC_GLOBS`: `*.antibot.cy.ts` specs under both the central and module locations. They need a backend booted with a human-challenge provider.
- `ALL_SPEC_GLOBS`: the union of the three lists above. It is what `specPattern` should use.

## Relationships
- `cypress.config.ts` uses these constants for `specPattern`.
- `eslint.config.ts` uses them to decide which parser claims a spec file.
- `scripts/e2e/run-shards.ts` uses them to decide what the default gate schedules.
- `tests/unit/scripts/e2e/cypress-spec-globs.spec.ts` checks that the `--spec` strings in `package.json` resolve to the same files. `package.json` can't import anything, so this is how it stays in sync.
- `print-live-shard.ts` and `write-spec-seconds.ts` are graph neighbors, as are the `live-shard` and `spec-durations` unit specs. The file's comments don't describe how they use these globs.

## Notes
- Visual specs sit beside functional ones (`<name>.visual.cy.ts`) so each module owns its baselines. They are therefore excluded by suffix rather than by directory.
- Antibot specs are kept out of the functional run because the provider changes what every signup and login asks for. They run in their own shard against their own backend (`antibot-backend.ts`).
- `ALL_SPEC_GLOBS` must stay the full union. A narrower `specPattern` would make `test:e2e:visual`'s `--spec` match nothing.
- Only TypeScript Cypress specs are matched. The repo is TypeScript-only and `lint` enforces that, so a JavaScript spec is treated as an anomaly to fail on rather than something to support.
