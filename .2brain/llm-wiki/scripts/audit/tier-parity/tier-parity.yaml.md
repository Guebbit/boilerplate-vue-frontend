---
source: scripts/audit/tier-parity/tier-parity.yaml
generated_at: 2026-12-19T04:21:44.746735+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/audit/tier-parity/tier-parity.yaml

## Purpose
Configuration for the tier-parity audit. It defines the three code tiers and lists the differences allowed between them. The rule is that every file outside `src/modules/` must be identical on every tier, except for the entries listed here. A path ending in `/` is a folder; anything else is a single file. Each allowed entry names its two tiers and gives a reason.

## Key elements
- **`tiers`**: the tiers in merge-forward order, each with the branch (`ref`) that holds it in this checkout:
  - `empty` → `main`
  - `core` → `core`
  - `shop` → `demo-shop`
- **`counted`**: folders that differ with the modules by design (`docs/`, `tests/`, `public/`, `cypress/`, `.claude/`, `.2brain/`). They are counted in the report but never listed.
- **`allowed`**: a list of `{between: [tierA, tierB], path, reason}` exceptions. Most are listed twice, once for `empty`↔`core` and once for `core`↔`shop`. The file groups them by comment into these categories:
  - Package manifests and docs: `package.json`, `README.md`, and others listed in the file.
  - Deploy and services (1): `.env-example`, `INSTALL.md`, `docker-compose.production.yml`, the docker entrypoint script, `docker/nginx.conf` and `index.html`. The last four are core↔shop only.
  - Generated or assembled files (3): `openapi.yaml`, `asyncapi.yaml`, the `contracts/*` YAML files, and several measured or generated tables (JSON), one entry per file of the tier's modules.
  - Shared register (4): `scripts/audit/ui-guidelines/register.yaml`.
  - Shared files only the shop has (5): a handful of new files, under `scripts/e2e/` and `src/`, that only the shop's modules read.
  - Decided per tier (6): `CLAUDE.md`.
  - Scheduled days (7): the core↔shop workflow files `e2e-live.yml`, `lighthouse.yml`, `codeql.yml`, `audit.yml`, `image-scan.yml`, `mutation.yml` and `visual.yml` under `.github/workflows/`.

## Relationships
- `.github/workflows/e2e-live.yml` and `.github/workflows/mutation.yml` are listed as allowed core↔shop differences, because the shop's schedule falls on different days. `.github/workflows/ci.yml` is not listed, so it is expected to be identical on every tier.
- The `tile-9.png` screenshot under `work/polish/...` appears as a graph neighbor, but the file's content has no reference to it.

## Notes
- The `counted` folders are excluded from per-file listing but still tallied in the report.
- The rule covers only files outside `src/modules/`. Module differences are not constrained by this file.
- The shop-only shared files are described as new files that only the shop's modules read. Core has no reader for them.
- `contracts/cookies.yaml` is allowed only between `empty` and `core`. There is no core↔shop entry for it.
- The `CLAUDE.md` reason references internal change identifiers (C124 D, C136.1), and the register comment mentions "C127 pattern". The file does not explain them.
