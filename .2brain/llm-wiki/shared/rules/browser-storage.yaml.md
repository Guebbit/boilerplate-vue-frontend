---
source: shared/rules/browser-storage.yaml
source_sha256: bb8160e955a8cfc6a7949dbd2d5542fa45401225356a3ca0bcbbf103588019c3
context_sha256: c8823386053ca4e294f8b8e70d9fd56e848f2bd6cf102306287bf90e91bf75e9
generated_at: 2026-12-29T05:36:30.681317+00:00
model: claude-code:claude-sonnet-5-5
---

# shared/rules/browser-storage.yaml

## Purpose
Declares what the frontend shell itself stores in a visitor's browser (cookies, `localStorage`, `sessionStorage`). It feeds the privacy page's storage table. Backend cookies are not listed here: they come from `contracts/cookies.yaml`, which `sync:frontend` copies from the backend. Modules declare their own entries in `src/modules/<module>/browser-storage.yaml`, and the build joins the three sources.

## Key elements
All rows sit under a top-level `items:` map keyed by row id. Each row has these fields:
- `name`: the stored key or cookie name.
- `setter`: `frontend` or `library`.
- `kind`: `cookie`, `localStorage` or `sessionStorage`.
- `necessity`: `necessary` or `consent`.
- `group`: the privacy-table section. It is one of `sign-in`, `choices`, `cart`, `consent`, in that order.
- `when` (optional): the row exists only where the feature is configured. `analytics` means a consent banner exists. `faro` means a Faro receiver is configured. If `when` is absent, the row always exists.

Declared rows:
- `themePreference`: cookie, `choices`.
- `analyticsConsent`: cookie, `choices`, `when: analytics`.
- `toursSeen`: localStorage, `choices`.
- `staleDeployReloaded`: sessionStorage `app:stale-deploy-reloaded`, `choices`.
- `routerScroll`: sessionStorage `vue-router:scroll`, set by a library, `choices`.
- `sessionFarewell`: sessionStorage `app:session-farewell`, `sign-in`.
- `umamiDisabled`: localStorage `umami.disabled`, set by a library, `consent`, `when: analytics`.
- `faroNavigation`: sessionStorage `com.grafana.faro.lastNavigationId`, set by a library, `necessity: consent`, `consent`, `when: faro`. It is the only row that needs consent.

## Relationships
- `src/modules/admin-key/browser-storage.yaml` is a module-level file in the same format. The build joins it with this file and the backend contract.
- `scripts/audit/spec-drift/SKILL.md` and `scripts/audit/spec-gaps/SKILL.md` are audit skills linked to this file in the graph. The file content doesn't show how they use it.
- `CLAUDE.md` and `INSTALL.md` are linked in the graph. The file content doesn't show what they say about it.

## Notes
- Within a group, the order is backend cookies, then this file, then each module by name.
- The build fails if an id is declared twice or two rows share a stored `name`.
- Purpose and lifetime texts are not in this file. They are translation keys under `browser-storage.rows.<id>`, so a new row needs matching translations.
