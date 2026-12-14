---
source: src/infrastructure/locale-overrides.ts
generated_at: 2026-12-14T08:11:36.878857+00:00
model: claude-code:claude-sonnet-5-5
---

# src/infrastructure/locale-overrides.ts

## Purpose
Fetch layer for the runtime half of the app's dictionaries: the language manifest and per-locale overrides edited via the API. Every function resolves to a safe default and never rejects, so the offline-bundled `src/locales/*.json` files remain the floor the app renders from. It lives in the app rather than `@/i18n` (the extractable tier) because it depends on contract-specific `@api` reads that the `locales` module registers. With no module registered, nothing here makes a network request.

## Key elements
- `RemoteLocaleList`: the subset of the manifest response the code uses (`locales` rows with `tag`, `active`, `source`, `apps`, `direction`, `nativeName`, plus `default` and `fallback`).
- `LocaleOverridesSource`: the two reads a module declares as `AppModule.localeOverrides`: `listLocales(timeoutMs)` and `getLocaleMessages(locale, app)`.
- `registerLocaleOverrides(source)`: stores the module-declared source in module state. It is called at boot by the composition root and by unit wiring. Passing `undefined` leaves the app on its bundled languages.
- `localeApp()`: this frontend's app keyspace. It reads `runtimeValue('LOCALE_APP')`, then `VITE_LOCALE_APP`, then falls back to `'demo-fe'`.
- `isDraftLanguage(tag)`: whether a language is offered but switched off, which is a draft the caller is previewing. It is backed by a reactive `draftLanguages` set.
- `fetchRemoteLocales()`: resolves to the offered language tags, or `[]` on failure. As a side effect it records `direction` and `nativeName` into `localeDirections` and `localeNativeNames`.
- `fetchLocaleOverrides(locale)`: resolves to the override dictionary for one language and this app, or `{}` on failure.
- `mergeRemoteLocales()`: brings `supportedLanguages` in line with the manifest. It adds languages the build doesn't bundle and removes bundled languages the deployment has switched off. It resolves to the added tags. The body is cut off in the source I was given, so details past clearing `draftLanguages` aren't documented here.
- Internal: `readRemoteLocales` (shared manifest read that splits the result into `offered`, `switchedOff`, `drafts` and `keep`), `isSwitchedOffForThisCaller`, `BOOT_READ_TIMEOUT_MS` (1500 ms) and `NO_REMOTE_LOCALES`.

## Relationships
- `src/infrastructure/utils/logger.ts`: the `logger` it exports is used to warn when a manifest or override read fails with anything other than a 404.
- `src/app/components/use-language-switch.ts` and `src/modules/notes/tests/note-status-actions.spec.ts` are graph neighbors, but their interaction isn't visible in the portion of the file shown.
- Other imports (not graph neighbors): `@/i18n` supplies `localeDirections`, `localeNativeNames`, `supportedLanguages`, `TranslationDictionaries` and related helpers (`mergeRemoteLocales` mutates `supportedLanguages`); `runtimeValue` from `@/infrastructure/runtime-config` provides `LOCALE_APP`; `absentIs` from `@/infrastructure/utils/errors.ts` detects 404s.

## Notes
- A 404 from the API is treated as normal, since it means an older backend or an unknown or deactivated language. Only other errors are logged.
- A manifest row is "switched off for this caller" when `active` is false and `source` is `'static'`. A previewer instead sees `both` or `dynamic`, which makes the language a draft.
- Rows with no `apps` are skipped.
- The manifest read is boot-blocking (`main.ts` awaits it), hence the short 1500 ms timeout.
- `mergeRemoteLocales` mutates the exported `supportedLanguages` array in place because it is imported by value in many places. It is safe to re-run, and `main.ts` re-runs it on session changes because the manifest differs per caller.
- The default and fallback languages are never removed.
- The API's own (backend) dictionary is deliberately not fetched. See `docs/understand/layers.md`.
