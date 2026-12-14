---
source: tests/unit/app/router/router-core.spec.ts
source_sha256: b6a1ac77d96274e9e673dff23aaf1786f6907acd2ce238e0a96f161145cad183
context_sha256: 1dc013d72030c971afe80bf9cc359259eb0933741b0c49fe4960d8397bf25e10
generated_at: 2026-12-14T08:59:01.826180+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/app/router/router-core.spec.ts

## Purpose
Unit tests for the router wiring in the "core cut" of the app, which has no About, FAQ or Contact route. A sibling spec (`tests/unit/kernel/route-access.spec.ts`) proves `canAccess` decides correctly. This file proves enforcement is actually attached to the router and that routes declare the access requirement they should. Enforcement is mocked, so the tests cover the router's own behaviour (locale redirect, 404 catch-alls, global auth restore, error-to-redirect mapping) and the declarations on the route records.

## Key elements
- `tryRestoreAuth` / `enforceRouteAccess`: `vi.fn()` stubs. They replace the app's `authentications` guard module through `vi.mock`. `enforceRouteAccess` is deliberately left untyped so tests can call it with one argument.
- `useObservabilityStore` mock: the observability store module is mocked to return a `captureException` stub.
- `loadRouter()`: calls `vi.resetModules()`, re-imports the app router, pushes `/`, waits for `isReady()`, and returns a fresh router per test.
- `beforeAll` warm-up: imports the app router once with a 60s timeout, so the cost of loading every view and Vuetify is not charged to the first test.
- `beforeEach`: sets a new Pinia, clears mocks, and resets `history` to `/`.
- `robotsContent()`: helper that reads `meta[name="robots"]` from `document.head`.
- `describe('document title and announcer')`: covers these cases:
  - `document.title` is "page title — app name".
  - The app name comes from `VITE_APP_NAME`.
  - The title follows the route.
  - `routeAnnouncement` (from the router's `announcer` module) gets the same title.
  - `Home` and `Error` declare a `meta.title`.
  - An aborted navigation leaves the title and announcer unchanged.
- `describe('robots meta')`: checks `noindex` for routes with `meta.access` and for the error page. Public routes have no tag, the tag is removed when the visitor returns to a public route, and only one tag exists across private pages.
- `describe('locale handling')`: the bare root redirects to the locale-prefixed `Home`.
- `describe('unknown routes')`:
  - `/en/this-does-not-exist` goes to `Error` 404 with the locale kept.
  - Locale-less paths such as `/notes?tag=a` and `/notes/published/an-example` keep their path, with the query preserved.
  - A single unknown segment such as `/nonsense` is treated as a locale and lands on `Home`.
  - A deep unknown path goes to the locale-scoped 404, with message `error-page.not-found`.
- `describe('global auth restore')`: checks that `tryRestoreAuth` runs on the initial navigation and again on later ones. The visible part of the file ends here.

## Relationships
- The only graph neighbor is `tests/support/e2e/visual-sweep.ts`, which is not referenced in the visible part of this file.
- The file imports `signInLocation` from the router's `navigation` module and exercises the default export of the app router.

## Notes
- The file starts with a `// requires-module: notes` marker. `NotePublished`, `NotesList` and `/en/notes/...` routes come from the notes module. That module's dictionary is not registered here, so title keys such as `note-published-page.page-title` come back untranslated.
- Per the in-file comments, the warm-up in `beforeAll` exists because the first import under `--coverage` exceeded the 5s default timeout. That test passed alone and in `test:unit`, and failed only in `test:unit:coverage`.
- Two tests are written to record deliberate behaviour. A single-segment unknown path becomes a locale and lands on `Home`. The deep-unknown test fails if `/:locale` stops being a single-segment param. The top-level `/:catchAll(.*)` route is described as unreachable.
- The robots meta and the title are both written by the router's `afterEach`, derived from the route table alone.
- Each module's own route declarations are pinned in its own `routes.spec.ts`, per the in-file comments.
