---
source: tests/unit/app/error-page.spec.ts
generated_at: 2026-12-14T08:55:36.395219+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/app/error-page.spec.ts

## Purpose
Unit tests for the `Error.vue` view (`src/app/views/Error.vue`, imported as `@/app/views/Error.vue`), the shell's catch-all error page. They check that it shows the `status` and `message` passed in by the router. The message is translated only when it looks like one of this app's own i18n keys (`error-page.*` or `navigation.*`). Any other message is folded into the generic "Unexpected error" text. The page also has a locale-prefixed link back Home.

## Key elements
- `routes`: a minimal `RouteRecordRaw[]` with `/:locale/error` (`ErrorPage`, `props: true`) and `/:locale` (`Home`, a stub component). It has an ESLint-disable comment for the `.vue` SFC typing.
- `router`: a vue-router instance built on `createMemoryHistory()` over those routes.
- `mountError(query)`: pushes to `ErrorPage` with `locale: 'en'` and the given query. It then mounts `ErrorPage` with `status` and `message` props and the `vuetify`, `i18n` and `router` plugins.
- `beforeEach(() => loadLocale('en'))`: makes sure the English messages are loaded before every test.
- Test cases:
  - The root element carries `id="error-page"`.
  - The `h1` contains the status (`404`).
  - `error-page.not-found` is translated to "Page not found".
  - Free-form text such as `Network Error: fetch failed` becomes "Unexpected error".
  - A missing message also gives "Unexpected error".
  - The first `a` has `href="/en"`.

## Relationships
- The graph lists `tests/support/unit/orval-fixture-schema.ts` as a neighbor. This file's code doesn't import or use it, so there is no visible interaction.
- Outside the graph, it imports the view under test, `i18n` and `loadLocale` from `@/i18n`, and `vuetify` from `@/ui/vuetify`.

## Notes
- The header comment says `router.onError` already does the same fold before navigating here. This view's own folding is a second line of defence.
- `LayoutDefault` is mounted by the route's layout, not by this view, so the tests stub nothing. The id test checks that the id is on the view's own root rather than coming through `LayoutDefault`'s `$attrs`.
- The tests chain promises (`router.push(...).then(mount)`) instead of using `async`/`await`.
