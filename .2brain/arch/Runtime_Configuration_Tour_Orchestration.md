---
tags:
  - 2brain
  - 2brain/arch
  - project/target-repo
type: architecture
component: Runtime_Configuration_Tour_Orchestration
---

```mermaid
graph LR
    Runtime_Config_Observability_Readers["Runtime Config & Observability Readers"]
    Guided_Tour_Catalogue_Runner["Guided-Tour Catalogue & Runner"]
    Router_Assembly_Stale_Deploy_Recovery["Router Assembly & Stale-Deploy Recovery"]
    Guided_Tour_Catalogue_Runner -- "gates tour execution on the runtime feature flag" --> Runtime_Config_Observability_Readers
    Guided_Tour_Catalogue_Runner -- "runs only after the router has rendered the target route (anchor-driven, post-navigation)" --> Router_Assembly_Stale_Deploy_Recovery
    Router_Assembly_Stale_Deploy_Recovery -- "emits route-change telemetry through the observability store" --> Runtime_Config_Observability_Readers
```

## Details

Supplies the runtime configuration readers (API URL, tours-enabled flag, generic runtimeValue accessor), the guided-tour catalogue (step resolution, visibility filtering), the use-tour composable that drives tour start/progress, the stale-deploy detection and recovery hook, the router index (locale-prefixed route assembly, shell child routes, locale-less redirects), and the observability Faro config/store. This is the boot-time wiring layer that reads deployment-specific values, assembles the route table, and orchestrates the tour lifecycle.

