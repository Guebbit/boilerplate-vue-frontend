---
source: src/main.ts
source_sha256: af5e435c25ff68e388a54c48254bb865601c990320295eb7de86799c0b0e53d8
context_sha256: abc445289b57cfabcdce4dfc186f11544b8efb163efbe282364c6a4f3e572bea
generated_at: 2026-12-29T05:10:34.078304+00:00
model: claude-code:claude-sonnet-5-5
---

# src/main.ts

## Purpose
The application entry point and composition root. It wires infrastructure (pinia, router, i18n, vuetify, vue-query) to the data that enabled modules contribute (locale dictionaries, response schemas, session credential, audit targets and flags, event targets, slots). It then boots the app as a single promise chain so no step races the next. Infrastructure is the bottom tier and may not import `@/modules`, so this file hands module data down to it.

## Key elements
- **Module-scope wiring** runs before bootstrap, because the first fetch and the router's locale guard need it on the first navigation:
  - `registerLocaleContributors`, `onLocaleLoadError` (logs a `logger.warn`) and `registerLocaleOverrides`.
  - `registerSessionCredential`.
  - `installHttpInterceptors()`, which wires the axios interceptors here to avoid a cycle with the session store.
  - `registerAuditTargets`, `registerAuditFlags` and `registerEventTargets`.
- **`HAS_PSEUDO_LOCALE`** is true on a dev server or when `VITE_I18N_PSEUDO === 'true'` (the e2e build). In production it folds to `false`, so the dynamic import and `pseudo-localization` drop out of the bundle.
- **`registerPseudoLocale()`** registers `en-XA` from the English dictionary with backend overrides applied. It resolves at once when the pseudo-locale is absent. It never rejects: failures are logged with `logger.error`.
- **`bootstrapApp()`** is the boot chain:
  1. Create Pinia and call `setActivePinia`. This happens before the app exists so the request interceptor can read the session store during the boot fetch.
  2. Run `registerPseudoLocale()`, then `mergeRemoteLocales()`.
  3. Build the app with `createApp(App)` and `.use` pinia, router, i18n, vuetify and `VueQueryPlugin` (with `queryClient`).
  4. Set `app.config.errorHandler = handleUncaughtVueError`.
  5. `app.provide(SLOTS_KEY, collectModuleSlots(...))`, then `app.mount('#app')`.
  6. After mount, do the following:
     - If `shouldValidateResponses()`, lazily call `loadResponseSchemas(...)` without awaiting it. Failures are logged.
     - `runModuleSetups`.
     - `forgetQueriesOnViewerChange(router)`.
     - `loadFreshPageWhenNobody(router)`.
     - Add a `watch` on `useSessionStore().isAuth` that re-runs `mergeRemoteLocales()`.
  7. After that, per the file's header, the chain continues with observability init (Grafana Faro and Umami, loaded conditionally) and a readiness signal. The visible content cuts off partway through this step.

## Relationships
- **`src/App.vue`**: the root component passed to `createApp`.
- **`src/infrastructure/utils/logger.ts`**: supplies `logger`, used for locale-load warnings and for pseudo-locale and schema-load errors.
- **`tests/unit/app/development-panel.spec.ts`**: a related test that depends on this file through the graph. The visible content doesn't show how.
- It also imports from `@/kernel/*` (registry collectors, audit flags, record routes, slots), `@/app/*` (router, error handler, viewer-change and fresh-page helpers), `@/infrastructure/*` (session, http, locale-overrides, analytics-consent, query-client), `@/i18n`, `@/ui/vuetify` and `@/modules.ts` (`enabledModules`).

## Notes
- Import order matters: `@/styles/main.css` must load first among the global CSS because it declares the `@layer` order (Vuetify, then Tailwind). Fonts are self-hosted via `@fontsource/roboto`.
- Pinia is activated with `setActivePinia` instead of `app.use` early on. Without it, the boot fetch throws a "no active Pinia" error that gets reported as "the API offered no languages", which looks the same as an unreachable backend.
- `mergeRemoteLocales()` must finish before mount, because the router's locale guard reads `supportedLanguages` on the first navigation. It never rejects, so the app still works offline with the bundled languages.
- Response-schema validation (`@api/schemas`, about 350 KB) loads after first paint and isn't part of the boot chain. Until it resolves, calls are unvalidated, as an unmapped route always is.
- The locale re-fetch on `isAuth` changes exists because the language manifest differs per caller (staff also see draft languages), but the boot read ran before any session existed.
- `forgetQueriesOnViewerChange` is registered before the `isAuth` watch so that it runs first.
