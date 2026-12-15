---
source: src/infrastructure/locale-overrides.ts
source_sha256: 972b4b5fab52753e8f7db726b3001a60d5dd7732d4451c0f9f59628463f4203d
context_sha256: 86f61ef17bf9557e674ec77f005e615fa08ca18b4972c9840f735eccade11276
generated_at: 2026-12-15T05:19:46.616873+00:00
model: claude-code:claude-sonnet-5-5
---

# src/infrastructure/locale-overrides.ts

## Purpose
Fetch layer for the runtime half of the app's i18n dictionaries: the language manifest and per-locale message overrides from the API. Bundled `src/locales/*.json` files are the defaults, and API overrides merge on top per key. Every function resolves to a safe default and never rejects, so the offline bundled files remain the floor the app renders from. It lives in the app rather than `@/i18n` because it depends on the contract-specific `@api` client, which the extractable i18n tier must not depend on. With no source registered, nothing here asks the network.

## Key elements
- `RemoteLocaleList`: the manifest shape the module's `listLocales` returns (`locales` rows with `tag`, `active`, `source`, `apps`, `direction` and `nativeName`, plus `default` and `fallback`).
- `LocaleOverridesSource`: the two reads a module supplies, `listLocales(timeoutMs)` and `getLocaleMessages(locale, app)`. Modules declare it as `AppModule.localeOverrides`.
- `registerLocaleOverrides(source)`: sets the module-level source, or `undefined` for bundled-only. The composition root calls it at boot before the boot read, and unit wiring calls it too.
- `localeApp()`: this frontend's app (keyspace) id. It resolves from `runtimeValue('LOCALE_APP')`, then `VITE_LOCALE_APP`, then `'demo-fe'`.
- `isDraftLanguage(tag)`: reads a reactive `Set` of languages that are offered but switched off, which this caller can preview. The `Set` is refilled on each manifest read.
- `fetchRemoteLocales()`: resolves to the tags the deployment offers, or `[]`. Switched-off languages are excluded. Direction and native name for each offered language are recorded into `localeDirections` and `localeNativeNames`.
- `fetchLocaleOverrides(locale)`: resolves to one language's overrides for `localeApp()`, or `{}`. A 404 is treated as "nothing edited" and not logged. Other errors are logged with `logger.warn`.
- `mergeRemoteLocales()`: reconciles `supportedLanguages` with the manifest. It adds API-only languages and removes bundled languages the deployment has switched off, but never the default or fallback. It mutates the exported array in place, because `supportedLanguages` is imported by value in many places. It resolves to the languages added. (The file's tail is not shown here.)
- Internal: `readRemoteLocales` splits the manifest into `offered`, `switchedOff`, `drafts` and `keep`. `BOOT_READ_TIMEOUT_MS` (1500) bounds the boot-blocking manifest read. `isSwitchedOffForThisCaller` is true when a row is `!active` and its `source === 'static'`.

## Relationships
- `src/infrastructure/utils/logger.ts`: the source of `logger`. It is used to `warn` when the manifest or an overrides read fails with anything other than a 404.
- `src/app/components/use-language-switch.ts`: a neighbor in the dependency graph. This is presumably where the language switcher consumes these exports, but the shown content doesn't confirm it.
- `src/modules/notes/tests/note-status-actions.spec.ts`: a neighbor in the graph. The shown content has no direct interaction with it.

## Notes
- The API's own (backend) dictionary is deliberately not fetched. Responses arrive already translated, and both sides declare a top-level `generic` keyspace. See `docs/understand/layers.md`.
- The manifest differs per caller. Staff who can preview drafts see `active: false` rows with source `both` or `dynamic`, while visitors get `static`. `main.ts` therefore re-runs `mergeRemoteLocales` when the session changes.
- A language with no `apps` is skipped entirely.
- `main.ts` awaits the boot read before mounting, which is why it has a short timeout.
