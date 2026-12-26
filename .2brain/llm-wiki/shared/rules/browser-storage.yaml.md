---
source: shared/rules/browser-storage.yaml
source_sha256: 8905d413c0a90c71313b696cf6cb052e7294e6d646c90e3a411b6253b98f5e29
context_sha256: 7dec95cc9723d318be46579c5c6b22b54cbb04d1144781238be63486f1f1b17e
generated_at: 2026-12-24T23:17:26.159491+00:00
model: claude-code:claude-sonnet-5-5
---

# shared/rules/browser-storage.yaml

## Purpose
Declares the browser storage entries (cookies, `localStorage`, `sessionStorage`) that the frontend shell and its libraries leave in a visitor's browser. The privacy page's storage table is built from these rows. Backend cookies are not listed here. They come from `contracts/cookies.yaml`, which `sync:frontend` copies from the backend.

## Key elements
All rows sit under a top-level `items:` map, keyed by id. Each row has these fields:
- `name`: the stored key or cookie name.
- `setter`: `frontend` or `library`.
- `kind`: `cookie`, `localStorage` or `sessionStorage`.
- `necessity`: `necessary` or `consent`.
- `group`: the privacy-table section. Values are `sign-in`, `choices`, `cart` and `consent`, in that order. This file only uses `choices` and `consent`.
- `when` (optional): the row exists only where that feature is configured. `analytics` means a consent banner exists. `faro` means a Faro receiver is configured. If `when` is absent, the row always exists.

Declared rows:
- `themePreference`: cookie, necessary, `choices`.
- `analyticsConsent`: cookie, necessary, `choices`, `when: analytics`.
- `toursSeen`: `localStorage`, necessary, `choices`.
- `staleDeployReloaded`: `sessionStorage` key `app:stale-deploy-reloaded`, necessary, `choices`.
- `umamiDisabled`: `localStorage` key `umami.disabled`, set by a library, necessary, `consent`, `when: analytics`.
- `faroNavigation`: `sessionStorage` key `com.grafana.faro.lastNavigationId`, set by a library, needs consent, `consent`, `when: faro`.

## Relationships
- `src/modules/admin-key/browser-storage.yaml` uses the same format. Modules declare their own entries in `src/modules/<module>/browser-storage.yaml`. The build joins those with this file and the backend cookies.
- `scripts/audit/spec-drift/SKILL.md` and `scripts/audit/spec-gaps/SKILL.md` are audit skills linked to this file in the dependency graph. The file content doesn't show how they use it.

## Notes
- Within a group, rows are ordered as backend cookies first, then this file, then each module by name.
- The build fails if an id is declared twice or if two rows share a stored name.
- Purpose and lifetime texts are not stored in this file. They are translation keys under `browser-storage.rows.<id>`.
