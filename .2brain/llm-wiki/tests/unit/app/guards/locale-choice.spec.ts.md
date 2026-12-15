---
source: tests/unit/app/guards/locale-choice.spec.ts
source_sha256: d2fee6a32abf9056777fd820a2ef5e55f21bbab2632802f37fcb5b3982570d99
context_sha256: d0d68ae92c570d7275295832451cb2a69a8ca323ca0c42f22d88ea12baf30ddd
generated_at: 2026-12-14T12:10:29.928649+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/app/guards/locale-choice.spec.ts

## Purpose
Vitest unit suite for the locale router guard at `src/app/guards/locale-choice.ts`. It covers `localeChoice`, which decides on each navigation whether to proceed, load a language first, or redirect to inject or canonicalise a locale. It also covers `fetchLanguageApi`, the simulated server call that loads a locale's dictionary. The file exists to pin down two things: the guard returns the literal `true` where appropriate (a redirect there would cause an infinite navigation loop), and `fetchLanguageApi` always resolves and never rejects.

## Key elements
- **`i18nState`**: mutable object holding `supportedLanguages`, `loadedLanguages`, `currentLocale` and `defaultLocale`. It is reset in `beforeEach`.
- **`vi.mock('@/i18n')`**: spreads the original module and overrides `supportedLanguages` and `loadedLanguages` (as getters), `getCurrentLocale`, `getDefaultLocale`, `changeLanguage` and `updateLocale`. The suite therefore doesn't depend on which locale files are bundled for the supported/loaded lists.
- **`changeLanguageMock` / `updateLocaleMock`**: spies on the i18n runtime calls.
- **`getLocalesMock` / `getLocaleMessagesMock`**: stand in for the API's locale endpoints. Their answers are built with `contractResponse(schemas.ListLocalesResponse | GetLocaleMessagesResponse, …)`.
- **`registerLocaleOverrides(...)`**: from `@/infrastructure/locale-overrides`. It is called with `listLocales` and `getLocaleMessages` backed by the mocks. This mocks at the network boundary, so the real `withLocaleOverrides` merge runs in the tests.
- **`routeTo(overrides)`**: builds a minimal `RouteLocationNormalized` stub with `name`, `params` and `query`, using `asStub`.
- **`describe('fetchLanguageApi')`** covers:
  - An unsupported locale resolves to `['kl', {}]` with no fetch.
  - A supported locale loads a non-empty bundled dictionary.
  - A locale with no bundled dictionary (`es`) resolves to the overrides alone, with no `logger.warn`.
  - A failed override fetch still resolves, with the bundled half intact.
  - An override wins over the bundled string without dropping sibling keys (deep merge, not assign).
- **`describe('localeChoice')`** covers:
  - Already loaded and active: returns `true` with no `changeLanguage` call.
  - Loaded but not active: calls `changeLanguage` only, with no `updateLocale`.
  - Supported but unloaded: calls `updateLocale`, then `changeLanguage`.
  - Unsupported locale: redirects to the default locale, keeping route name, params and query.
  - Wrong-case tag (`pt-br`): redirects to the canonical `pt-BR` without calling `changeLanguage`.
  - Canonical tag: returns `true`, so the redirect can't loop.
  - Missing locale param: redirects (the default locale is set to `it` in that test).

## Relationships
- `tests/support/stub.ts`: supplies `asStub`, used to build the route stub in `routeTo`.
- `tests/support/unit/orval-fixture-schema.ts`: supplies `contractResponse`, which builds schema-validated fixtures from the generated `@api/schemas` for the mocked API calls.
- Under test: `@/app/guards/locale-choice` (`fetchLanguageApi`, `localeChoice`). It also uses `@/infrastructure/locale-overrides` and `@/i18n` (mocked).

## Notes
- The file is tagged `// requires-module: locales`.
- The guard is imported with top-level `await import(...)` after the `vi.mock` setup and mock definitions, so the mocks are in place first.
- `contractResponse` returns `unknown`, so the tests cast to `Promise<never>` or `Promise<{ messages: never }>`. The fixtures are checked against the schema, not by static types.
- The mock functions declare unused parameters (`_locale`, `_messages`) so that `toHaveBeenCalledWith` type-checks.
- Some tests rely on a real bundled dictionary (`en`, `it`) and on `es` having no bundled dictionary. These tests depend on the real locale files, unlike the i18n state, which is mocked.
- `beforeEach` runs `vi.clearAllMocks()` and `localStorage.clear()`. `afterEach` restores real timers.
