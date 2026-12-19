---
source: shared/rules/browser-storage.yaml
source_sha256: 8905d413c0a90c71313b696cf6cb052e7294e6d646c90e3a411b6253b98f5e29
context_sha256: 92e0ef23ce0fc46004e119898a81f72f0b42988bdd02ef3c4f0aeb0dc1a3ff93
generated_at: 2026-12-19T04:30:11.072892+00:00
model: claude-code:claude-sonnet-5-5
---

# shared/rules/browser-storage.yaml

## Purpose
Declares what the frontend shell itself stores in a visitor's browser (cookies, localStorage, sessionStorage). The build uses these rows to produce the privacy page's browser-storage table. Backend cookies and module-specific entries are declared elsewhere and merged in at build time.

## Key elements
All rows live under a top-level `items:` map, keyed by row id. Each row has these fields:
- `name`: the stored key or cookie name.
- `setter`: `frontend` (the shell's own code) or `library` (a third-party library).
- `kind`: `cookie`, `localStorage` or `sessionStorage`.
- `necessity`: `necessary` or `consent`.
- `group`: the privacy-table section, one of `sign-in`, `choices`, `cart`, `consent`. In the table they appear in that order.
- `when` (optional): the row exists only if that feature is configured. `analytics` means a consent banner exists. `faro` means a Faro receiver is configured. Without `when`, the row is always present.

Declared rows:
- `themePreference`: cookie, `choices`.
- `analyticsConsent`: cookie, `choices`, `when: analytics`.
- `toursSeen`: localStorage, `choices`.
- `staleDeployReloaded`: sessionStorage, name `app:stale-deploy-reloaded`, `choices`.
- `umamiDisabled`: `umami.disabled`, localStorage, set by a library, `consent` group, `when: analytics`. Marked `necessary`.
- `faroNavigation`: `com.grafana.faro.lastNavigationId`, sessionStorage, set by a library, `consent` group, `when: faro`. It is the only row with `necessity: consent`.

## Relationships
- `src/modules/admin-key/browser-storage.yaml` uses the same format. Each module declares its own storage rows in its own `browser-storage.yaml` under `src/modules/`, and the build joins them with this file.
- `shared/rules/static-pages.yaml` is a graph neighbor. This file does not reference it, so any link is probably the privacy page that renders the table.

## Notes
- Backend cookies are not repeated here. The file's header says they come from a backend contract file that `sync:frontend` copies from the backend.
- Within a group the order is backend cookies, then this file, then each module by name.
- The build fails if an id is declared twice or if two rows share a stored `name`.
- Purpose and lifetime texts are not in this file. They are translation keys under `browser-storage.rows.<id>`, so each new row id needs matching translations.
