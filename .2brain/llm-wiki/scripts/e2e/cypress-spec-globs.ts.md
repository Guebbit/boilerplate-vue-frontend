---
source: scripts/e2e/cypress-spec-globs.ts
generated_at: 2026-12-14T07:46:58.357225+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/e2e/cypress-spec-globs.ts

## Purpose
Single source of truth for where Cypress specs live. It exports glob arrays that every consumer needing to agree on the spec set reads. A glob that is wrong fails silently: Cypress intersects `--spec` with `specPattern`, so a spec outside the pattern can't be run even when named explicitly. A glob that is too shallow just schedules fewer specs while the run stays green.

## Key elements
- `FUNCTIONAL_SPEC_GLOBS`: the specs the default gate runs (`npm run test:e2e` and its serial and live siblings). It covers `tests/e2e/specs/**` and `src/modules/*/tests/e2e/**`. It excludes `*.antibot.cy.ts`, and in modules also `*.visual.cy.ts`.
- `VISUAL_SPEC_GLOBS`: `src/modules/*/tests/e2e/**/*.visual.cy.ts`. This is the pixel-diff suite. It is a report, not a gate, and sits outside `npm run complete`.
- `ANTIBOT_SPEC_GLOBS`: `*.antibot.cy.ts` specs, both central and per-module. They need a backend booted with a human-challenge provider (`antibot-backend.ts`), so they run in their own shard.
- `ALL_SPEC_GLOBS`: the union of the three arrays above. This is what `specPattern` uses. A narrower pattern would make `test:e2e:visual`'s `--spec` match nothing.

## Relationships
- `cypress.config.ts`: reads these constants for `specPattern`, using `ALL_SPEC_GLOBS`.
- `eslint.config.ts`: reads them to decide which parser claims a file.
- `scripts/e2e/run-shards.ts`: reads them to decide what the default gate schedules.
- `tests/unit/scripts/e2e/cypress-spec-globs.spec.ts`: asserts that the `--spec` strings in `package.json` resolve to the same files as these constants. `package.json` can't import them, so it is checked this way instead.
- `scripts/e2e/print-live-shard.ts` and `scripts/e2e/write-spec-seconds.ts`, plus the `live-shard` and `spec-durations` unit specs, are graph neighbors. Their direct use of these globs isn't visible in this file.

## Notes
- Visual specs sit beside the functional ones (`<name>.visual.cy.ts`), so they are excluded by suffix rather than by directory. Otherwise the gate would pick up screenshot comparisons, and a font update would look like an application regression.
- Only the TypeScript spec suffix is matched. The repo is TypeScript-only and `lint` enforces that, so a JavaScript spec file is meant to fail rather than be supported.
- There are two homes on purpose: a central cross-cutting suite, and per-domain specs inside each module so deleting a module's folder takes its specs with it.
- Adding a new spec category means updating `ALL_SPEC_GLOBS` too, or Cypress will refuse to run those specs.
