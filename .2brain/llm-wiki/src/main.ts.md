---
source: src/main.ts
source_sha256: dd4aef62c9258042f2348f55b4542250aa981d7da2d0bb9b73ad37cd9d38b39c
context_sha256: b876b6b75e7cb2ef94d3b0a8894b1ec9e71e103fcc129b64cd5296ff126c55af
generated_at: 2026-12-14T10:06:04.343462+00:00
model: claude-code:claude-sonnet-5-5
---

# src/main.ts

## Purpose
The application's entry point and composition root. It wires infrastructure (pinia, router, i18n, vuetify, http interceptors) to the data contributed by enabled modules (locale dictionaries, response schemas, audit targets and flags, session credential, slots), then boots the Vue app as a single promise chain. That chain runs the pseudo-locale registration, the remote-locale merge and the mount, followed by observability init and a readiness signal. Infrastructure is the bottom tier and may not import `@/modules`, so this file hands module data down to it.

## Key elements
- **Module-scope wiring** (runs on import, before bootstrap):
  - `registerLocaleContributors`, `registerLocaleOverrides`, `registerSessionCredential`, `registerAuditTargets`, `registerAuditFlags` and `registerEventTargets` are each fed from the matching `collectModule*(enabledModules)` call.
  - `onLocaleLoadError` logs a warning through `logger` when a bundled dictionary fails to load.
  - `installHttpInterceptors()` registers the auth, etag, download and step-up axios interceptors here, before any request. The http tier cannot do this itself without a cycle through the session store.
- **`HAS_PSEUDO_LOCALE`**: build-time constant, true for dev or `VITE_I18N_PSEUDO=true`. A production build folds it to `false`, so the dynamic import of `src/i18n/pseudo.ts` and `pseudo-localization` drop out of the bundle.
- **`registerPseudoLocale()`**: registers `en-XA` from the English dictionary plus backend overrides. It resolves immediately when the pseudo-locale is absent and never rejects; failures are logged.
- **`bootstrapApp()`**: the boot promise chain.
  1. Creates pinia and calls `setActivePinia`, then registers the pseudo-locale and runs `mergeRemoteLocales()`.
  2. Builds the app with `createApp(App)` and installs pinia, router, i18n, vuetify and `VueQueryPlugin` (with the shared `queryClient`).
  3. Sets `app.config.errorHandler = handleUncaughtVueError`.
  4. Provides `SLOTS_KEY` with the collected module slots, then calls `app.mount('#app')`.
  5. If `shouldValidateResponses()`, fires `loadResponseSchemas(...)` without awaiting it, and logs any failure.
  6. Calls `runModuleSetups(enabledModules)`.
  7. Calls `forgetQueriesOnViewerChange(router)`.
  8. Watches `useSessionStore().isAuth` and re-runs `mergeRemoteLocales()` on each change.
  9. Initializes observability (Grafana Faro, Umami), gated on analytics consent. The visible content ends partway through this step, so the remainder of the chain is not described here.

## Relationships
- **`index.html`**: provides the `#app` mount element.
- **`src/App.vue`**: the root component passed to `createApp`.
- **`src/infrastructure/utils/logger.ts`**: supplies `logger`, used for locale-load warnings and for bootstrap errors (pseudo-locale, response-schema load).
- **`tests/unit/app/development-panel.spec.ts`**: no interaction is visible in the shown content.

## Notes
- The order is deliberate:
  - Module-scope wiring must run before bootstrap. The first `/locales` fetch and the router's first-navigation locale guard depend on it.
  - Pinia is activated before the boot fetch so the request interceptor can read the session store. Without it, the failure is swallowed and reported as "the API offered no languages".
  - The pseudo-locale and remote locales are registered before mount, because the locale guard redirects away any tag it does not know.
  - `createApp` through `mount` is one synchronous block, so the page is never seen half-built.
- The response-schema contract (`@api/schemas`, roughly 350 KB) loads lazily after mount and does not join the boot chain. Until it resolves, responses for routes without a mapped schema go unvalidated, because validation fails open.
- `mergeRemoteLocales()` never rejects. With the API unreachable, the bundled languages from `src/locales/` stand on their own, so the app works offline.
- `@/styles/main.css` must be imported before other styles, because it declares the `@layer` order (Vuetify, then Tailwind utilities). Roboto fonts are self-hosted via `@fontsource`.
