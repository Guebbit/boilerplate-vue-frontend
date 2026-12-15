---
source: tests/unit/app/router/router-core.spec.ts
generated_at: 2026-12-14T12:13:26.462038+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/app/router/router-core.spec.ts

## Purpose
Vitest spec for the router wiring in the core cut of the app, which has no About, FAQ or Contact route. A neighbouring kernel spec proves `canAccess` decides correctly. This file proves the enforcement is actually attached, and that each route declares the requirement it should. Enforcement is mocked, so the tests cover the router's own behaviour (locale redirect, 404 catch-alls, global auth restore, error-to-redirect mapping) and the declarations on the route records.

## Key elements
- **`tryRestoreAuth` / `enforceRouteAccess`**: `vi.fn` stubs. They are wired in by mocking the authentication guards module (`@/app/guards/authentications.ts`). `enforceRouteAccess` is deliberately untyped so tests can call it with a single argument.
- **Observability mock**: `useObservabilityStore` is mocked to return a `captureException` stub.
- **`loadRouter()`**: calls `vi.resetModules()`, imports `@/app/router`, pushes `/`, waits for `isReady()`, and returns a fresh router for each test.
- **`beforeAll` warm-up**: imports `@/app/router` once with a 60s timeout. This keeps the one-off cost of loading Vuetify and all the views out of the first test's 5s budget, which failed only under `test:unit:coverage`.
- **`beforeEach`**: sets a fresh Pinia, clears mocks, and resets history to `/`.
- **`describe('document title and announcer')`**: covers these cases:
  - The tab title is `Home — Guebbit`.
  - `VITE_APP_NAME` overrides the app name.
  - The title follows the route.
  - `routeAnnouncement` (from the router's announcer module, `@/app/router/announcer.ts`) gets the untranslated title key.
  - `Home` and `Error` declare a `meta.title`.
  - An aborted navigation leaves the title and announcer unchanged.
- **`describe('robots meta')`**: a `robotsContent()` helper reads the robots meta tag. Routes with `meta.access` and the error page get `noindex`. Public routes have no tag. The tag is removed when the visitor returns to a public route, and only one tag exists across several private pages.
- **`describe('locale handling')`**: `/` redirects to the locale-prefixed `Home`.
- **`describe('unknown routes')`**: covers these cases:
  - `/en/this-does-not-exist` goes to `Error` with status 404 and keeps the locale.
  - Locale-less real paths (`/notes?tag=a`, `/notes/published/an-example`) keep their path and query.
  - A single unknown segment (`/nonsense`) is read as a locale and lands on `Home`.
  - A deep unknown path (`/en/nope/nope/nope`) hits the locale-scoped 404 with message `error-page.not-found`.
- **`describe('global auth restore')`**: checks that `tryRestoreAuth` runs on the initial navigation and again on later ones. The file as shown ends mid-test, so the remaining cases are not covered here.

## Relationships
- Graph neighbour `tests/support/e2e/visual-sweep.ts` is not referenced in the visible portion of this file.
- The file imports `signInLocation` from the router's navigation module and exercises the router, its announcer, and the route records, with the auth guards and observability store mocked.
- Module routes are asserted only lightly here. Each module pins its own titles in its own `routes.spec.ts` under `src/modules/<name>/tests/`.

## Notes
- The file starts with a `// requires-module: notes` marker. It uses `NotesList` and `NotePublished`, which are module routes, so the notes module must be present.
- The notes module's dictionary is not registered in this spec. `NotePublished` titles therefore come back as raw keys (`note-published-page.page-title`), while `Home` is asserted as translated text.
- The "single unknown segment lands on Home" and "deep unknown path" tests record a design decision. They show that the top-level `/:catchAll(.*)` route is unreachable while `/:locale` stays a single-segment param. They would fail if that changed.
- The suite is written with promise chains (`.then`) rather than `async`/`await`.
