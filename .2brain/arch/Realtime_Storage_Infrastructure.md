---
tags:
  - 2brain
  - 2brain/arch
  - project/target-repo
type: architecture
component: Realtime_Storage_Infrastructure
---

```mermaid
graph LR
    Runtime_Configuration_Tour_Orchestration["Runtime Configuration & Tour Orchestration"]
    Locale_Dictionary_Management["Locale Dictionary Management"]
    Realtime_SSE_Persistent_Storage_Adapters["Realtime SSE & Persistent Storage Adapters"]
    Runtime_Configuration_Tour_Orchestration -- "Route table assembly — shell router pulls locales module routes into the locale-prefixed route tree" --> Locale_Dictionary_Management
    Runtime_Configuration_Tour_Orchestration -- "Tour persistence and stale-deploy state via browser storage adapters" --> Realtime_SSE_Persistent_Storage_Adapters
    Locale_Dictionary_Management -- "Dictionary data flows through the i18n runtime to supply translated route titles and tour step text" --> Runtime_Configuration_Tour_Orchestration
    Locale_Dictionary_Management -- "REST data access via shared HTTP client, Zod contract validation, and safe-storage cache" --> Realtime_SSE_Persistent_Storage_Adapters
    Realtime_SSE_Persistent_Storage_Adapters -- "Kernel registry aggregation and runtime config readers supply the boot-time wiring layer" --> Runtime_Configuration_Tour_Orchestration
    click Runtime_Configuration_Tour_Orchestration href "./Runtime_Configuration_Tour_Orchestration.md" "Details"
```

## Details

Supplies the infrastructure adapters for realtime communication (SSE client with typed callbacks), persistent browser storage, runtime-config readers (API URL, tours-enabled flag), tour-seen tracking, stale-deploy detection, and the catalogue/anchor helpers that domain modules consume for event targeting and audit collection.

### Runtime Configuration & Tour Orchestration [[Expand]](./Runtime_Configuration_Tour_Orchestration.md)
Supplies the runtime configuration readers (API URL, tours-enabled flag, generic runtimeValue accessor), the guided-tour catalogue (step resolution, visibility filtering), the use-tour composable that drives tour start/progress, the stale-deploy detection and recovery hook, the router index (locale-prefixed route assembly, shell child routes, locale-less redirects), and the observability Faro config/store. This is the boot-time wiring layer that reads deployment-specific values, assembles the route table, and orchestrates the tour lifecycle.

**Related Classes/Methods**:

- `src.infrastructure.runtime-config.runtimeValue`:46-50
- `src.app.tours.catalogue.stepsOfTour`:110-116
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

### Locale Dictionary Management
The locales domain module's dictionary engine: flattens nested JSON dictionaries into flat key-value rows, folds numeric-path nodes, detects duplicate keys, and exposes the Pinia store (useLocalesStore) that fetches the API dictionary, the bundled (offline) dictionary, refreshes a tag, and resolves post-refresh state. This is the data layer behind the admin locale editor that transforms raw dictionary JSON into an editable row model and manages the fetch/refresh lifecycle against the generated @api client.

**Related Classes/Methods**:

- `src.modules.locales.dictionaries.flattenDictionary`:39-50
- `src.modules.locales.dictionaries.foldNumericNodes`:118-134
- `src.modules.locales.store.useLocalesStore`:157-580
- `src.modules.locales.dictionaries.findDuplicateKey`:61-62

**Source Files:**

- `src/modules/locales/dictionaries.ts`
  - `src.modules.locales.dictionaries.DictionaryRow` (L23-L26) - Interface
  - `src.modules.locales.dictionaries.flattenDictionary` (L39-L50) - Class
  - `src.modules.locales.dictionaries.flattenDictionary.flatMap() callback` (L44-L50) - Function
  - `src.modules.locales.dictionaries.findDuplicateKey` (L61-L62) - Class
  - `src.modules.locales.dictionaries.findDuplicateKey.keys.find() callback` (L62-L62) - Function
  - `src.modules.locales.dictionaries.foldNumericNodes` (L118-L134) - Class
  - `src.modules.locales.dictionaries.foldNumericNodes.folded` (L122-L127) - Class
  - `src.modules.locales.dictionaries.foldNumericNodes.folded.map() callback` (L123-L126) - Function
  - `src.modules.locales.dictionaries.foldNumericNodes.keys.every() callback` (L129-L129) - Function
  - `src.modules.locales.dictionaries.foldNumericNodes.keys.toSorted() callback` (L131-L131) - Function
  - `src.modules.locales.dictionaries.foldNumericNodes.map() callback` (L132-L132) - Function
