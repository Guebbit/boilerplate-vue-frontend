---
source: tests/unit/app/guards/locale-choice.spec.ts
source_sha256: d238fbfc33de4cb1a10d41013a197d038bec3fc4aa83661041af93cbe3305d1e
context_sha256: 159984057f9844fca37dbd6aaf7afaabc64d951a6c022b5635045f60decf94c8
generated_at: 2026-12-14T08:56:41.073091+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/app/guards/locale-choice.spec.ts

## Purpose
Vitest unit tests for the locale router guard (`src/app/guards/locale-choice.ts`) and its underlying `fetchLanguageApi` function. The guard runs on every navigation and returns either `true`, a language load, or a redirect that injects a default or canonical locale. The suite pins the contracts that prevent navigation loops and stranded navigations.

## Key elements
- **`contractResponse` / `schemas`**: helper and name map for fixtures. `contractResponse` returns the body unchanged, so fixtures are plain objects that are not schema-validated.
- **`i18nState`**: mutable object holding `supportedLanguages`, `loadedLanguages`, `currentLocale` and `defaultLocale`. `beforeEach` resets it.
- **`vi.mock('@/i18n')`**: keeps the original module but overrides `supportedLanguages` and `loadedLanguages` (getters), `getCurrentLocale`, `getDefaultLocale`, `changeLanguage` and `updateLocale`. The last two delegate to `changeLanguageMock` and `updateLocaleMock`.
- **`getLocalesMock` / `getLocaleMessagesMock`**: stand in for the API's locale endpoints. They are registered through `registerLocaleOverrides` from `@/infrastructure/locale-overrides`, so the real `withLocaleOverrides` merge still runs.
- **`routeTo(overrides)`**: builds a minimal `RouteLocationNormalized` stub (name, params, query) using `asStub`.
- **`describe('fetchLanguageApi')`**: asserts that the function always resolves and never rejects.
  - An unsupported locale resolves `['kl', {}]` without fetching.
  - A supported locale returns a non-empty bundled dictionary.
  - A locale with no bundled file (`es`) returns the overrides alone, with no warning logged.
  - A failed override fetch still returns the bundled dictionary.
  - An override replaces a single nested key (deep merge, not assign) and keeps its sibling keys.
- **`describe('localeChoice')`**:
  - An already-loaded and active locale returns the literal `true` and does not call `changeLanguage`.
  - A loaded locale that differs from the current one calls `changeLanguage` without calling `updateLocale`.
  - A supported but unloaded locale is fetched, registered with `updateLocale` and then activated.
  - An unsupported locale redirects to the default locale, keeping route name, other params and query.
  - A supported tag in the wrong casing (`pt-br`) redirects to its canonical spelling (`pt-BR`), not to the default, and does not call `changeLanguage`.
  - The visible portion of the file ends partway through this block.

## Relationships
- `tests/support/stub.ts`: supplies `asStub`, which `routeTo` uses to build a partial route object typed as `RouteLocationNormalized`.
- Under test: `@/app/guards/locale-choice` (`fetchLanguageApi`, `localeChoice`).
- Collaborators: `@/i18n` (mocked) and `@/infrastructure/locale-overrides` (`registerLocaleOverrides`, real).

## Notes
- The guard and `locale-overrides` modules are loaded with top-level `await import(...)` after `vi.mock` and the mock definitions, so the mocks apply. `registerLocaleOverrides` runs once at module level.
- The tests assert the literal `true` rather than a truthy value, because a redirect object is also truthy and would cause an infinite navigation loop.
- The "bundled locale" tests use real dictionary files under `src/locales/`. The `en` and `it` tests depend on those dictionaries existing and being non-empty. The `es` test relies on there being no bundled dictionary for `es`, while `es` is still listed as supported.
- Mock parameters are declared although unused, so `toHaveBeenCalledWith` and the call sites type-check.
- `beforeEach` clears mocks and `localStorage`. `afterEach` restores real timers.
