---
source: shared/rules/browser-storage.yaml
source_sha256: 8905d413c0a90c71313b696cf6cb052e7294e6d646c90e3a411b6253b98f5e29
context_sha256: 14c1da79af9a15659ba78317d2831f4e7b65680887a86e302f4ac9ac0e654781
generated_at: 2026-12-19T06:07:28.299453+00:00
model: claude-code:claude-sonnet-5-5
---

# shared/rules/browser-storage.yaml

## Purpose
Declares what the frontend shell itself stores in a visitor's browser (cookies, localStorage, sessionStorage), as data for the privacy page's storage table. It covers only shell-owned and library-owned entries. Backend cookies come from `contracts/cookies.yaml` (copied from the backend by `sync:frontend`), and modules declare their own entries separately. The build joins all three sources.

## Key elements
All rows live under `items`, keyed by id. Each row has `name` (the stored name), `setter`, `kind`, `necessity`, `group`, and optionally `when`.

- `themePreference`: cookie, set by frontend, necessary, group `choices`.
- `analyticsConsent`: cookie, set by frontend, necessary, group `choices`, only `when: analytics`.
- `toursSeen`: localStorage, set by frontend, necessary, group `choices`.
- `staleDeployReloaded`: sessionStorage, name `app:stale-deploy-reloaded`, set by frontend, necessary, group `choices`.
- `umamiDisabled`: localStorage, name `umami.disabled`, set by a library, necessary, group `consent`, only `when: analytics`.
- `faroNavigation`: sessionStorage, name `com.grafana.faro.lastNavigationId`, set by a library, necessity `consent`, group `consent`, only `when: faro`.

Field semantics:
- `group`: the section of the privacy table where the row is listed. The values are `sign-in`, `choices`, `cart`, `consent`, in that order.
- `when`: the row exists only if the feature is configured. `analytics` means a consent banner exists. `faro` means a Faro receiver is configured. If `when` is absent, the row always exists.
- `setter` is `frontend` or `library` in this file.
- `necessity` is `necessary` or `consent` in this file.

## Relationships
- `src/modules/account/browser-storage.yaml` uses the same format. Modules declare their own rows there, and the build combines them with this file.
- `scripts/audit/tier-parity/tier-parity.ts` is a graph neighbor of this file. The file content does not show how the two interact.

## Notes
- Purpose and lifetime texts are not in this file. They are translation keys under `browser-storage.rows.<id>`, so each row `id` must have matching translations.
- Ordering within a group: backend cookies first, then this file, then each module by name.
- The build fails if an id is declared twice, or if two rows share a stored name.
- Only `faroNavigation` has `necessity: consent`. All other rows are `necessary`.
