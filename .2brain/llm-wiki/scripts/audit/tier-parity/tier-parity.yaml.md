---
source: scripts/audit/tier-parity/tier-parity.yaml
generated_at: 2026-12-15T05:13:36.349892+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/audit/tier-parity/tier-parity.yaml

## Purpose
Configuration for the tier-parity audit (read by `tier-parity.ts`). It defines the three tiers of the codebase and the differences allowed between them. The rule is that files outside `src/modules/` must be identical on every tier, except for what this file lists. A path ending in `/` is a folder. Anything else is one file.

## Key elements
- **`tiers`**: the tiers in merge-forward order, each with the branch (`ref`) that holds it in this checkout:
  - `empty` → `main`
  - `core` → `core`
  - `shop` → `demo-shop`
- **`counted`**: folders that differ with the modules by design. They are counted in the report and never listed. They are `docs/`, `tests/`, `public/`, `cypress/`, `.claude/` and `.2brain/`.
- **`allowed`**: a list of exceptions. Each entry has `between` (a pair of tiers), `path` and `reason`. Entries are grouped by comment headers:
  - **Package and README files**: the package manifest, its lock file and the README for empty↔core and core↔shop. A design document is allowed for core↔shop only, because only the shop has it.
  - **1. Deploy and services**: `.env-example` and `INSTALL.md` (both pairs). For core↔shop only: `docker-compose.production.yml`, `docker/nginx.conf`, `docker/docker-entrypoint.d/40-generate-runtime-config.sh` and `index.html`.
  - **3. Generated or assembled files**: `openapi.yaml`, `asyncapi.yaml`, `contracts/authorization-keys.generated.yaml` and `contracts/frontend-links.yaml` (both pairs). `contracts/cookies.yaml` is allowed for empty↔core only. Measured tables: an ESLint suppressions table and a spec-seconds table under `scripts/e2e/` (both pairs), and a mutation baseline table (core↔shop only).
  - **4. Shared register**: `scripts/audit/ui-guidelines/register.yaml` (core↔shop).
  - **5. Shared files only a later tier has** (core↔shop): a cents helper under `scripts/e2e/`, a keepalive helper under `src/infrastructure/http/`, a country-codes helper under `src/infrastructure/utils/`, and an order-link file and a work-counts file under `src/kernel/`.
  - **6. Decided per tier**: `CLAUDE.md` (core↔shop).
  - **7. Scheduled days**: the workflows `e2e-live.yml`, `lighthouse.yml`, `mutation.yml`, `order-random.yml` and `visual.yml` (core↔shop). The shop's scheduled runs fall on other days.

## Relationships
- `github/workflows/e2e-live.yml` and `github/workflows/mutation.yml` are listed in the "Scheduled days" group. Their schedules may differ between core and shop.
- `github/workflows/ci.yml` is a graph neighbor but has no entry in this file. Any link to it comes from elsewhere.
- The `tile-9.png` screenshot under `work/polish/...` is a graph neighbor with no visible link to this file's content.
- The header comment says the file is read by a TypeScript tool, `tier-parity.ts`, whose contents are not shown here.

## Notes
- Every exception is scoped to a tier pair. An allowance for empty↔core does not cover core↔shop, so many entries appear twice with the same reason.
- Group numbering skips 2. The groups run 1, 3, 4, 5, 6, 7, and the first group has no number.
- Some entries are asymmetric. `contracts/cookies.yaml` is allowed only for empty↔core, and the mutation baseline and the design document only for core↔shop.
- The header says the tool checks the `poc-shop-frontend` checkout as the shop tier, via the `demo-shop` branch.
