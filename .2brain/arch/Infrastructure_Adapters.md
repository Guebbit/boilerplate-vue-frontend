---
tags:
  - 2brain
  - 2brain/arch
  - project/target-repo
type: architecture
component: Infrastructure_Adapters
---

```mermaid
graph LR
    Runtime_State_Shell_Navigation["Runtime State & Shell Navigation"]
    Browser_API_Adapters_Transport["Browser API Adapters & Transport"]
    Module_Contract_Build_Tooling["Module Contract & Build Tooling"]
    Runtime_State_Shell_Navigation -- "Depends on the HTTP transport for the one-time config fetch and reads the storage inventory constants for consent gating" --> Browser_API_Adapters_Transport
    Browser_API_Adapters_Transport -- "Invokes the registered session-credential protocol and reads runtime config values to drive transport, guard, and tour decisions" --> Runtime_State_Shell_Navigation
    Module_Contract_Build_Tooling -- "Declares session-credential and locale-override protocols that the composition root registers into infrastructure singletons" --> Runtime_State_Shell_Navigation
    Module_Contract_Build_Tooling -- "Generates the browser-storage inventory at build time that the privacy page and consent gate render at runtime" --> Browser_API_Adapters_Transport
    click Runtime_State_Shell_Navigation href "./Runtime_State_Shell_Navigation.md" "Details"
    click Browser_API_Adapters_Transport href "./Browser_API_Adapters_Transport.md" "Details"
```

## Details

Provides the thin adapter layer that isolates the application from external browser/runtime concerns — persistent browser storage, runtime config loading, Server-Sent Events client, analytics consent gating, and locale-override sourcing — while also housing app-shell navigation helpers (nav items, language switch, auth guards, anchor routing, stale-deploy detection) that depend on those adapters.

### Runtime State & Shell Navigation [[Expand]](./Runtime_State_Shell_Navigation.md)
The stateful runtime adapters that hold boot-time configuration, session identity, analytics consent, and locale overrides — plus the app-shell navigation helpers (nav item types, anchor routing, stale-deploy recovery, tour catalogue) that consume them. This is the 'read side' of the adapter layer: at boot, runtimeValue reads container-injected config, loadConfig fetches the public backend config once, the session store registers the credential a module declared, the consent store gates analytics, and the locale-overrides source merges runtime dictionary edits over the bundled floor.

**Related Classes/Methods**:

- `src.infrastructure.runtime-config.runtimeValue`:46-50
- `src.infrastructure.config.loadConfig`:34-46
- `src.infrastructure.analytics-consent.useAnalyticsConsentStore`:87-224
- `src.infrastructure.session.SessionCredential`:30-72
- `src.infrastructure.locale-overrides.LocaleOverridesSource`:80-85

**Source Files:**

- `src/app/components/app-nav-item.ts`
  - `src.app.components.app-nav-item.AppNavItem` (L15-L49) - Interface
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
  - `src.app.tours.use-tour.useTour.startTour.isActive` (L123-L123) - Method
  - `src.app.tours.use-tour.startTour.then() callback` (L128-L133) - Function
  - `src.app.tours.use-tour.useTour.startTour.then() callback.then() callback` (L132-L132) - Function
  - `src.app.tours.use-tour.useTour.startTour.then() callback` (L135-L159) - Function
  - `src.app.tours.use-tour.useTour.startTour.catch() callback` (L160-L163) - Function
- `src/infrastructure/analytics-consent.ts`
  - `src.infrastructure.analytics-consent.useAnalyticsConsentStore` (L87-L224) - Class
  - `src.infrastructure.analytics-consent.useAnalyticsConsentStore.defineStore('analytics-consent') callback` (L87-L224) - Function
  - `src.infrastructure.analytics-consent.defineStore('analytics-consent') callback.effective` (L103-L106) - Class
  - `src.infrastructure.analytics-consent.useAnalyticsConsentStore.defineStore('analytics-consent') callback.effective.computed() callback` (L103-L106) - Function
  - `src.infrastructure.analytics-consent.useAnalyticsConsentStore.defineStore('analytics-consent') callback.effectiveAnswer.computed() callback` (L112-L113) - Function
  - `src.infrastructure.analytics-consent.defineStore('analytics-consent') callback.effectiveAnswer` (L112-L114) - Class
  - `src.infrastructure.analytics-consent.defineStore('analytics-consent') callback.promptOpen` (L134-L134) - Class
  - `src.infrastructure.analytics-consent.useAnalyticsConsentStore.defineStore('analytics-consent') callback.promptOpen.computed() callback` (L134-L134) - Function
