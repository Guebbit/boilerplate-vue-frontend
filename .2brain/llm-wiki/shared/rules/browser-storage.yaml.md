---
source: shared/rules/browser-storage.yaml
source_sha256: bb8160e955a8cfc6a7949dbd2d5542fa45401225356a3ca0bcbbf103588019c3
context_sha256: 95f5aefe2f4a736bdd4083e43454c0b432388c9fe77cab2ab578b19bce6e2086
generated_at: 2026-12-29T05:49:06.056313+00:00
model: claude-code:claude-sonnet-5-5
---

# shared/rules/browser-storage.yaml

## Purpose
Declares what the frontend shell itself stores in a visitor's browser (cookies, `localStorage`, `sessionStorage`), so the privacy page's storage table can be generated from data. It deliberately excludes the backend's cookies and any module-owned storage.

## Key elements
Everything sits under a top-level `items:` map. Each key is a row id, and each row has these fields:
- `name`: the stored key or cookie name.
- `setter`: `frontend` or `library`.
- `kind`: `cookie`, `localStorage` or `sessionStorage`.
- `necessity`: `necessary` or `consent`.
- `group`: the privacy-page group, one of `sign-in`, `choices`, `cart`, `consent`.
- `when` (optional): the feature gate, either `analytics` or `faro`.

Declared rows:
- `themePreference` (cookie, choices).
- `analyticsConsent` (cookie, choices, `when: analytics`).
- `toursSeen` (localStorage, choices).
- `staleDeployReloaded` (name `app:stale-deploy-reloaded`, sessionStorage, choices).
- `routerScroll` (name `vue-router:scroll`, set by a library, sessionStorage, choices).
- `sessionFarewell` (name `app:session-farewell`, sessionStorage, sign-in).
- `umamiDisabled` (name `umami.disabled`, set by a library, localStorage, consent, `when: analytics`).
- `faroNavigation` (name `com.grafana.faro.lastNavigationId`, set by a library, sessionStorage, the only row with `necessity: consent`, `when: faro`).

## Relationships
- `src/modules/account/browser-storage.yaml` uses the same format. Modules declare their own storage in `src/modules/<module>/browser-storage.yaml`, and the build joins those files with this one and the backend contracts.
- The backend's cookies come from `contracts/cookies.yaml`, which `sync:frontend` copies from the backend. They are not repeated here.
- `src/modules/personal-tokens/module.ts` is listed as a graph neighbor. This file doesn't show how the two interact.
- `CLAUDE.md`, `INSTALL.md` and `scripts/audit/spec-gaps/SKILL.md` are also neighbors. Nothing in this file shows how it interacts with them.

## Notes
- Row order on the privacy page: groups appear as `sign-in`, `choices`, `cart`, `consent`. Within a group, backend cookies come first, then this file's rows, then each module's rows by name.
- The build fails if an id is declared twice or two rows share a stored `name`.
- Purpose and lifetime texts are not in this file. They are translation keys under `browser-storage.rows.<id>`, so a new row needs matching translations.
- `when` makes a row exist only where the feature is configured. `analytics` means a consent banner exists, and `faro` means a Faro receiver is configured. Without `when`, the row is always present.
- No row here uses the `cart` group.
