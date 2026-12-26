---
source: scripts/e2e/cypress-spec-globs.ts
source_sha256: 28b67835ab99c986e74564246a959890c365d01d66b6dddc1da517687f7a9d8b
context_sha256: 5df1533ba63fcf39b355d1ecf7fff268b02a384764d01cc913a135eaa0eb452f
generated_at: 2026-12-24T23:25:32.181935+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/e2e/cypress-spec-globs.ts

## Purpose
Single source of truth for where Cypress specs live. Several consumers must agree on the spec set but can't import from each other's world, so they share these glob constants. A wrong glob fails silently. Cypress intersects `--spec` with `specPattern`, so a spec outside the pattern can't be run even when named explicitly. A glob that is too shallow schedules fewer specs than expected and the run still passes.

## Key elements
- `FUNCTIONAL_SPEC_GLOBS`: specs the default gate runs (`npm run test:e2e` and its serial and live siblings). It covers `tests/e2e/specs/**` and `src/modules/*/tests/e2e/**`. It excludes `*.antibot.cy.ts` everywhere, and `*.visual.cy.ts` in the module folders.
- `VISUAL_SPEC_GLOBS`: the pixel-diff suite, `src/modules/*/tests/e2e/**/*.visual.cy.ts`. It is deliberately outside `npm run complete`, because screenshots depend on the machine that recorded them. It is a report, not a gate.
- `ANTIBOT_SPEC_GLOBS`: `*.antibot.cy.ts` specs under both the central and module locations. They need a backend booted with a human-challenge provider.
- `ALL_SPEC_GLOBS`: the union of the three lists above. It matches only files ending in `.cy.ts`.

## Relationships
- `cypress.config.ts` uses the constants for `specPattern`, which is `ALL_SPEC_GLOBS`.
- `eslint.config.ts` uses them to decide which parser claims a file.
- `scripts/e2e/run-shards.ts` uses them for what the default gate schedules.
- `tests/unit/scripts/e2e/cypress-spec-globs.spec.ts` checks that the `--spec` strings in `package.json` (which can't import these constants) resolve to the same files as these globs.
- `print-live-shard.ts`, `touched-specs.ts` and `write-spec-seconds.ts` are graph neighbors, as are `live-shard.spec.ts` and `spec-durations.spec.ts`. The file content doesn't show how they use these constants.

## Notes
- Visual specs sit beside functional ones as `<name>.visual.cy.ts`, so each module owns its baselines. They are excluded by suffix, not by directory. Without the exclusion the gate would pick up screenshot comparisons, and a font update would look like an application regression.
- Antibot specs are kept out of the functional run because the challenge provider changes what every signup and login asks for. They run in their own shard against their own backend (`antibot-backend.ts`). That is one more shard in the demo run and one more entry in the nightly live matrix.
- `specPattern` must be the full union. A narrower pattern would make `test:e2e:visual`'s `--spec` match nothing.
- Only the `.cy.ts` suffix is matched. The repo is TypeScript-only and `lint` enforces that, so a JavaScript spec is treated as an anomaly.
- There are two homes on purpose. The cross-cutting suite lives centrally in `tests/e2e/specs`. Each domain's specs live inside the domain, so deleting the folder takes them with it.