- `src/infrastructure/config.ts`
  - `src.infrastructure.config.loadConfig` (L34-L46) - Class
  - `src.infrastructure.config.loadConfig.then() callback` (L36-L39) - Function
  - `src.infrastructure.config.loadConfig.catch() callback` (L40-L44) - Function
- `src/infrastructure/http/envelope.ts`
  - `src.infrastructure.http.envelope.ApiErrorItem` (L19-L24) - Interface
- `src/infrastructure/locale-overrides.ts`
  - `src.infrastructure.locale-overrides.RemoteLocaleList` (L59-L73) - Interface
  - `src.infrastructure.locale-overrides.LocaleOverridesSource` (L80-L85) - Interface
  - `src.infrastructure.locale-overrides.RemoteLocales` (L121-L133) - Interface
  - `src.infrastructure.locale-overrides.mergeRemoteLocales.then() callback.added` (L276-L276) - Class
  - `src.infrastructure.locale-overrides.mergeRemoteLocales.then() callback.added.target.filter() callback` (L276-L276) - Function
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
- `src/infrastructure/utils/list-row.ts`
  - `src.infrastructure.utils.list-row.createListStaleTracker.note.changed` (L57-L59) - Class
  - `src.infrastructure.utils.list-row.createListStaleTracker.note.changed.some() callback` (L58-L58) - Function
- `src/infrastructure/utils/logger.ts`
  - `src.infrastructure.utils.logger.LogScopes` (L47-L51) - Interface
  - `src.infrastructure.utils.logger.resolveScopes` (L78-L89) - Class
  - `src.infrastructure.utils.logger.resolveScopes.map() callback` (L86-L86) - Function
- `src/infrastructure/utils/sort.ts`
  - `src.infrastructure.utils.sort.sortTokensOf.tokens` (L86-L89) - Class
  - `src.infrastructure.utils.sort.sortTokensOf.tokens.map() callback` (L88-L88) - Function
  - `src.infrastructure.utils.sort.sortTokensOf.tokens.filter() callback` (L89-L89) - Function
  - `src.infrastructure.utils.sort.sortTokensOf.valid` (L90-L90) - Class
  - `src.infrastructure.utils.sort.sortTokensOf.valid.tokens.filter() callback` (L90-L90) - Function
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