- `src/modules/locales/domain/translation-drafts.ts`
  - `src.modules.locales.domain.translation-drafts.toUpdateEntityTranslationsBody` (L23-L41) - Class
  - `src.modules.locales.domain.translation-drafts.toUpdateEntityTranslationsBody.map() callback` (L27-L40) - Function
  - `src.modules.locales.domain.translation-drafts.toUpdateEntityTranslationsBody.map() callback.fields.map() callback` (L33-L36) - Function
- `src/modules/locales/store.ts`
  - `src.modules.locales.store.LocaleEntriesFilters` (L57-L61) - Interface
  - `src.modules.locales.store.fetchApiDictionary` (L77-L86) - Class
  - `src.modules.locales.store.fetchApiDictionary.then() callback` (L79-L84) - Function
  - `src.modules.locales.store.fetchApiDictionary.then() callback.map() callback` (L82-L82) - Function
  - `src.modules.locales.store.fetchApiDictionary.catch() callback` (L86-L86) - Function
  - `src.modules.locales.store.fetchBundledDictionary` (L95-L98) - Class
  - `src.modules.locales.store.fetchBundledDictionary.then() callback` (L96-L97) - Function
  - `src.modules.locales.store.fetchBundledDictionary.then() callback.map() callback` (L97-L97) - Function
  - `src.modules.locales.store.refreshDictionaryTag` (L123-L124) - Class
  - `src.modules.locales.store.refreshDictionaryTag.then() callback` (L124-L124) - Function
  - `src.modules.locales.store.resolveAfterTagRefresh` (L136-L140) - Class
  - `src.modules.locales.store.resolveAfterTagRefresh.then() callback` (L139-L139) - Function
  - `src.modules.locales.store.useLocalesStore` (L157-L580) - Class
  - `src.modules.locales.store.useLocalesStore.defineStore('locales') callback` (L157-L580) - Function
  - `src.modules.locales.store.defineStore('locales') callback.backendApp` (L228-L230) - Class
  - `src.modules.locales.store.useLocalesStore.defineStore('locales') callback.backendApp.computed() callback` (L229-L229) - Function
  - `src.modules.locales.store.useLocalesStore.defineStore('locales') callback.backendApp.computed() callback.apps.value.find() callback` (L229-L229) - Function
  - `src.modules.locales.store.defineStore('locales') callback.appLabel` (L238-L238) - Class
  - `src.modules.locales.store.useLocalesStore.defineStore('locales') callback.appLabel.apps.value.find() callback` (L238-L238) - Function
  - `src.modules.locales.store.defineStore('locales') callback.fetchApps` (L245-L251) - Class
  - `src.modules.locales.store.useLocalesStore.defineStore('locales') callback.fetchApps.fetchAny() callback` (L246-L250) - Function
  - `src.modules.locales.store.useLocalesStore.defineStore('locales') callback.fetchApps.fetchAny() callback.then() callback` (L247-L250) - Function
  - `src.modules.locales.store.useLocalesStore.defineStore('locales') callback.upsertLanguage` (L269-L275) - Class
  - `src.modules.locales.store.useLocalesStore.defineStore('locales') callback.upsertLanguage.capabilities.value.filter() callback` (L271-L271) - Function
  - `src.modules.locales.store.useLocalesStore.defineStore('locales') callback.upsertLanguage.toSorted() callback` (L273-L273) - Function
  - `src.modules.locales.store.defineStore('locales') callback.fetchLanguages` (L282-L290) - Class
  - `src.modules.locales.store.useLocalesStore.defineStore('locales') callback.fetchLanguages.fetchAny() callback` (L283-L289) - Function
  - `src.modules.locales.store.useLocalesStore.defineStore('locales') callback.fetchLanguages.fetchAny() callback.then() callback` (L284-L289) - Function
  - `src.modules.locales.store.defineStore('locales') callback.fetchLanguage` (L298-L299) - Class
  - `src.modules.locales.store.useLocalesStore.defineStore('locales') callback.fetchLanguage.fetchAny() callback` (L299-L299) - Function
  - `src.modules.locales.store.useLocalesStore.defineStore('locales') callback.fetchLanguage.fetchAny() callback.then() callback` (L299-L299) - Function
  - `src.modules.locales.store.defineStore('locales') callback.createLanguage` (L307-L308) - Class
  - `src.modules.locales.store.useLocalesStore.defineStore('locales') callback.createLanguage.fetchAny() callback` (L308-L308) - Function
  - `src.modules.locales.store.useLocalesStore.defineStore('locales') callback.createLanguage.fetchAny() callback.then() callback` (L308-L308) - Function
  - `src.modules.locales.store.defineStore('locales') callback.editLanguage` (L320-L321) - Class
  - `src.modules.locales.store.useLocalesStore.defineStore('locales') callback.editLanguage.fetchAny() callback` (L321-L321) - Function
  - `src.modules.locales.store.useLocalesStore.defineStore('locales') callback.editLanguage.fetchAny() callback.then() callback` (L321-L321) - Function
  - `src.modules.locales.store.defineStore('locales') callback.activateLanguage` (L329-L330) - Class
  - `src.modules.locales.store.useLocalesStore.defineStore('locales') callback.activateLanguage.fetchAny() callback` (L330-L330) - Function
  - `src.modules.locales.store.useLocalesStore.defineStore('locales') callback.activateLanguage.fetchAny() callback.then() callback` (L330-L330) - Function
  - `src.modules.locales.store.defineStore('locales') callback.deactivateLanguage` (L338-L339) - Class
  - `src.modules.locales.store.useLocalesStore.defineStore('locales') callback.deactivateLanguage.fetchAny() callback` (L339-L339) - Function
  - `src.modules.locales.store.useLocalesStore.defineStore('locales') callback.deactivateLanguage.fetchAny() callback.then() callback` (L339-L339) - Function
  - `src.modules.locales.store.useLocalesStore.defineStore('locales') callback.forgetLanguage` (L347-L349) - Class
  - `src.modules.locales.store.useLocalesStore.defineStore('locales') callback.forgetLanguage.capabilities.value.filter() callback` (L348-L348) - Function
  - `src.modules.locales.store.defineStore('locales') callback.removeLanguage` (L359-L364) - Class
  - `src.modules.locales.store.useLocalesStore.defineStore('locales') callback.removeLanguage.fetchAny() callback` (L360-L363) - Function
  - `src.modules.locales.store.useLocalesStore.defineStore('locales') callback.removeLanguage.fetchAny() callback.then() callback` (L361-L363) - Function
  - `src.modules.locales.store.defineStore('locales') callback.addEntry` (L377-L390) - Class
  - `src.modules.locales.store.useLocalesStore.defineStore('locales') callback.addEntry.fetchAny() callback` (L378-L389) - Function
  - `src.modules.locales.store.useLocalesStore.defineStore('locales') callback.addEntry.fetchAny() callback.then() callback` (L379-L389) - Function
  - `src.modules.locales.store.defineStore('locales') callback.editEntry` (L401-L408) - Class
  - `src.modules.locales.store.useLocalesStore.defineStore('locales') callback.editEntry.fetchAny() callback` (L402-L407) - Function
  - `src.modules.locales.store.useLocalesStore.defineStore('locales') callback.editEntry.fetchAny() callback.then() callback` (L403-L407) - Function
  - `src.modules.locales.store.defineStore('locales') callback.removeEntry` (L418-L422) - Class
  - `src.modules.locales.store.useLocalesStore.defineStore('locales') callback.removeEntry.deleteTarget() callback` (L419-L419) - Function
  - `src.modules.locales.store.useLocalesStore.defineStore('locales') callback.removeEntry.then() callback` (L419-L421) - Function
  - `src.modules.locales.store.defineStore('locales') callback.importEntries` (L440-L468) - Class
  - `src.modules.locales.store.useLocalesStore.defineStore('locales') callback.importEntries.entries` (L450-L450) - Class
  - `src.modules.locales.store.useLocalesStore.defineStore('locales') callback.importEntries.entries.rows.map() callback` (L450-L450) - Function
  - `src.modules.locales.store.useLocalesStore.defineStore('locales') callback.importEntries.fetchAny() callback` (L457-L466) - Function
  - `src.modules.locales.store.useLocalesStore.defineStore('locales') callback.importEntries.fetchAny() callback.then() callback` (L461-L466) - Function
  - `src.modules.locales.store.defineStore('locales') callback.fetchAllEntries` (L482-L492) - Class
  - `src.modules.locales.store.useLocalesStore.defineStore('locales') callback.fetchAllEntries.fetchAny() callback` (L483-L492) - Function
  - `src.modules.locales.store.useLocalesStore.defineStore('locales') callback.fetchAllEntries.fetchAny() callback.collect` (L485-L490) - Class
  - `src.modules.locales.store.useLocalesStore.defineStore('locales') callback.fetchAllEntries.fetchAny() callback.collect.then() callback` (L486-L490) - Function
  - `src.modules.locales.store.defineStore('locales') callback.fetchEntityTranslations` (L506-L510) - Class
  - `src.modules.locales.store.useLocalesStore.defineStore('locales') callback.fetchEntityTranslations.fetchAny() callback` (L510-L510) - Function
  - `src.modules.locales.store.useLocalesStore.defineStore('locales') callback.saveEntityTranslations.fetchAny() callback` (L528-L528) - Function
  - `src.modules.locales.store.defineStore('locales') callback.savingEntityTranslations` (L542-L542) - Class
  - `src.modules.locales.store.useLocalesStore.defineStore('locales') callback.savingEntityTranslations.computed() callback` (L542-L542) - Function

