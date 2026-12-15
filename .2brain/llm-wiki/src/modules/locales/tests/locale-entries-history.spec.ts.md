---
source: src/modules/locales/tests/locale-entries-history.spec.ts
source_sha256: db613487edc2793e69e348665e77cb054a2cf18e127273f617f9e7b6140a16b0
context_sha256: eb0492291e3fc8b44081e8c400181809cddefae55d32fb7b7156f780e24f2d13
generated_at: 2026-12-14T10:47:31.528249+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/locales/tests/locale-entries-history.spec.ts

## Purpose
Unit test for the "History" link on a language's entries page (`LocaleEntries.vue`). The link points to the audit log filtered on that language's tag, and it should appear only for a caller who holds the `read:AuditLog` ability.

## Key elements
- **`wireModulesIntoCore()`**: called at import time to wire the enabled modules into the core before anything mounts.
- **`vi.mock('@api', ...)`**: keeps the real `@api` exports and replaces `listLocaleEntries`, `listAppLocaleEntries`, `listLocales` and `listLocaleApps` with stubs. Both entries reads return an empty page (`emptyPage`). `listLocales` returns no locales, with `en` as default and fallback. `listLocaleApps` returns no apps.
- **`router`**: a memory-history router. It mounts the real module routes, `collectModuleRoutes(enabledModules)`, under `/:locale` with `RouterView`, so the link resolves against the real audit route.
- **`openEntries()`**: navigates to `/en/locales/it`, mounts `LocaleEntries` with the router, vuetify and i18n plugins, and awaits `flushPromises()`.
- **`signIn(canReadAuditLog)`**: calls `signInForTest()`, then sets a viewer (`operator1`, role `admin`) on the session store. It sets the tenant abilities to `[['read', 'AuditLog']]` or `[]`, and the platform abilities to `[]`.
- **`beforeEach`**: clears mocks, sets a fresh Pinia, and loads the `en` locale.
- **Tests**:
  - With the ability, `[data-test=locale-history]` has `href` `/en/audit?target=it`.
  - Without the ability, that element does not exist.

## Relationships
- **`src/modules/locales/views/LocaleEntries.vue`**: the component under test, mounted directly.
- **`tests/support/unit/wire-modules.ts`**: provides `wireModulesIntoCore`.
- **`tests/support/unit/fake-session.ts`**: provides `signInForTest`, which sets up the signed-in session before abilities are applied.
- Also uses the real `useSessionStore`, `collectModuleRoutes`, `enabledModules`, `i18n`/`loadLocale` and the shared vuetify instance.

## Notes
- The mocked entries reads are empty, so the test checks only the link and not any entries rendering.
- Abilities are set through `session.setAbilities` after `signInForTest()`, and the viewer is assigned directly.
