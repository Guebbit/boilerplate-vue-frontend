---
tags:
  - 2brain
  - 2brain/arch
  - project/target-repo
type: architecture
component: Runtime_State_Shell_Navigation
---

```mermaid
graph LR
    Runtime_State_Adapters_Shell_Contracts["Runtime State Adapters & Shell Contracts"]
    Shell_Navigation_Tour_Orchestration["Shell Navigation & Tour Orchestration"]
    Remote_Config_Locale_Merge_Pipeline["Remote Config & Locale Merge Pipeline"]
    Runtime_State_Adapters_Shell_Contracts -- "Publishes reactive session, consent, and runtime config state for route gating and tour eligibility" --> Shell_Navigation_Tour_Orchestration
    Shell_Navigation_Tour_Orchestration -- "Invokes session restore and ability evaluation during route transition lifecycle" --> Runtime_State_Adapters_Shell_Contracts
    Remote_Config_Locale_Merge_Pipeline -- "Reads runtime config values to parameterize API endpoint and locale identity" --> Runtime_State_Adapters_Shell_Contracts
    Remote_Config_Locale_Merge_Pipeline -- "Supplies public config and merged locale messages for shell UI rendering and tour content" --> Shell_Navigation_Tour_Orchestration
```

## Details

The stateful runtime adapters that hold boot-time configuration, session identity, analytics consent, and locale overrides — plus the app-shell navigation helpers (nav item types, anchor routing, stale-deploy recovery, tour catalogue) that consume them. This is the 'read side' of the adapter layer: at boot, runtimeValue reads container-injected config, loadConfig fetches the public backend config once, the session store registers the credential a module declared, the consent store gates analytics, and the locale-overrides source merges runtime dictionary edits over the bundled floor.

### Runtime State Adapters & Shell Contracts
The core stateful adapters that hold boot-time configuration, session identity, and analytics consent — plus the type contracts (nav item shape, envelope, slot names) the shell consumes. This is the 'register and hold' half of the adapter layer: runtimeValue reads container-injected values with import.meta.env fallback, SessionCredential is the interface a module declares to the shell, useSessionStore exposes the reactive viewer + abilities, and useAnalyticsConsentStore holds the guest/account consent choice. The nav-item type and tour composable define the shell's navigable vocabulary.

**Related Classes/Methods**:

- `src.infrastructure.runtime-config.runtimeValue`:46-50
- `src.infrastructure.session.SessionCredential`:30-72
- `src.infrastructure.session.useSessionStore`:211-383
- `src.infrastructure.analytics-consent.useAnalyticsConsentStore`:87-224

**Source Files:**

- `src/app/components/app-nav-item.ts`
  - `src.app.components.app-nav-item.AppNavItem` (L15-L49) - Interface
- `src/app/tours/use-tour.ts`
  - `src.app.tours.use-tour.useTour.startTour.isActive` (L123-L123) - Method
  - `src.app.tours.use-tour.useTour.startTour.then() callback.then() callback` (L132-L132) - Function
  - `src.app.tours.use-tour.useTour.startTour.then() callback` (L135-L159) - Function
  - `src.app.tours.use-tour.useTour.startTour.catch() callback` (L160-L163) - Function
- `src/infrastructure/analytics-consent.ts`
  - `src.infrastructure.analytics-consent.useAnalyticsConsentStore` (L87-L224) - Class
  - `src.infrastructure.analytics-consent.useAnalyticsConsentStore.defineStore('analytics-consent') callback` (L87-L224) - Function
  - `src.infrastructure.analytics-consent.useAnalyticsConsentStore.defineStore('analytics-consent') callback.effective.computed() callback` (L103-L106) - Function
  - `src.infrastructure.analytics-consent.useAnalyticsConsentStore.defineStore('analytics-consent') callback.effectiveAnswer.computed() callback` (L112-L113) - Function
  - `src.infrastructure.analytics-consent.useAnalyticsConsentStore.defineStore('analytics-consent') callback.promptOpen.computed() callback` (L134-L134) - Function
- `src/infrastructure/http/envelope.ts`
  - `src.infrastructure.http.envelope.ApiErrorItem` (L19-L24) - Interface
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
- `src/infrastructure/session.ts`
  - `src.infrastructure.session.SessionCredential` (L30-L72) - Interface
  - `src.infrastructure.session.PackedAbilities` (L105-L122) - Interface
  - `src.infrastructure.session.SessionViewer` (L164-L206) - Interface
  - `src.infrastructure.session.useSessionStore` (L211-L383) - Class
  - `src.infrastructure.session.useSessionStore.defineStore('session') callback` (L211-L383) - Function
  - `src.infrastructure.session.useSessionStore.defineStore('session') callback.hasSession.computed() callback` (L221-L221) - Function
  - `src.infrastructure.session.useSessionStore.defineStore('session') callback.isAuth.computed() callback` (L228-L228) - Function
- `src/infrastructure/utils/formatters.ts`
  - `src.infrastructure.utils.formatters.AddressLineParts` (L268-L279) - Interface
- `src/infrastructure/utils/logger.ts`
  - `src.infrastructure.utils.logger.LogScopes` (L47-L51) - Interface
  - `src.infrastructure.utils.logger.resolveScopes` (L78-L89) - Class
  - `src.infrastructure.utils.logger.resolveScopes.map() callback` (L86-L86) - Function
- `src/kernel/slots.ts`
  - `src.kernel.slots.SlotNames` (L25-L60) - Interface
- `src/modules/notes/domain/publication.ts`
  - `src.modules.notes.domain.publication.Publication` (L21-L26) - Interface
