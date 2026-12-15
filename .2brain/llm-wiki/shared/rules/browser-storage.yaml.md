---
source: shared/rules/browser-storage.yaml
source_sha256: 8905d413c0a90c71313b696cf6cb052e7294e6d646c90e3a411b6253b98f5e29
context_sha256: f8879b9689ddb08a2eb731f82f214a7ba8349c920a49b7c130e9683cbad21adb
generated_at: 2026-12-14T09:47:44.363111+00:00
model: claude-code:claude-sonnet-5-5
---

# shared/rules/browser-storage.yaml

## Purpose
Declares the browser storage entries (cookies, `localStorage`, `sessionStorage`) that the frontend shell itself, or a third-party library it loads, leaves in a visitor's browser. It exists so the privacy page's table can be generated from data. Backend cookies are not listed here (they come from `contracts/cookies.yaml`, copied from the backend by `sync:frontend`). Modules declare their own entries separately, and the build joins all three sources.

## Key elements
All rows sit under a top-level `items:` map, keyed by row id. Each row has these fields:
- `name`: the stored key or cookie name.
- `setter`: `frontend` or `library`.
- `kind`: `cookie`, `localStorage`, or `sessionStorage`.
- `necessity`: `necessary` or `consent`.
- `group`: the privacy-table section, one of `sign-in`, `choices`, `cart`, `consent`, listed in that order.
- `when` (optional): the row exists only where that feature is configured. `analytics` means a consent banner exists. `faro` means a Faro receiver is configured. If absent, the row always applies.

Declared rows:
- `themePreference` (cookie, `choices`)
- `analyticsConsent` (cookie, `choices`, `when: analytics`)
- `toursSeen` (`localStorage`, `choices`)
- `staleDeployReloaded` (`sessionStorage`, name `app:stale-deploy-reloaded`, `choices`)
- `umamiDisabled` (`umami.disabled`, `localStorage`, library-set, `consent` group, `when: analytics`)
- `faroNavigation` (`com.grafana.faro.lastNavigationId`, `sessionStorage`, library-set, `necessity: consent`, `consent` group, `when: faro`). This is the only row with `necessity: consent`.

## Relationships
- `src/modules/account/browser-storage.yaml` uses the same format. It is the account module's own declaration, which the build merges with this file and the backend cookies.
- `scripts/audit/tier-parity/tier-parity.ts` and `scripts/audit/spec-gaps/SKILL.md` are audit tooling linked to this file in the dependency graph. The file's content does not show how they use it.

## Notes
- Purpose and lifetime texts are not stored here. They are translation keys at `browser-storage.rows.<id>`, so each row id must have matching translations.
- Ordering within a group: backend cookies first, then this file, then each module by name.
- The build fails if an id is declared twice or two rows share a stored name.
