---
source: src/main.ts
source_sha256: dd4aef62c9258042f2348f55b4542250aa981d7da2d0bb9b73ad37cd9d38b39c
context_sha256: abc445289b57cfabcdce4dfc186f11544b8efb163efbe282364c6a4f3e572bea
generated_at: 2026-12-14T08:18:00.812122+00:00
model: claude-code:claude-sonnet-5-5
---

# src/main.ts

## Purpose
Entry point and composition root of the Vue app. It wires infrastructure (pinia, router, i18n, vuetify, vue-query) to the data contributed by enabled modules (locale dictionaries, locale overrides, session credential, audit flags/targets, event targets, response schemas, slots), then boots the app as one promise chain so no step races the next. The response-schema contract loads lazily after mount instead of joining that chain.

## Key elements
- **Module-scope wiring** (runs on import, before bootstrap): hands module data down to lower tiers via `registerLocaleContributors`, `onLocaleLoadError` (logs a warning through `logger`), `registerLocaleOverrides`, `registerSessionCredential`, `registerAuditTargets`, `registerAuditFlags` and `registerEventTargets`. It also calls `installHttpInterceptors()`.
- **`HAS_PSEUDO_LOCALE`**: build-time constant, true for dev or when `VITE_I18N_PSEUDO === 'true'`. In production it folds to `false`, so the dynamic import of `src/i18n/pseudo.ts` is dropped from the bundle.
- **`registerPseudoLocale()`**: registers `en-XA` from the English dictionary (bundled text plus backend overrides). It resolves immediately when the pseudo-locale is absent and never rejects; failures are logged.
- **`bootstrapApp()`**: the boot chain:
  1. Create and activate pinia with `setActivePinia`.
  2. Register the pseudo-locale, then run `mergeRemoteLocales()`.
  3. Create the app with `App`, pinia, router, i18n, vuetify and `VueQueryPlugin` (using `queryClient`).
  4. Set `app.config.errorHandler = handleUncaughtVueError`.
  5. Provide `SLOTS_KEY` with the modules' slots.
  6. Mount on `#app`.
  7. If `shouldValidateResponses()`, call `loadResponseSchemas(...)` without awaiting it; errors are logged.
  8. Call `runModuleSetups`.
  9. Call `forgetQueriesOnViewerChange(router)`.
  10. Watch `useSessionStore().isAuth` and re-run `mergeRemoteLocales()` on each change.
  11. Start observability (Grafana Faro and Umami, gated on analytics consent). The visible content cuts off in this block.
- **Global CSS imports**: Roboto font weights 400, 500 and 700, then `@/styles/main.css`.

## Relationships
- **`src/App.vue`**: the root component passed to `createApp(App)`.
- **`src/infrastructure/utils/logger.ts`**: provides `logger`, used for warnings on locale load failures and for errors when the pseudo-locale or the response schemas fail to load.
- **`tests/unit/app/development-panel.spec.ts`**: listed as a graph neighbor. The visible portion of `main.ts` shows no direct interaction with it.
- It also imports the router, error handler, kernel registry, `enabledModules`, and the infrastructure stores and utilities (session, locale overrides, analytics consent, query client, http install/validate).

## Notes
- The ordering is deliberate. Wiring happens at module scope because the boot `/locales` fetch and the router's first-navigation locale guard need it already installed.
- Pinia is activated before the app exists so the request interceptor can read the session store. Without it, the boot fetch fails with a "no active Pinia" error that is misreported as "the API offered no languages".
- `createApp` through `mount` is kept as one synchronous block so the page is never seen half-built.
- Locale merging and the pseudo-locale registration both run before mount, because the locale guard redirects unknown language tags to the default.
- `mergeRemoteLocales` never rejects, so the app still works offline with the bundled languages.
- Until the lazily loaded response schemas resolve, responses are unvalidated. Validation fails open for routes with no mapped schema.
- The `infrastructure` tier cannot import `@/modules`, which is why this file passes the data down.
