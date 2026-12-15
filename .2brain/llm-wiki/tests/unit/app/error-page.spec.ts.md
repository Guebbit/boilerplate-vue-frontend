---
source: tests/unit/app/error-page.spec.ts
generated_at: 2026-12-14T12:08:31.817542+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/app/error-page.spec.ts

## Purpose
Vitest unit spec for `src/app/views/Error.vue`, the shell's catch-all error page. It checks that the view shows the `status`/`message` it receives from the router, translates `message` only when it looks like one of this app's own i18n keys (`error-page.*` / `navigation.*`), and falls back to the generic message otherwise. It also checks the link back Home under the current locale.

## Key elements
- `routes` — two routes. `/:locale/error` (name `ErrorPage`, `props: true`) renders `ErrorPage`. `/:locale` (name `Home`) renders a stub `<div>home</div>`.
- `router` — a `vue-router` instance over `routes` using `createMemoryHistory()`.
- `mountError(query)` — pushes to `ErrorPage` with `locale: 'en'` and the given query. It then mounts `ErrorPage` with `status` and `message` props taken from the query, using the `vuetify`, `i18n` and `router` plugins.
- `beforeEach` — calls `loadLocale('en')` so the English strings are loaded.
- Test cases in `describe('Error page')`:
  - The root element has `id="error-page"`, set on the view's own root and not passed through `LayoutDefault`'s `$attrs`.
  - The `<h1>` contains the status (`404`).
  - `message: 'error-page.not-found'` renders "Page not found".
  - Free-form text such as `'Network Error: fetch failed'` renders "Unexpected error" and is not shown verbatim.
  - A missing message also renders "Unexpected error".
  - The first `<a>` has `href` `/en`.

## Relationships
- Imports the view under test, `@/app/views/Error.vue`, plus `i18n` and `loadLocale` from `@/i18n`, and `vuetify` from `@/ui/vuetify`.
- The graph lists `tests/support/unit/orval-fixture-schema.ts` as a neighbor. This file's content does not import or use it, so no interaction is visible here.

## Notes
- The header comment says the router's error handler already folds free-form text into the generic message before pushing to this route, so the view's own fold is a second defence. That router code is not exercised here.
- The header says `LayoutDefault` is now mounted as the route's layout rather than by this view. The test therefore does not stub it.
- The `eslint-disable` on the `ErrorPage` route entry works around TypeScript-ESLint being unable to resolve the `.vue` SFC type.
- Tests return promises (`mountError(...).then(...)`) instead of using `async`/`await`.
