---
source: knip.config.ts
source_sha256: 93d240f777a538176e8b70da849936da08535ec96b4f2f74db8826737ad72b20
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T07:36:24.049463+00:00
model: claude-code:claude-sonnet-5-5
---

# knip.config.ts

## Purpose
Configuration for [knip](https://knip.dev), which reports unused files, exports and dependencies by walking imports from entry points. It is read by the `code-shape` audit (see `scripts/audit/code-shape/SKILL.md`), not by a gate. Knip's output is a list of candidates for the audit to judge, not a verdict. The file only declares what knip cannot discover on its own.

## Key elements
- **`config` (default export, `KnipConfig`)**: the whole configuration.
- **`entry`**: extra entry points on top of those knip's plugins infer from `package.json`, vite and eslint:
  - `src/modules/*/index.ts`: module barrels. These are public surface and intentionally unused (`docs/understand/strategic-ddd.md` §5).
  - `src/modules/*/module.ts`: module manifests, loaded by the registry's glob rather than imported by name.
  - `tests/**/*.{ts,cy.ts}` and `scripts/**/*.ts`: specs and scripts run by their runners.
  - `vitest.config.mutation.ts`, `docs/.vitepress/config.mts` and `docs/.vitepress/theme/index.ts`: named by `package.json` scripts or VitePress conventions, which no plugin reads.
  - `src/modules/*/tests/lighthouse.ts`: Lighthouse budgets, loaded by the lighthouse runner.
  - `src/modules/*/tests/e2e/tasks.ts`: Cypress tasks, loaded by `scripts/e2e/module-tasks.ts`.
- **`ignore`**: `contracts/**` and `src/**/*.generated.ts`. Generated client and contracts are excluded, so knip reports only on hand-written code.

## Relationships
No graph neighbors. The file refers to other parts of the repo only through path globs and comments, not through imports. Its only import is the `KnipConfig` type from `knip`. The `code-shape` audit consumes knip's output.

## Notes
- Any file that is loaded by glob or by a runner, rather than imported, must be listed in `entry`. Otherwise knip reports it as unused.
- Module barrels (`index.ts`) are entries so that their deliberately unused exports are not flagged.
