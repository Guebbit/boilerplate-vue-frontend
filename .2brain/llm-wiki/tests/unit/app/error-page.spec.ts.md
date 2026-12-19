---
source: tests/unit/app/error-page.spec.ts
generated_at: 2026-12-19T06:33:12.243777+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/app/error-page.spec.ts

## Purpose
Vitest unit spec for `src/app/views/Error.vue`, the shell's catch-all error page. It checks that the page shows the `status` and `message` it receives from the router. It also checks that it translates only this app's own i18n keys (`error-page.*` / `navigation.*`) and replaces any other text with the generic message. Finally, it checks that the page links back Home under the current locale.

## Key elements
- `routes`: two routes. `/:locale/error` is named `ErrorPage`, renders `ErrorPage` and has `props: true`. `/:locale` is named `Home` and renders a stub `<div>home</div>`.
- `router`: a `createRouter` instance over `createMemoryHistory()` and `routes`.
- `mountError(query)`: pushes the `ErrorPage` route with `locale: 'en'` and the given query. It then mounts `ErrorPage` with `status` and `message` props taken from the query, using the `vuetify`, `i18n` and `router` plugins.
- `beforeEach(() => loadLocale('en'))`: loads the English locale before each test.
- Test cases in `describe('Error page')`:
  - The root element has `id="error-page"`.
  - The `h1` contains the status (`404`).
  - `message: 'error-page.not-found'` renders "Page not found".
  - Free-form text such as `'Network Error: fetch failed'` renders "Unexpected error" and is not shown verbatim.
  - A missing message also renders "Unexpected error".
  - The first `a` has `href="/en"`.

## Relationships
- Imports `ErrorPage` from `@/app/views/Error.vue`, plus `i18n` and `loadLocale` from `@/i18n` and `vuetify` from `@/ui/vuetify`. None of these is a graph neighbor.
- The graph lists `tests/support/unit/orval-fixture-schema.ts` as a neighbor. This spec does not import it and does not use it visibly.

## Notes
- The header comment says `router.onError` already folds free-form messages into the generic key before pushing to this page. The view's own fold is therefore a second line of defence, and these tests exercise the view directly.
- `LayoutDefault` is mounted by the route as its layout, not by this view, so nothing is stubbed. That is why the id test checks the view's own root rather than `$attrs` passed through the layout.
- One `eslint-disable` for `no-unsafe-assignment` covers the `ErrorPage` route component, because TypeScript-ESLint cannot fully resolve the `.vue` SFC type.
- The tests return promises instead of using `async`/`await`.
