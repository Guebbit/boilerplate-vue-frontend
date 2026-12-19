---
source: scripts/e2e/cypress-spec-globs.ts
generated_at: 2026-12-19T04:23:58.608274+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/e2e/cypress-spec-globs.ts

## Purpose
Single source of truth for where Cypress specs live. The spec set is needed in several places that can't share a world, and a wrong glob fails silently. Cypress intersects `--spec` with `specPattern`, so specs outside the pattern can't run even when named, and a glob that is too shallow quietly schedules fewer specs while the run stays green. Specs live in two homes: the cross-cutting suite in `tests/e2e/specs`, and domain specs under `src/modules/*/tests/e2e`, so deleting a module removes its specs too.

## Key elements
- `FUNCTIONAL_SPEC_GLOBS`: the specs the default gate runs (`npm run test:e2e` and its serial and live siblings). It excludes `*.antibot.cy.ts` everywhere. In module folders it also excludes `*.visual.cy.ts`, so modules can keep their own screenshot baselines beside the functional specs.
- `VISUAL_SPEC_GLOBS`: `src/modules/*/tests/e2e/**/*.visual.cy.ts`. This is the pixel-diff suite. It sits outside `npm run complete` because a screenshot depends on the machine that recorded it, so it is a report rather than a gate.
- `ANTIBOT_SPEC_GLOBS`: `*.antibot.cy.ts` specs under both homes. These need a backend booted with a human-challenge provider (`antibot-backend.ts`), so they run in their own shard. That is one more shard in the demo run and one more entry in the nightly live matrix.
- `ALL_SPEC_GLOBS`: the union of the three lists. It is the value for Cypress `specPattern`. A narrower pattern would make `test:e2e:visual`'s `--spec` match nothing. It matches only the `.cy.ts` suffix, because the repo is TypeScript-only and lint enforces that.

## Relationships
- `cypress.config.ts`, `eslint.config.ts` and `scripts/e2e/run-shards.ts` read these constants. Cypress uses them for `specPattern`, ESLint to decide which parser claims a file, and `run-shards` for what the default gate schedules.
- The `--spec` arguments in `package.json` can't import anything, so they are not generated from these constants. The unit spec `tests/unit/scripts/e2e/cypress-spec-globs.spec.ts` asserts that they resolve to the same files.
- `scripts/e2e/print-live-shard.ts`, `touched-specs.ts` and `write-spec-seconds.ts` are graph neighbors. Their specific use of these constants isn't visible in this file.
- `live-shard.spec.ts` and `spec-durations.spec.ts` are also neighbors. Their specific use isn't visible in this file.

## Notes
- Visual specs are excluded by filename suffix, not by directory. Without the exclusion the gate would pick up a dozen screenshot comparisons, and a font update would look like an application regression.
- Adding a new spec category means updating `ALL_SPEC_GLOBS`. Otherwise it falls outside `specPattern` and can't be run at all.
