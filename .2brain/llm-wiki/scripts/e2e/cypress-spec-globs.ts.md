---
source: scripts/e2e/cypress-spec-globs.ts
generated_at: 2026-12-19T06:01:42.674957+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/e2e/cypress-spec-globs.ts

## Purpose
Single source of truth for where Cypress specs live. The spec set is needed in several places that can't import from each other, and a wrong glob fails silently: a spec outside `specPattern` can't be run even when named with `--spec`, and a glob that is too shallow schedules fewer specs while the run still passes. The file defines the globs once, as constants.

## Key elements
- `FUNCTIONAL_SPEC_GLOBS`: the specs the default gate runs (`npm run test:e2e` and its serial and live siblings). It covers `tests/e2e/specs/**` and `src/modules/*/tests/e2e/**`. It excludes `*.antibot.cy.ts` everywhere, and `*.visual.cy.ts` in module folders.
- `VISUAL_SPEC_GLOBS`: `src/modules/*/tests/e2e/**/*.visual.cy.ts`. This is the pixel-diff suite. It sits outside `npm run complete` because screenshots depend on the machine that recorded them, so it is a report, not a gate.
- `ANTIBOT_SPEC_GLOBS`: `*.antibot.cy.ts` specs in both the central and module locations. They need a backend booted with a human-challenge provider (`antibot-backend.ts`), so they run in their own shard.
- `ALL_SPEC_GLOBS`: the union of the three lists above. `specPattern` uses this one, not the functional half, so that `test:e2e:visual`'s `--spec` still matches.

## Relationships
- `cypress.config.ts`, `eslint.config.ts` and `scripts/e2e/run-shards.ts` are named in the header as consumers of these constants. Cypress uses them for `specPattern`, ESLint for deciding which parser claims a file, and `run-shards.ts` for what the default gate schedules.
- The `--spec` strings in `package.json` can't import the constants. `tests/unit/scripts/e2e/cypress-spec-globs.spec.ts` checks that they resolve to the same files.
- `print-live-shard.ts`, `touched-specs.ts` and `write-spec-seconds.ts` are graph neighbors of this file, as are `live-shard.spec.ts` and `spec-durations.spec.ts`. The file itself doesn't say how they use it.

## Notes
- Visual specs live next to the functional ones (`<name>.visual.cy.ts`), so they are excluded by suffix and not by directory. Without that exclusion the gate would pick up screenshot comparisons, and a font update would look like an application regression.
- Only TypeScript specs ending in `.cy.ts` are matched. The repo is TypeScript-only and `lint` enforces that, so a `.cy.js` file is meant to fail rather than be supported.
- Specs live in two places on purpose: cross-cutting specs in `tests/e2e/specs`, and each domain's specs inside its module, so deleting the module removes its specs too.
- Cypress intersects `--spec` with `specPattern`, so any new category of spec must also be added to `ALL_SPEC_GLOBS`.
