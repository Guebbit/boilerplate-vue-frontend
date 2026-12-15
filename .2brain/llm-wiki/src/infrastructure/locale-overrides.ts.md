---
source: src/infrastructure/locale-overrides.ts
source_sha256: 972b4b5fab52753e8f7db726b3001a60d5dd7732d4451c0f9f59628463f4203d
context_sha256: c0abd2e6d531d363a56a90d40961056d195a7d9913fa94e437706d38c5fd7263
generated_at: 2026-12-14T09:59:35.893519+00:00
model: claude-code:claude-sonnet-5-5
---

# src/infrastructure/locale-overrides.ts

## Purpose
Fetch layer for the runtime half of the app's i18n dictionaries: the API's language manifest and per-locale message overrides. Bundled `src/locales/*.json` files are the offline default; the API stores edited overrides that are merged on top per key. Every function resolves to a safe default and never rejects, so a slow, old or absent API can't block rendering or a locale switch. It lives in the app rather than `@/i18n` because it depends on the app's own generated `@api` contract, which the extractable i18n tier must not import.

## Key elements
- `RemoteLocaleList`: shape of the manifest rows used (tag, active, source, apps, direction, nativeName, plus `default` and `fallback`).
- `LocaleOverridesSource`: the two reads a module supplies (declared as `AppModule.localeOverrides`): `listLocales(timeoutMs)` and `getLocaleMessages(locale, app)`.
- `registerLocaleOverrides(source)`: stores the source in a module-level variable. It's called at boot by the composition root and by unit wiring. Passing `undefined` means no network requests at all.
- `localeApp()`: this frontend's app keyspace, from `runtimeValue('LOCALE_APP')`, then `VITE_LOCALE_APP`, then `'demo-fe'`.
- `isDraftLanguage(tag)`: reactive check of whether a language is offered but switched off (a draft the caller may preview).
- `fetchRemoteLocales()`: returns the tags the deployment offers, or `[]`. As a side effect it records each offered language's direction and native name into `localeDirections` and `localeNativeNames`.
- `fetchLocaleOverrides(locale)`: returns the edited overrides for one language and this app, or `{}`. A 404 is treated as "nothing edited" and logged silently. Other errors are logged with `logger.warn`.
- `mergeRemoteLocales()`: reconciles `supportedLanguages` with the manifest. It adds API-only languages, removes bundled languages the deployment has switched off for this caller, never removes the default or fallback, and refills the draft set. It resolves to the languages that were added.
- Internal: `readRemoteLocales` (parses the manifest into offered / switchedOff / drafts / keep), `isSwitchedOffForThisCaller`, `BOOT_READ_TIMEOUT_MS` (1500 ms), `NO_REMOTE_LOCALES`, and the reactive `draftLanguages` set.

## Relationships
- `src/infrastructure/utils/logger.ts`: provides `logger`, used to warn when the manifest or an overrides read fails with something other than a 404.
- `src/app/components/use-language-switch.ts`: a language-switching consumer, plausibly of these exports. The visible code doesn't show how it uses them.
- `src/modules/locales/tests/languages-list-actions.spec.ts`: a test neighbour. The visible code doesn't show what it exercises.
- Also imports `runtimeValue` (runtime-config), `absentIs` (utils/errors) and the `@/i18n` runtime (`supportedLanguages`, `localeDirections`, `localeNativeNames`, `bundledLocales`, `mergeDictionaries`, `updateLocale`, `loadBundledDictionary`).
- The `locales` module supplies the source via `registerLocaleOverrides`.

## Notes
- The manifest is read before the app mounts, so it gets a 1.5 s timeout rather than the client's 10 s default.
- A language counts as "switched off for this caller" when `active` is false and `source === 'static'`. A caller who may preview drafts sees `both` or `dynamic` instead, so the language is kept and flagged as a draft.
- Languages with an empty `apps` list are skipped.
- `mergeRemoteLocales` mutates the exported `supportedLanguages` array in place, because it is imported by value in many places and reassigning would leave them stale.
- The API's own (backend) dictionary is deliberately not fetched. Responses arrive already translated, and the two sides' keyspaces both declare a top-level `generic`.
- A 404 on the manifest is expected from older backends and is not logged.
- The doc comments say `main.ts` awaits the manifest read before mount and re-runs `mergeRemoteLocales` whenever the session changes (sign-in, restore, sign-out), since the manifest differs per caller.
