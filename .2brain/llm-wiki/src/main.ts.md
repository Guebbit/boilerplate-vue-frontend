---
source: src/main.ts
source_sha256: f68be98df021785214ae24862d52a82841071720260bc019952ff6e4b3e0625e
context_sha256: 129e75e4dd082e2134cda48f82cfc05922b1786dabafcd0d0efd7325197f9514
generated_at: 2026-12-29T05:55:23.796332+00:00
model: claude-code:claude-sonnet-5-5
---

# src/main.ts

## Purpose
The application entry point and composition root. It wires infrastructure (pinia, router, i18n, vuetify, vue-query, HTTP interceptors) to the data contributed by enabled modules (locale dictionaries, locale overrides, session credential, audit and event targets, audit flags, response schemas, slots). It then boots the app as a single promise chain, so no step can race the next. The response-schema contract loads lazily after mount instead of joining that chain.

## Key elements
- **Module-scope wiring.** This runs on import, before bootstrap, because the first `/locales` fetch and the router's locale guard need it already in place.
  - `registerLocaleContributors`, `registerLocaleOverrides` and `registerSessionCredential` hand module-collected data down to the infrastructure tier.
  - `onLocaleLoadError` logs a warning through `logger` when a bundled dictionary fails to load.
  - `installHttpInterceptors()` is called before any request.
  - `registerAuditTargets`, `registerAuditFlags` and `registerEventTargets` register the audit and event routing data.
- **`HAS_PSEUDO_LOCALE`.** True for a dev server, or when `VITE_I18N_PSEUDO === 'true'` (an e2e build). It is constant at build time, so production builds drop the dynamic import of `@/i18n/pseudo.ts`.
- **`registerPseudoLocale()`.** Registers the `en-XA` pseudo-locale from the English dictionary plus backend overrides. It resolves immediately when the pseudo-locale is disabled and never rejects. Failures are logged.
- **`bootstrapApp()`.** The boot chain, in order:
  1. Create the Pinia instance and activate it with `setActivePinia`, before the app exists.
  2. Register the pseudo-locale, then run `mergeRemoteLocales()`.
  3. `createApp(App)`, then use pinia, router, i18n, vuetify and `VueQueryPlugin` (with the shared `queryClient`).
  4. Set `app.config.errorHandler = handleUncaughtVueError`.
  5. `app.provide(SLOTS_KEY, collectModuleSlots(...))`.
  6. `app.mount('#app')`.
  7. Start the non-awaited schema load (see Notes).
  8. Call `runModuleSetups`.
  9. Call `forgetQueriesOnViewerChange(router)`.
  10. Call `loadFreshPageWhenNobody(router)`.
  11. Start a `watch` on `useSessionStore().isAuth` that re-runs `mergeRemoteLocales()`.
  12. After that, the visible code starts the observability init (Grafana Faro and Umami, gated by analytics consent) and the readiness signal. The excerpt cuts off here, so details are not covered.

## Relationships
- **`src/App.vue`**: the root component passed to `createApp`.
- **`index.html`**: the host page. The app mounts on `#app`.
- **`src/infrastructure/utils/logger.ts`**: supplies `logger`, used for locale-load warnings and for bootstrap errors (pseudo-locale and schema-load failures).
- **`tests/unit/app/development-panel.spec.ts`** and **`tests/unit/app/forget-viewer-queries-session.spec.ts`**: unit tests listed as graph neighbors of this file. Their contents aren't visible here, so the exact link isn't described.

## Notes
- Pinia is activated with `setActivePinia` rather than `app.use` early on. The request interceptor reads the session store, and without an active Pinia the boot fetch fails. That failure is swallowed and reported as "the API offered no languages".
- `createApp` through `mount` stays one synchronous block, so the page is never observed half-built.
- Remote locale merging must finish before mount. Mounting starts the first navigation, and the locale guard reads `supportedLanguages` there.
- Response-schema loading (`@api/schemas`, about 350 KB) is deliberately not awaited, and runs only if `shouldValidateResponses()` is true. Until it resolves, validation fails open for routes with no mapped schema, so early calls go unvalidated.
- The locale re-merge on `isAuth` changes exists because the language manifest differs per caller (staff also see draft languages).
- `forgetQueriesOnViewerChange` is registered before the session watch so that it runs first.
- `main.css` must be imported first because it declares the `@layer` order for Vuetify and Tailwind.