### Realtime SSE & Persistent Storage Adapters
The core infrastructure adapters for realtime and persistent state: the typed SSE client (createSseClient) that opens a credential-bearing EventSource, validates each frame against the AsyncAPI-generated Zod schema, and dispatches typed callbacks with automatic reconnection; the browser-storage inventory for the privacy page; the tour-seen persistence layer with a six-month TTL; the locale-overrides fetch layer; the kernel registry collectors that aggregate per-module declarations into conflict-free maps; and the observability composables that consume the SSE client and REST endpoints to feed the admin dashboard.

**Related Classes/Methods**:

- `src.infrastructure.create-sse-client.createSseClient`:128-213
- `src.infrastructure.browser-storage.browserStorageFor`:107-111
- `src.infrastructure.tour-seen.readKeys`:55-62
- `src.kernel.registry.collectModuleEventTargets`:545-548

**Source Files:**

- `src/infrastructure/browser-storage.ts`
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
- `src/infrastructure/locale-overrides.ts`
  - `src.infrastructure.locale-overrides.mergeRemoteLocales.then() callback.added` (L276-L276) - Class
  - `src.infrastructure.locale-overrides.mergeRemoteLocales.then() callback.added.target.filter() callback` (L276-L276) - Function
- `src/infrastructure/tour-seen.ts`
  - `src.infrastructure.tour-seen.readKeys` (L55-L62) - Class
  - `src.infrastructure.tour-seen.readKeys.filter() callback` (L61-L61) - Function
  - `src.infrastructure.tour-seen.keys` (L82-L82) - Class
  - `src.infrastructure.tour-seen.markTourSeen.keys.filter() callback` (L82-L82) - Function
