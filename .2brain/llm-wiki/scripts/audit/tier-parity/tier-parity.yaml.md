---
source: scripts/audit/tier-parity/tier-parity.yaml
source_sha256: d677a9ca11fcbc7d0086b7c92c0e24ae1b07ad9e49219a8414729821016a0fb7
context_sha256: b9cbfecb433e92fe8e6c9b5e4fa77a841360e9f70359133641e7b5a81e31b6f8
generated_at: 2026-12-14T07:41:01.046164+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/audit/tier-parity/tier-parity.yaml

## Purpose
Configuration for the tier-parity audit, read by `tier-parity.ts`. It defines the three tiers of the codebase (empty, core, shop) and the exact file differences allowed between adjacent tiers. The rule it encodes: files outside `src/modules/` must be identical on every tier, apart from what this file lists.

## Key elements
- **`tiers`**: the tiers in merge-forward order, each with a `name` and the git `ref` (branch) that holds it in this checkout: `empty` → `main`, `core` → `core`, `shop` → `demo-shop`.
- **`counted`**: paths that differ by design because they belong to the modules (`docs/`, `tests/`, `public/`, `cypress/`, `.claude/`, `.2brain/`). They are counted in the report but never listed.
- **`allowed`**: the allowlist of permitted differences. Each entry has `between` (a pair of tiers), `path`, and `reason`. A path ending in `/` is a folder, and anything else is a single file.

Allowed entries are grouped by reason, and each file is usually listed once per tier pair (`empty`/`core` and `core`/`shop`):
- **Package and docs**: `package.json`, its lockfile, and `README.md`. One further doc file is allowed only between core and shop, because only the shop has it.
- **Deploy and services** (comment group 1): `.env-example`, `INSTALL.md`. Between core and shop only: `docker-compose.production.yml`, the docker entrypoint script, `docker/nginx.conf` and `index.html`.
- **Generated or assembled files** (group 3):
  - Synced from the paired backend: `openapi.yaml`, `asyncapi.yaml` and several `contracts/*.yaml` files. `contracts/cookies.yaml` is allowed only between empty and core.
  - Measured or generated tables with one entry per file of the tier's modules: an ESLint suppressions table and an e2e spec-timing table (both for each tier pair), plus a mutation baseline (core/shop only).
- **Shared register** (group 4): `scripts/audit/ui-guidelines/register.yaml` between core and shop, because the shop's rows point at the shop modules' tests.
- **Shop-only shared files** (group 5): five new files, under `scripts/e2e/`, `src/infrastructure/` and `src/kernel/`, that only the shop's modules read and core has no reader for.
- **Decided per tier** (group 6): `CLAUDE.md` between core and shop.

## Relationships
- `tier-parity.ts` is the consumer. It reads this file and compares the tiers against it.
- `src/modules/admin-key/module.ts`, `src/modules/notes/module.ts` and `src/modules/site/module.ts` are graph neighbors. This file doesn't reference them directly. It exempts `src/modules/` from the identical-files rule, and its reasons refer to "the tier's modules".

## Notes
- The header says the tool compares `main`, `core` and `demo-shop`, and that `poc-shop-frontend` is what is checked out here.
- Entries are per direction pair. A difference allowed between `empty` and `core` is not automatically allowed between `core` and `shop`, so each pair needs its own entry.
- Comment numbering skips group 2. Groups run 1, 3, 4, 5, 6.
- A comment on group 4 marks the register as "a fragment candidate, C127 pattern". The `CLAUDE.md` reason cites C124 D and C136.1.
