---
source: tests/unit/app/router/router-core.spec.ts
source_sha256: b6a1ac77d96274e9e673dff23aaf1786f6907acd2ce238e0a96f161145cad183
context_sha256: 1dc013d72030c971afe80bf9cc359259eb0933741b0c49fe4960d8397bf25e10
generated_at: 2026-12-19T06:34:41.819726+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/app/router/router-core.spec.ts

## Purpose
Unit tests for the router wiring in the "core cut" of the app, which has no About, FAQ or Contact route. A companion spec, `tests/unit/kernel/route-access.spec.ts`, proves `canAccess` decides correctly. This file proves enforcement is actually attached, and that routes declare the requirements they should. A route that silently loses `meta.access` would look the same as a public one. Enforcement is mocked, so the tests cover the router's own behaviour: the locale redirect, the 404 catch-alls, the global auth restore, the error-to-redirect mapping and the route-record declarations.

## Key elements
- **`tryRestoreAuth` / `enforceRouteAccess`**: `vi.fn` stubs. They are wired in through a `vi.mock` of the app's authentication guards module. `enforceRouteAccess` is deliberately left untyped so tests can call it with a single argument.
- **Observability mock**: the observability store module is replaced with a `useObservabilityStore` that returns a no-op `captureException`.
- **`loadRouter()`**: calls `vi.resetModules()`, dynamically imports the router, then pushes `/` and awaits `isReady()`. Each test gets a fresh router.
- **`beforeAll` warm-up**: imports the router once with a 60s timeout.
- **`beforeEach`**: sets a fresh Pinia, clears mocks and resets `history` to `/`.
- **`robotsContent()`**: helper that reads the `meta[name="robots"]` content, or `null`.
- **`describe('document title and announcer')`**:
  - `document.title` is `"<page title> — <app name>"`. The app name comes from `VITE_APP_NAME`, which defaults to "Guebbit".
  - `routeAnnouncement` from the router's announcer module carries the same title.
  - `Home` and `Error` must declare `meta.title`.
  - An aborted navigation leaves the title and announcer unchanged.
- **`describe('robots meta')`**: routes with `meta.access`, and the error page, get `noindex`. Public routes get no tag. The tag is removed when the visitor returns to a public route. Only one tag exists across several private pages.
- **`describe('locale handling')`**: the bare root redirects to `Home` with a locale param.
- **`describe('unknown routes')`**:
  - An unknown path under a locale goes to the `Error` route with status 404, keeping the locale.
  - Locale-less `/notes` and `/notes/published/...` keep their path and resolve to `NotesList` and `NotePublished`.
  - A single unknown segment such as `/nonsense` is read as a locale and lands on `Home`.
  - A deep path such as `/en/nope/nope/nope` hits the locale-scoped 404 with message `error-page.not-found`.
- **`describe('global auth restore')`**: checks that `tryRestoreAuth` runs on the initial navigation and again on later ones. The rest of the file is not shown here.

## Relationships
- Its listed graph neighbor, `tests/support/e2e/visual-sweep.ts`, shows no interaction in the shown content.
- Declares `// requires-module: notes`. It uses the `NotesList` and `NotePublished` routes and the `/en/notes...` paths from that module.

## Notes
- Module route dictionaries are not registered in this suite, so `NotePublished` titles come back as raw keys (`note-published-page.page-title`). `Home` titles are translated.
- The `beforeAll` warm-up exists because the first import pulls in every view and Vuetify. Under `--coverage` that cost pushed the first test past the 5s default. The warm-up lets the cases keep the tight default timeout.
- `vi.resetModules()` does not clear Vite's transform cache, so only the first import transpiles anything.
- The test for a deep unknown path documents that the top-level `/:catchAll(.*)` route is effectively unreachable while `/:locale` stays a single-segment param. The test would fail if that changed.
- Per-module route title assertions live in each module's `src/modules/<name>/tests/routes.spec.ts`, not here.