- `src/kernel/registry.ts`
  - `src.kernel.registry.collectModuleTours` (L477-L478) - Class
  - `src.kernel.registry.collectModuleTours.appModules.flatMap() callback` (L478-L478) - Function
  - `src.kernel.registry.collectModuleAuditTargets` (L509-L510) - Class
  - `src.kernel.registry.collectModuleAuditTargets.mergeDeclared('Audit target type') callback` (L510-L510) - Function
  - `src.kernel.registry.collectModuleTourDefinitions` (L518-L521) - Class
  - `src.kernel.registry.collectModuleTourDefinitions.mergeDeclared('Tour') callback` (L521-L521) - Function
  - `src.kernel.registry.collectModuleEventTargets` (L545-L548) - Class
  - `src.kernel.registry.collectModuleEventTargets.mergeDeclared('Event target') callback` (L548-L548) - Function
- `src/modules/observability/composables/use-admin-observability.ts`
  - `src.modules.observability.composables.use-admin-observability.UseAdminObservabilityReturn` (L21-L58) - Interface
  - `src.modules.observability.composables.use-admin-observability.fetchHealth` (L107-L107) - Class
  - `src.modules.observability.composables.use-admin-observability.useAdminObservability.fetchHealth.then() callback` (L107-L107) - Function
  - `src.modules.observability.composables.use-admin-observability.fetchMetrics` (L112-L112) - Class
  - `src.modules.observability.composables.use-admin-observability.useAdminObservability.fetchMetrics.then() callback` (L112-L112) - Function
  - `src.modules.observability.composables.use-admin-observability.fetchAll` (L119-L119) - Class
  - `src.modules.observability.composables.use-admin-observability.useAdminObservability.fetchAll.then() callback` (L119-L119) - Function
- `src/modules/observability/use-realtime-observability.ts`
  - `src.modules.observability.use-realtime-observability.connect` (L71-L114) - Class
  - `src.modules.observability.use-realtime-observability.useRealtimeObservability.connect.onOpen` (L77-L77) - Method
  - `src.modules.observability.use-realtime-observability.useRealtimeObservability.connect.onError` (L78-L81) - Method
  - `src.modules.observability.use-realtime-observability.useRealtimeObservability.connect.onEvent` (L82-L112) - Method
