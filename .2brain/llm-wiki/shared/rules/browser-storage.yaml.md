---
source: shared/rules/browser-storage.yaml
source_sha256: 8905d413c0a90c71313b696cf6cb052e7294e6d646c90e3a411b6253b98f5e29
context_sha256: 028bc17d31364a80aa75649eb53ca42c3e9f177c89b8466e72e85e1663d49945
generated_at: 2026-12-14T07:59:52.664496+00:00
model: claude-code:claude-sonnet-5-5
---

# shared/rules/browser-storage.yaml

## Purpose
Declares what the frontend shell itself leaves in a visitor's browser (cookies, localStorage, sessionStorage), so the privacy page can list it. Backend cookies are not repeated here; they come from `contracts/cookies.yaml`, which `sync:frontend` copies from the backend. Modules declare their own entries in `src/modules/<module>/browser-storage.yaml`, and the build joins all three sources.

## Key elements
All entries sit under `items:`, keyed by an id. Each has `name` (the stored name), `setter`, `kind`, `necessity`, `group`, and optionally `when`.

- `themePreference`: cookie, set by the frontend, necessary, group `choices`.
- `analyticsConsent`: cookie, set by the frontend, necessary, group `choices`. Only when `analytics` is configured.
- `toursSeen`: localStorage, set by the frontend, necessary, group `choices`.
- `staleDeployReloaded`: sessionStorage key `app:stale-deploy-reloaded`, set by the frontend, necessary, group `choices`.
- `umamiDisabled`: localStorage key `umami.disabled`, set by a library, necessary, group `consent`. Only when `analytics` is configured.
- `faroNavigation`: sessionStorage key `com.grafana.faro.lastNavigationId`, set by a library, necessity `consent` (the only non-necessary row), group `consent`. Only when `faro` is configured.

Field semantics:
- `group` is the privacy-page table section: `sign-in`, `choices`, `cart` or `consent`, in that order. Within a group, backend cookies come first, then this file, then each module by name.
- `when` makes the row exist only where the feature is configured. `analytics` means a consent banner exists. `faro` means a Faro receiver is configured. If `when` is absent, the row is always present.
- `setter` values used here are `frontend` and `library`.

## Relationships
- `src/modules/admin-key/browser-storage.yaml`: a module-level file in the same format. The build joins it with this file and the backend contract. Ids and stored names must not collide with this file's.
- `shared/rules/static-pages.yaml`: no interaction is visible in this file's content.
- `scripts/audit/spec-drift/SKILL.md`: no interaction is visible in this file's content.

## Notes
- The build fails if an id is declared twice or two rows share a stored name.
- Purpose and lifetime texts are not stored here. They are translation keys under `browser-storage.rows.<id>`, so each id here needs matching translations.
