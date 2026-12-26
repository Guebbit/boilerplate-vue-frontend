---
source: shared/rules/browser-storage.yaml
source_sha256: 8905d413c0a90c71313b696cf6cb052e7294e6d646c90e3a411b6253b98f5e29
context_sha256: 283de0f41dcfb1ff2fd7f42baacac0eb32338ff19f8ccfc85e87b8133d3fba44
generated_at: 2026-12-24T23:28:11.148622+00:00
model: claude-code:claude-sonnet-5-5
---

# shared/rules/browser-storage.yaml

## Purpose
Declares the browser storage entries (cookies, `localStorage`, `sessionStorage`) that the frontend shell itself leaves in a visitor's browser. It feeds the privacy page's table of stored items. Backend cookies are not listed here. They come from `contracts/cookies.yaml`, which `sync:frontend` copies from the backend.

## Key elements
Everything sits under a single top-level `items:` map, keyed by row id. Each row has these fields:
- `name`: the stored name.
- `setter`: `frontend` or `library`.
- `kind`: `cookie`, `localStorage` or `sessionStorage`.
- `necessity`: `necessary` or `consent`.
- `group`: the privacy-table section. It is one of `sign-in`, `choices`, `cart` or `consent`, listed in that order.
- `when` (optional): the row exists only where the named feature is configured. `analytics` means a consent banner exists. `faro` means a Faro receiver is configured. If `when` is absent, the row always exists.

Declared rows:
- `themePreference`: cookie, `choices`.
- `analyticsConsent`: cookie, `choices`, `when: analytics`.
- `toursSeen`: `localStorage`, `choices`.
- `staleDeployReloaded`: `sessionStorage`, stored as `app:stale-deploy-reloaded`, `choices`.
- `umamiDisabled`: `umami.disabled`, set by a library, `localStorage`, `consent` group, `when: analytics`.
- `faroNavigation`: `com.grafana.faro.lastNavigationId`, set by a library, `sessionStorage`, `necessity: consent`, `consent` group, `when: faro`. This is the only row that is not `necessary`.

## Relationships
- `src/modules/account/browser-storage.yaml` is a module-level file in the same format. Each module declares what it sets in its own `src/modules/<module>/browser-storage.yaml`, and the build joins those files with this one and the backend cookie contract.
- `scripts/audit/spec-gaps/SKILL.md` is a graph neighbor. This file's content does not show how the two interact.

## Notes
- Within a group, rows are ordered: backend cookies first, then this file, then each module by name.
- The build fails if an id is declared twice or if two rows share a stored name.
- Purpose and lifetime texts are not stored here. They are translation keys under `browser-storage.rows.<id>`.
- The row id (the map key) differs from `name` in some rows. The id is used for the translation key, and `name` is the actual stored name.
