---
source: scripts/e2e/cypress-spec-globs.ts
generated_at: 2026-12-14T09:34:35.832323+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/e2e/cypress-spec-globs.ts

## Purpose
Single definition of where Cypress specs live, shared by everything that must agree on it. A glob that is too shallow or outside `specPattern` fails silently (Cypress intersects `--spec` with `specPattern`), so the sets are centralized here. Specs live in two homes: the cross-cutting suite under `tests/e2e/specs` and per-domain specs under `src/modules/*/tests/e2e`, so deleting a module takes its specs with it.

## Key elements
- `FUNCTIONAL_SPEC_GLOBS` — specs run by the default gate (`npm run test:e2e` and its serial and live siblings). Excludes `*.antibot.cy.ts` everywhere and `*.visual.cy.ts` in module folders.
- `VISUAL_SPEC_GLOBS` — `src/modules/*/tests/e2e/**/*.visual.cy.ts`. A pixel-diff report suite kept outside `npm run complete`, since screenshots depend on the recording machine.
- `ANTIBOT_SPEC_GLOBS` — `*.antibot.cy.ts` specs that need a backend booted with a human-challenge provider. They run in their own shard against `antibot-backend.ts`.
- `ALL_SPEC_GLOBS` — the union of the three; used as Cypress `specPattern`. A narrower pattern would make the visual `--spec` match nothing.

## Relationships
- `cypress.config.ts` reads these constants for `specPattern`.
- `eslint.config.ts` reads them to decide which parser claims a file.
- `scripts/e2e/run-shards.ts` reads them to decide what the default gate schedules.
- `tests/unit/scripts/e2e/cypress-spec-globs.spec.ts` asserts that the `--spec` strings in `package.json` (which cannot import these constants) resolve to the same files.
- `print-live-shard.ts` and `write-spec-seconds.ts` are graph neighbors, as are `live-shard.spec.ts` and `spec-durations.spec.ts`. The file itself doesn't show how they use these globs.

## Notes
- Visual specs sit beside functional ones, so they are excluded by filename suffix, not by directory. Otherwise the gate would pick up screenshot comparisons, and a font update would look like an app regression.
- Only the `.cy.ts` suffix is matched. The repo is TypeScript-only and `lint` enforces that, so a `.cy.js` file is meant to fail rather than be supported.