### Runtime Config & Observability Readers
The single source of truth for deployment-overridable values. runtime-config.ts exposes the RuntimeConfig whitelist and the generic runtimeValue accessor (reads window.__APP_CONFIG set by the container's config.js, falling through to import.meta.env.VITE_*), plus typed readers readApiUrl and readToursEnabled. The observability config module derives the Faro/Umami configuration from the same runtime values, and store.ts exposes the resulting observability state as a Pinia store. This is the read-only, boot-time configuration spine that every other component consumes.

**Related Classes/Methods**:

- `src.infrastructure.runtime-config.runtimeValue`:46-50
- `src.infrastructure.runtime-config.readApiUrl`:58-60
- `src.infrastructure.runtime-config.readToursEnabled`:69-73
- `src.infrastructure.observability.config.readFaroConfig`:131-163

**Source Files:**

- `src/app/tours/use-tour.ts`
  - `src.app.tours.use-tour.useTour.startTour.isActive` (L123-L123) - Method
  - `src.app.tours.use-tour.useTour.startTour.then() callback.then() callback` (L132-L132) - Function
  - `src.app.tours.use-tour.useTour.startTour.then() callback` (L135-L159) - Function
  - `src.app.tours.use-tour.useTour.startTour.catch() callback` (L160-L163) - Function
- `src/infrastructure/observability/config.ts`
  - `src.infrastructure.observability.config.FaroConfig` (L14-L36) - Interface
  - `src.infrastructure.observability.config.UmamiConfig` (L41-L50) - Interface
  - `src.infrastructure.observability.config.originToRegExp` (L58-L61) - Function
  - `src.infrastructure.observability.config.readUmamiConfig` (L69-L84) - Function
  - `src.infrastructure.observability.config.readUmamiRequireConsent` (L93-L97) - Function
  - `src.infrastructure.observability.config.umamiOriginPattern` (L109-L113) - Function
  - `src.infrastructure.observability.config.propagationTargets` (L121-L123) - Function
  - `src.infrastructure.observability.config.readFaroConfig` (L131-L163) - Function
- `src/infrastructure/observability/store.ts`
  - `src.infrastructure.observability.store.SpanAttribute` (L72-L75) - Interface
  - `src.infrastructure.observability.store.OtlpPayload` (L80-L82) - Interface
  - `src.infrastructure.observability.store.spanAttributes` (L91-L95) - Class
  - `src.infrastructure.observability.store.flatMap() callback` (L93-L93) - Function
  - `src.infrastructure.observability.store.spanAttributes.flatMap() callback` (L95-L95) - Function
  - `src.infrastructure.observability.store.EventPayload` (L139-L142) - Interface
  - `src.infrastructure.observability.store.ApiRejectEnvelope` (L180-L187) - Interface
  - `src.infrastructure.observability.store.describeApiRejectError` (L210-L213) - Class
  - `src.infrastructure.observability.store.describeApiRejectError.filter() callback` (L212-L212) - Function
  - `src.infrastructure.observability.store.useObservabilityStore` (L236-L604) - Class
  - `src.infrastructure.observability.store.useObservabilityStore.defineStore('observability') callback` (L236-L604) - Function
  - `src.infrastructure.observability.store.defineStore('observability') callback.initFaro` (L299-L391) - Class
  - `src.infrastructure.observability.store.useObservabilityStore.defineStore('observability') callback.initFaro.then() callback` (L311-L373) - Function
  - `src.infrastructure.observability.store.useObservabilityStore.defineStore('observability') callback.initFaro.catch() callback` (L374-L388) - Function
  - `src.infrastructure.observability.store.defineStore('observability') callback.setFaroConsent` (L401-L424) - Class
  - `src.infrastructure.observability.store.useObservabilityStore.defineStore('observability') callback.setFaroConsent.then() callback` (L411-L419) - Function
  - `src.infrastructure.observability.store.useObservabilityStore.defineStore('observability') callback.setFaroConsent.catch() callback` (L421-L423) - Function
  - `src.infrastructure.observability.store.useObservabilityStore.defineStore('observability') callback.sendUmamiEvent` (L478-L486) - Class
  - `src.infrastructure.observability.store.useObservabilityStore.defineStore('observability') callback.sendUmamiEvent.catch() callback` (L482-L484) - Function
  - `src.infrastructure.observability.store.normalizeContext` (L612-L614) - Function
  - `src.infrastructure.observability.store.normalizeContext.mapValues() callback` (L613-L613) - Function
- `src/infrastructure/runtime-config.ts`
  - `src.infrastructure.runtime-config.RuntimeConfig` (L14-L35) - Interface
  - `src.infrastructure.runtime-config.runtimeValue` (L46-L50) - Function
  - `src.infrastructure.runtime-config.readApiUrl` (L58-L60) - Function
  - `src.infrastructure.runtime-config.readToursEnabled` (L69-L73) - Function
- `src/infrastructure/utils/formatters.ts`
  - `src.infrastructure.utils.formatters.AddressLineParts` (L268-L279) - Interface
- `src/infrastructure/utils/forms.ts`
  - `src.infrastructure.utils.forms.uploadThenClear.clears` (L215-L217) - Class
  - `src.infrastructure.utils.forms.uploadThenClear.clears.entries.filter() callback` (L216-L216) - Function
- `src/infrastructure/utils/list-row.ts`
  - `src.infrastructure.utils.list-row.createListStaleTracker.note.changed` (L57-L59) - Class
  - `src.infrastructure.utils.list-row.createListStaleTracker.note.changed.some() callback` (L58-L58) - Function
- `src/infrastructure/utils/logger.ts`
  - `src.infrastructure.utils.logger.resolveScopes` (L78-L89) - Class
  - `src.infrastructure.utils.logger.resolveScopes.map() callback` (L86-L86) - Function
- `src/infrastructure/utils/money.ts`
  - `src.infrastructure.utils.money.normalizeAmount.mark` (L176-L176) - Class
  - `src.infrastructure.utils.money.normalizeAmount.mark.parts.find() callback` (L176-L176) - Function
- `src/infrastructure/utils/sort.ts`
  - `src.infrastructure.utils.sort.sortTokensOf.tokens` (L86-L89) - Class
  - `src.infrastructure.utils.sort.sortTokensOf.tokens.map() callback` (L88-L88) - Function
  - `src.infrastructure.utils.sort.sortTokensOf.tokens.filter() callback` (L89-L89) - Function
  - `src.infrastructure.utils.sort.sortFieldsOf` (L100-L102) - Class
  - `src.infrastructure.utils.sort.sortFieldsOf.map() callback` (L101-L101) - Function
- `src/infrastructure/utils/use-link-token.ts`
  - `src.infrastructure.utils.use-link-token.useLinkTokenCleanup` (L44-L49) - Class
  - `src.infrastructure.utils.use-link-token.useLinkTokenCleanup.onMounted() callback` (L45-L48) - Function

### Guided-Tour Catalogue & Runner
The tour lifecycle engine. catalogue.ts builds the tour catalogue (catalogueOf/TOURS, merging shell welcome with module-declared tours), resolves a tour's ordered steps (stepsOfTour), and filters to steps whose data-tour anchor is actually on screen (visibleSteps). use-tour.ts is the single driver.js touchpoint: useTour exposes startTour/hasSeen, polls for anchors to appear (whenAnchored), translates visible steps into driver.js shape (driveSteps), enforces the readToursEnabled gate, and records the tour as seen per account/version. This is the per-role, anchor-driven tour orchestration that runs after boot.

**Related Classes/Methods**:

- `src.app.tours.catalogue.stepsOfTour`:110-116
- `src.app.tours.catalogue.visibleSteps`:126-129
- `src.app.tours.use-tour.useTour.whenAnchored`:101-110

**Source Files:**

- `src/app/tours/catalogue.ts`
  - `src.app.tours.catalogue.stepsOfTour` (L110-L116) - Class
  - `src.app.tours.catalogue.stepsOfTour.steps.filter() callback` (L112-L112) - Function
  - `src.app.tours.catalogue.stepsOfTour.toSorted() callback` (L114-L115) - Function
  - `src.app.tours.catalogue.visibleSteps` (L126-L129) - Class
  - `src.app.tours.catalogue.visibleSteps.steps.filter() callback` (L129-L129) - Function
- `src/app/tours/use-tour.ts`
  - `src.app.tours.use-tour.useTour.driveSteps` (L88-L92) - Class
  - `src.app.tours.use-tour.useTour.driveSteps.map() callback` (L89-L92) - Function
  - `src.app.tours.use-tour.useTour.whenAnchored` (L101-L110) - Class
  - `src.app.tours.use-tour.useTour.whenAnchored.<function>` (L102-L110) - Function
  - `src.app.tours.use-tour.startTour` (L119-L164) - Class
  - `src.app.tours.use-tour.startTour.then() callback` (L128-L133) - Function

### Router Assembly & Stale-Deploy Recovery
The route-table assembly and navigation-recovery layer. router/index.ts merges shell child routes (shellChildRoutes: Home, Error) with module-contributed routes via the kernel registry, asserts route uniqueness, and generates locale-less redirects (localeLessRedirects) that map a bare first path segment under the default locale. stale-deploy.ts provides the recovery hook for a stale deployed build: registerStaleDeployRecovery listens for Vite's vite:preloadError, and recoverFromStaleDeploy/clearStaleDeployMark perform a one-shot reload to the failed navigation's target. anchor.ts (waitForAnchor) supports hash-anchor scrolling. This is the boot-time route assembly plus the runtime navigation-failure recovery path.

**Related Classes/Methods**:

- `src.app.router.index.shellChildRoutes`:49-68
- `src.app.router.index.localeLessRedirects`:94-103
- `src.app.router.stale-deploy.registerStaleDeployRecovery`:52-57

**Source Files:**

- `src/app/router/anchor.ts`
  - `src.app.router.anchor.waitForAnchor.<function>.timer` (L39-L42) - Class
  - `src.app.router.anchor.waitForAnchor.<function>.timer.setTimeout() callback` (L39-L42) - Function
- `src/app/router/index.ts`
  - `src.app.router.index.shellChildRoutes` (L49-L68) - Class
  - `src.app.router.index.shellChildRoutes.component` (L65-L65) - Method
  - `src.app.router.index.localeLessRedirects` (L94-L103) - Class
  - `src.app.router.index.map() callback` (L97-L97) - Function
  - `src.app.router.index.localeLessRedirects.filter() callback` (L98-L98) - Function
  - `src.app.router.index.localeLessRedirects.map() callback` (L100-L103) - Function
  - `src.app.router.index.localeLessRedirects.map() callback.redirect` (L102-L102) - Method
  - `src.app.router.index.routes.redirect` (L156-L161) - Method
- `src/app/router/stale-deploy.ts`
  - `src.app.router.stale-deploy.registerStaleDeployRecovery` (L52-L57) - Class
  - `src.app.router.stale-deploy.registerStaleDeployRecovery.target.addEventListener('vite:preloadError') callback` (L53-L56) - Function