- `src/modules/notes/module.ts`
  - `src.modules.notes.module.'@/infrastructure/utils/logger.ts'.LogScopes` (L25-L27) - Interface
- `src/modules/notes/provided.ts`
  - `src.modules.notes.provided.ProvidedNote` (L19-L26) - Interface
- `src/modules/site/module.ts`
  - `src.modules.site.module.'@/kernel/slots'.SlotNames` (L20-L36) - Interface
- `src/ui/composables/use-axios-upload-progress.ts`
  - `src.ui.composables.use-axios-upload-progress.AxiosUploadProgress` (L14-L32) - Interface
- `src/ui/composables/use-server-sort.ts`
  - `src.ui.composables.use-server-sort.useServerSort.sortBy.get` (L61-L61) - Method
- `src/ui/types.ts`
  - `src.ui.types.DetailFieldRow` (L54-L71) - Interface

### Shell Navigation & Tour Orchestration
The app-shell's navigable surface: the router's shellChildRoutes and redirect table, the stale-deploy recovery mechanism (listen for vite:preloadError, reload once via sessionStorage guard), the tour catalogue (ordered steps, visibility filtering), and the tour driver (startTour → driveSteps sequence). This group is the 'consume and drive' half — it reads the stateful adapters registered by Group 1 and translates them into user-facing navigation flows. The stale-deploy recovery is a self-contained event→action pipeline: browser event sets a flag, router error reads it, performs one reload, clears the mark.

**Related Classes/Methods**:

- `src.app.router.stale-deploy.registerStaleDeployRecovery`:52-57
- `src.app.tours.catalogue.stepsOfTour`:110-116
- `src.app.router.index.shellChildRoutes`:49-68

**Source Files:**

- `src/app/router/anchor.ts`
  - `src.app.router.anchor.waitForAnchor.<function>.timer` (L39-L42) - Class
  - `src.app.router.anchor.waitForAnchor.<function>.timer.setTimeout() callback` (L39-L42) - Function
- `src/app/router/index.ts`
  - `src.app.router.index.shellChildRoutes` (L49-L68) - Class
  - `src.app.router.index.shellChildRoutes.component` (L65-L65) - Method
  - `src.app.router.index.map() callback` (L97-L97) - Function
  - `src.app.router.index.routes.redirect` (L156-L161) - Method
- `src/app/router/stale-deploy.ts`
  - `src.app.router.stale-deploy.PreloadErrorSource` (L34-L39) - Interface
  - `src.app.router.stale-deploy.registerStaleDeployRecovery` (L52-L57) - Class
  - `src.app.router.stale-deploy.registerStaleDeployRecovery.target.addEventListener('vite:preloadError') callback` (L53-L56) - Function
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

### Remote Config & Locale Merge Pipeline
The 'fetch and merge' half of the adapter layer: loadConfig makes the single GET /config call (deduplicated via a module-level promise) and exposes publicConfig as a readonly ref; LocaleOverridesSource is the interface a module declares for runtime dictionary edits, and mergeRemoteLocales resolves the manifest + per-locale messages, merging them over the bundled floor with a 1.5 s boot-blocking budget. The reactive consent state lives here as the computed projections that the banner and trackers read. The sortTokensOf utility provides locale-aware token sorting for list rows. Every function resolves rather than rejects, so the app is fully usable when all of them return nothing (the offline floor).

**Related Classes/Methods**:

- `src.infrastructure.config.loadConfig`:34-46
- `src.infrastructure.locale-overrides.LocaleOverridesSource`:80-85

**Source Files:**

- `src/infrastructure/analytics-consent.ts`
  - `src.infrastructure.analytics-consent.defineStore('analytics-consent') callback.effective` (L103-L106) - Class
  - `src.infrastructure.analytics-consent.defineStore('analytics-consent') callback.effectiveAnswer` (L112-L114) - Class
  - `src.infrastructure.analytics-consent.defineStore('analytics-consent') callback.promptOpen` (L134-L134) - Class
- `src/infrastructure/config.ts`
  - `src.infrastructure.config.loadConfig` (L34-L46) - Class
  - `src.infrastructure.config.loadConfig.then() callback` (L36-L39) - Function
  - `src.infrastructure.config.loadConfig.catch() callback` (L40-L44) - Function
- `src/infrastructure/locale-overrides.ts`
  - `src.infrastructure.locale-overrides.RemoteLocaleList` (L59-L73) - Interface
  - `src.infrastructure.locale-overrides.LocaleOverridesSource` (L80-L85) - Interface
  - `src.infrastructure.locale-overrides.RemoteLocales` (L121-L133) - Interface
  - `src.infrastructure.locale-overrides.mergeRemoteLocales.then() callback.added` (L276-L276) - Class
  - `src.infrastructure.locale-overrides.mergeRemoteLocales.then() callback.added.target.filter() callback` (L276-L276) - Function
- `src/infrastructure/utils/list-row.ts`
  - `src.infrastructure.utils.list-row.createListStaleTracker.note.changed` (L57-L59) - Class
  - `src.infrastructure.utils.list-row.createListStaleTracker.note.changed.some() callback` (L58-L58) - Function
- `src/infrastructure/utils/sort.ts`
  - `src.infrastructure.utils.sort.sortTokensOf.tokens` (L86-L89) - Class
  - `src.infrastructure.utils.sort.sortTokensOf.tokens.map() callback` (L88-L88) - Function
  - `src.infrastructure.utils.sort.sortTokensOf.tokens.filter() callback` (L89-L89) - Function
  - `src.infrastructure.utils.sort.sortTokensOf.valid` (L90-L90) - Class
  - `src.infrastructure.utils.sort.sortTokensOf.valid.tokens.filter() callback` (L90-L90) - Function