### Browser API Adapters & Transport [[Expand]](./Browser_API_Adapters_Transport.md)
The thin adapters over raw browser APIs — the storage inventory (every cookie/key the app leaves, with necessity and condition metadata), the SSE client factory (persistent EventSource with contract validation and auto-reconnect), and the HTTP client installation (interceptors, single-flight, step-up, antibot). Alongside these adapters live the app-shell interaction helpers: the language-switch composable, the auth guard (tryRestoreAuth calls the registered credential's restore), and the tour-seen tracking. This is the 'write side' and 'transport side' of the adapter layer.

**Related Classes/Methods**:

- `src.infrastructure.browser-storage.browserStorageFor`:107-111
- `src.infrastructure.create-sse-client.createSseClient`:128-213
- `src.app.guards.authentications.tryRestoreAuth`:106-110

**Source Files:**

- `src/app/components/use-language-switch.ts`
  - `src.app.components.use-language-switch.switchLanguage` (L53-L69) - Class
  - `src.app.components.use-language-switch.useLanguageSwitch.switchLanguage.catch() callback` (L67-L67) - Function
  - `src.app.components.use-language-switch.choiceLabel` (L76-L77) - Class
  - `src.app.components.use-language-switch.useLanguageSwitch.choiceLabel.t` (L77-L77) - Method
  - `src.app.components.use-language-switch.useLanguageSwitch.choiceLabel.te` (L77-L77) - Method
- `src/app/guards/authentications.ts`
  - `src.app.guards.authentications.'vue-router'.RouteMeta` (L66-L92) - Interface
  - `src.app.guards.authentications.tryRestoreAuth` (L106-L110) - Class
  - `src.app.guards.authentications.tryRestoreAuth.then() callback` (L109-L109) - Function
  - `src.app.guards.authentications.tryRestoreAuth.catch() callback` (L110-L110) - Function
- `src/i18n/language-label.ts`
  - `src.i18n.language-label.Translator` (L12-L15) - Interface
- `src/infrastructure/browser-storage.ts`
  - `src.infrastructure.browser-storage.BrowserStorageItem` (L42-L74) - Interface
  - `src.infrastructure.browser-storage.BROWSER_STORAGE_ITEMS` (L94-L96) - Class
  - `src.infrastructure.browser-storage.BROWSER_STORAGE_ITEMS.BROWSER_STORAGE_DATA.map() callback` (L95-L95) - Function
  - `src.infrastructure.browser-storage.browserStorageFor` (L107-L111) - Class
  - `src.infrastructure.browser-storage.browserStorageFor.BROWSER_STORAGE_ITEMS.filter() callback` (L111-L111) - Function
- `src/infrastructure/create-sse-client.ts`
  - `src.infrastructure.create-sse-client.SseClientCallbacks` (L31-L45) - Interface
  - `src.infrastructure.create-sse-client.SseClient` (L50-L52) - Interface
  - `src.infrastructure.create-sse-client.createSseClient` (L128-L213) - Class
  - `src.infrastructure.create-sse-client.createSseClient.open` (L156-L189) - Class
  - `src.infrastructure.create-sse-client.createSseClient.open.source.addEventListener('open') callback` (L165-L168) - Function
  - `src.infrastructure.create-sse-client.createSseClient.open.source.addEventListener('error') callback` (L169-L173) - Function
  - `src.infrastructure.create-sse-client.createSseClient.open.source.addEventListener() callback` (L177-L187) - Function
  - `src.infrastructure.create-sse-client.createSseClient.close` (L207-L211) - Method
- `src/infrastructure/http/index.ts`
  - `src.infrastructure.http.index.send` (L24-L39) - Class
  - `src.infrastructure.http.index.send.then() callback` (L25-L39) - Function
  - `src.infrastructure.http.index.orvalMutator` (L60-L76) - Class
  - `src.infrastructure.http.index.orvalMutator.then() callback` (L74-L74) - Function
- `src/infrastructure/http/install.ts`
  - `src.infrastructure.http.install.installHttpInterceptors` (L20-L47) - Class
  - `src.infrastructure.http.install.installHttpInterceptors.instance.interceptors.response.use() callback` (L36-L38) - Function
- `src/infrastructure/http/interceptors.ts`
  - `src.infrastructure.http.interceptors.onResponseReject` (L257-L262) - Class
  - `src.infrastructure.http.interceptors.onResponseReject.then() callback` (L260-L261) - Function
- `src/infrastructure/http/problem.ts`
  - `src.infrastructure.http.problem.readProblemBody` (L46-L58) - Class
  - `src.infrastructure.http.problem.readProblemBody.then() callback` (L56-L56) - Function
- `src/infrastructure/http/reauth-prompt.ts`
  - `src.infrastructure.http.reauth-prompt.PendingStepUp` (L18-L33) - Interface
  - `src.infrastructure.http.reauth-prompt.useReauthPromptStore` (L42-L98) - Class
  - `src.infrastructure.http.reauth-prompt.useReauthPromptStore.defineStore('reauth-prompt') callback` (L42-L98) - Function
  - `src.infrastructure.http.reauth-prompt.defineStore('reauth-prompt') callback.isOpen` (L51-L51) - Class
  - `src.infrastructure.http.reauth-prompt.useReauthPromptStore.defineStore('reauth-prompt') callback.isOpen.computed() callback` (L51-L51) - Function
  - `src.infrastructure.http.reauth-prompt.defineStore('reauth-prompt') callback.requiredMethods` (L56-L56) - Class
  - `src.infrastructure.http.reauth-prompt.useReauthPromptStore.defineStore('reauth-prompt') callback.requiredMethods.computed() callback` (L56-L56) - Function
  - `src.infrastructure.http.reauth-prompt.defineStore('reauth-prompt') callback.requestStepUp` (L65-L68) - Class
  - `src.infrastructure.http.reauth-prompt.useReauthPromptStore.defineStore('reauth-prompt') callback.requestStepUp.<function>` (L66-L68) - Function
  - `src.infrastructure.http.reauth-prompt.useReauthPromptStore.defineStore('reauth-prompt') callback.useResetOnViewerChange() callback` (L95-L95) - Function
- `src/infrastructure/http/response-schema-map.ts`
  - `src.infrastructure.http.response-schema-map.ResponseSchemaRoute` (L44-L63) - Interface
  - `src.infrastructure.http.response-schema-map.then() callback` (L217-L218) - Function
  - `src.infrastructure.http.response-schema-map.findRoute` (L231-L240) - Class
  - `src.infrastructure.http.response-schema-map.findRoute.routeSchemas.find() callback` (L238-L238) - Function
- `src/infrastructure/http/single-flight.ts`
  - `src.infrastructure.http.single-flight.singleFlight` (L15-L23) - Class
  - `src.infrastructure.http.single-flight.singleFlight.<function>` (L17-L22) - Function
  - `src.infrastructure.http.single-flight.singleFlight.<function>.finally() callback` (L18-L20) - Function
- `src/infrastructure/http/step-up.ts`
  - `src.infrastructure.http.step-up.requestFreshSession.singleFlight() callback` (L44-L45) - Function
  - `src.infrastructure.http.step-up.requestFreshSession` (L44-L46) - Class
  - `src.infrastructure.http.step-up.methodsOf` (L54-L59) - Class
  - `src.infrastructure.http.step-up.methodsOf.methods.filter() callback` (L57-L57) - Function
  - `src.infrastructure.http.step-up.onResponseRejectWithStepUp` (L70-L111) - Class
  - `src.infrastructure.http.step-up.onResponseRejectWithStepUp.then() callback` (L77-L111) - Function
  - `src.infrastructure.http.step-up.onResponseRejectWithStepUp.then() callback.catch() callback` (L96-L96) - Function
  - `src.infrastructure.http.step-up.onResponseRejectWithStepUp.then() callback.then() callback` (L98-L106) - Function
- `src/infrastructure/http/validate.ts`
  - `src.infrastructure.http.validate.formatContractIssues` (L82-L85) - Class
  - `src.infrastructure.http.validate.formatContractIssues.issues.map() callback` (L85-L85) - Function
- `src/infrastructure/session.ts`
  - `src.infrastructure.session.SessionCredential.authorize` (L37-L37) - Method
  - `src.infrastructure.session.SessionCredential.hasSession` (L41-L41) - Method
  - `src.infrastructure.session.SessionCredential.restore` (L48-L48) - Method
  - `src.infrastructure.session.SessionCredential.onUnauthorized` (L57-L60) - Method
  - `src.infrastructure.session.SessionCredential.noteActivity` (L64-L64) - Method
  - `src.infrastructure.session.SessionCredential.persistLocale` (L71-L71) - Method
  - `src.infrastructure.session.defineStore('session') callback.hasSession` (L221-L221) - Class
  - `src.infrastructure.session.defineStore('session') callback.isAuth` (L228-L228) - Class
- `src/infrastructure/tour-seen.ts`
  - `src.infrastructure.tour-seen.readKeys` (L55-L62) - Class
  - `src.infrastructure.tour-seen.readKeys.filter() callback` (L61-L61) - Function
  - `src.infrastructure.tour-seen.keys` (L82-L82) - Class
  - `src.infrastructure.tour-seen.markTourSeen.keys.filter() callback` (L82-L82) - Function
- `src/infrastructure/utils/forms.ts`
  - `src.infrastructure.utils.forms.filter() callback` (L114-L114) - Function
  - `src.infrastructure.utils.forms.uploadThenClear` (L205-L224) - Class
  - `src.infrastructure.utils.forms.uploadThenClear.rest` (L218-L220) - Class
  - `src.infrastructure.utils.forms.uploadThenClear.rest.entries.filter() callback` (L219-L219) - Function
  - `src.infrastructure.utils.forms.uploadThenClear.then() callback` (L221-L222) - Function
  - `src.infrastructure.utils.forms.omitNulls` (L235-L241) - Class
  - `src.infrastructure.utils.forms.omitNulls.keys.filter() callback` (L240-L240) - Function
  - `src.infrastructure.utils.forms.omitNulls.map() callback` (L240-L240) - Function
- `src/infrastructure/utils/use-link-token.ts`
  - `src.infrastructure.utils.use-link-token.useLinkTokenCleanup` (L44-L49) - Class
  - `src.infrastructure.utils.use-link-token.useLinkTokenCleanup.onMounted() callback` (L45-L48) - Function
- `src/infrastructure/utils/use-reset-on-viewer-change.ts`
  - `src.infrastructure.utils.use-reset-on-viewer-change.useResetOnViewerChange` (L22-L35) - Class
  - `src.infrastructure.utils.use-reset-on-viewer-change.watch() callback` (L30-L30) - Function
  - `src.infrastructure.utils.use-reset-on-viewer-change.useResetOnViewerChange.watch() callback` (L31-L33) - Function
- `src/modules/admin-key/session.ts`
  - `src.modules.admin-key.session.adminKeySession` (L85-L118) - Class
  - `src.modules.admin-key.session.adminKeySession.authorize` (L87-L89) - Method
  - `src.modules.admin-key.session.adminKeySession.hasSession` (L91-L91) - Method
  - `src.modules.admin-key.session.adminKeySession.restore` (L93-L96) - Method
  - `src.modules.admin-key.session.adminKeySession.onUnauthorized` (L105-L115) - Method
  - `src.modules.admin-key.session.adminKeySession.noteActivity` (L117-L117) - Method

### Module Contract & Build Tooling
The kernel's module registry contract (AppModule) that defines what every domain module must declare to the shell — routes, navigation entries, session credential, locale overrides, tours, audit targets, event targets — and the build tooling that generates the specs and baselines the adapters consume at runtime. generate-spec.ts produces the shared-rules YAML spec from the module declarations; pull-baseline.ts fetches the Lighthouse performance baseline for regression comparison.

**Related Classes/Methods**:

- `src.kernel.registry.AppModule`:249-367
- `src.kernel.registry.AppNavigationEntry`:55-137
- `src.kernel.registry.collectModuleTourDefinitions`:518-521

**Source Files:**

- `scripts/contracts/shared-rules/generate-spec.ts`
  - `scripts.contracts.shared-rules.generate-spec.GeneratedExport` (L19-L28) - Interface
  - `scripts.contracts.shared-rules.generate-spec.GenerateSpec` (L31-L36) - Interface
  - `scripts.contracts.shared-rules.generate-spec.KeyedEntry` (L39-L44) - Interface
- `scripts/lighthouse/pull-baseline.ts`
  - `scripts.lighthouse.pull-baseline.then() callback` (L24-L26) - Function
  - `scripts.lighthouse.pull-baseline.catch() callback` (L27-L32) - Function
- `src/kernel/registry.ts`
  - `src.kernel.registry.AppNavigationEntry` (L55-L137) - Interface
  - `src.kernel.registry.AppTourStep` (L146-L179) - Interface
  - `src.kernel.registry.AppTourDefinition` (L186-L197) - Interface
  - `src.kernel.registry.AppDevelopmentLine` (L202-L220) - Interface
  - `src.kernel.registry.AppDevelopmentBlock` (L225-L237) - Interface
  - `src.kernel.registry.AppModule` (L249-L367) - Interface
  - `src.kernel.registry.collectModuleTours` (L477-L478) - Class
  - `src.kernel.registry.collectModuleTours.appModules.flatMap() callback` (L478-L478) - Function
  - `src.kernel.registry.collectModuleAuditTargets` (L509-L510) - Class
  - `src.kernel.registry.collectModuleAuditTargets.mergeDeclared('Audit target type') callback` (L510-L510) - Function
  - `src.kernel.registry.collectModuleTourDefinitions` (L518-L521) - Class
  - `src.kernel.registry.collectModuleTourDefinitions.mergeDeclared('Tour') callback` (L521-L521) - Function
  - `src.kernel.registry.collectModuleEventTargets` (L545-L548) - Class
  - `src.kernel.registry.collectModuleEventTargets.mergeDeclared('Event target') callback` (L548-L548) - Function
- `src/ui/organisms/data-table-headers.ts`
  - `src.ui.organisms.data-table-headers.CoreDataTableFieldHeader` (L17-L37) - Interface
  - `src.ui.organisms.data-table-headers.CoreDataTableSyntheticHeader` (L46-L67) - Interface
- `src/vite-env.d.ts`
  - `src.vite-env.d.ViteTypeOptions` (L13-L15) - Interface
  - `src.vite-env.d.ImportMetaEnv` (L22-L47) - Interface
