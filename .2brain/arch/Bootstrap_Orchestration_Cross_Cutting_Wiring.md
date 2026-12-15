---
tags:
  - 2brain
  - 2brain/arch
  - project/target-repo
type: architecture
component: Bootstrap_Orchestration_Cross_Cutting_Wiring
---

```mermaid
graph LR
    Boot_Sequence_Cross_Cutting_Wiring["Boot Sequence & Cross-Cutting Wiring"]
    Locale_Resolution_Language_Switching["Locale Resolution & Language Switching"]
    Runtime_Contract_Storage_Registration["Runtime Contract & Storage Registration"]
    Boot_Sequence_Cross_Cutting_Wiring -- "Sequences the i18n spine before mount and re-syncs it on session change" --> Locale_Resolution_Language_Switching
    Boot_Sequence_Cross_Cutting_Wiring -- "Hands module-owned response-schema loaders down and triggers lazy schema load post-mount" --> Runtime_Contract_Storage_Registration
    Locale_Resolution_Language_Switching -- "Reuses the contract/validation helper for 404-tolerant REST reads" --> Runtime_Contract_Storage_Registration
```

## Details

The top-level orchestration layer that defines what happens during boot and in what order. It owns the bootstrapApp promise chain, the pseudo-locale registration gate, the remote-locale merge that populates the language switcher before the first navigation, and the post-mount cross-cutting wiring: viewer-query cache invalidation on session change, stale-deploy recovery, browser-storage item registration, response-schema lazy loading, and locale-override fetching. This is the conductor that sequences every other sub-component's initialization and installs the app-level watchers and error handlers that keep the running application coherent.

### Boot Sequence & Cross-Cutting Wiring
The top-level orchestration layer that defines what happens during boot and in what order. It owns the bootstrapApp promise chain (Pinia activation → pseudo-locale gate → remote-locale merge → createApp/mount → readiness signal), the module-scope registration calls that close the tier loop (locales, session credential, audit/event targets, slots), and the post-mount cross-cutting wiring: viewer-query cache invalidation on session change, stale-deploy recovery, response-schema lazy loading, and the app-level watchers that keep the running application coherent. This is the conductor that sequences every other sub-component's initialization and installs the app-level error handler.

**Related Classes/Methods**:

- `src.main.bootstrapApp`:126-249
- `src.app.forget-viewer-queries.forgetQueriesOnViewerChange`:55-107
- `src.infrastructure.locale-overrides.mergeRemoteLocales`:264-282

**Source Files:**

- `src/app/forget-viewer-queries.ts`
  - `src.app.forget-viewer-queries.forgetQueriesOnViewerChange` (L55-L107) - Class
  - `src.app.forget-viewer-queries.watch() callback` (L63-L63) - Function
  - `src.app.forget-viewer-queries.forgetQueriesOnViewerChange.watch() callback` (L89-L104) - Function
  - `src.app.forget-viewer-queries.forgetQueriesOnViewerChange.watch() callback.predicate` (L101-L102) - Method
- `src/app/router/stale-deploy.ts`
  - `src.app.router.stale-deploy.PreloadErrorSource` (L34-L39) - Interface
- `src/infrastructure/http/response-schema-map.ts`
  - `src.infrastructure.http.response-schema-map.loadResponseSchemas` (L212-L223) - Class
  - `src.infrastructure.http.response-schema-map.loadResponseSchemas.moduleResponseSchemaLoaders.map() callback` (L217-L217) - Function
  - `src.infrastructure.http.response-schema-map.loadResponseSchemas.then() callback` (L220-L223) - Function
- `src/infrastructure/locale-overrides.ts`
  - `src.infrastructure.locale-overrides.readRemoteLocales` (L175-L210) - Class
  - `src.infrastructure.locale-overrides.readRemoteLocales.then() callback` (L178-L205) - Function
  - `src.infrastructure.locale-overrides.readRemoteLocales.catch() callback` (L206-L210) - Function
  - `src.infrastructure.locale-overrides.fetchRemoteLocales` (L222-L223) - Class
  - `src.infrastructure.locale-overrides.fetchRemoteLocales.then() callback` (L223-L223) - Function
  - `src.infrastructure.locale-overrides.mergeRemoteLocales` (L264-L282) - Class
  - `src.infrastructure.locale-overrides.mergeRemoteLocales.then() callback` (L265-L282) - Function
- `src/kernel/record-routes.ts`
  - `src.kernel.record-routes.eventTargetRouteOf.declared.find() callback` (L57-L58) - Function
  - `src.kernel.record-routes.eventTargetRouteOf.declared` (L57-L59) - Class
- `src/kernel/registry.ts`
  - `src.kernel.registry.AppNavigationEntry` (L55-L137) - Interface
  - `src.kernel.registry.AppTourStep` (L146-L179) - Interface
  - `src.kernel.registry.AppTourDefinition` (L186-L197) - Interface
  - `src.kernel.registry.AppDevelopmentLine` (L202-L220) - Interface
  - `src.kernel.registry.AppDevelopmentBlock` (L225-L237) - Interface
  - `src.kernel.registry.AppModule` (L249-L367) - Interface
  - `src.kernel.registry.routeIdentitiesOf` (L400-L410) - Class
  - `src.kernel.registry.routeIdentitiesOf.routes.flatMap() callback` (L404-L410) - Function
  - `src.kernel.registry.collectModuleNavigation` (L469-L470) - Class
  - `src.kernel.registry.collectModuleNavigation.appModules.flatMap() callback` (L470-L470) - Function
  - `src.kernel.registry.sortNavigation` (L558-L563) - Class
  - `src.kernel.registry.sortNavigation.entries.toSorted() callback` (L561-L562) - Function
  - `src.kernel.registry.collectModuleResponseSchemas` (L596-L601) - Class
  - `src.kernel.registry.collectModuleResponseSchemas.appModules.map() callback` (L600-L600) - Function
  - `src.kernel.registry.collectModuleResponseSchemas.filter() callback` (L601-L601) - Function
  - `src.kernel.registry.collectModuleLoadingKeys` (L632-L633) - Class
  - `src.kernel.registry.collectModuleLoadingKeys.appModules.flatMap() callback` (L633-L633) - Function
  - `src.kernel.registry.collectModuleSession.credentials` (L684-L684) - Class
  - `src.kernel.registry.collectModuleSession.credentials.appModules.flatMap() callback` (L684-L684) - Function
- `src/kernel/use-badge-refresh.ts`
  - `src.kernel.use-badge-refresh.useBadgeRefresh.staffNoticeCount` (L80-L82) - Class
  - `src.kernel.use-badge-refresh.useBadgeRefresh.staffNoticeCount.computed() callback` (L81-L81) - Function
  - `src.kernel.use-badge-refresh.useBadgeRefresh.staffNoticeCount.computed() callback.notices.value.filter() callback` (L81-L81) - Function
  - `src.kernel.use-badge-refresh.watch() callback` (L86-L89) - Function
- `src/main.ts`
  - `src.main.onLocaleLoadError() callback` (L73-L75) - Function
  - `src.main.bootstrapApp` (L126-L249) - Class
  - `src.main.then() callback` (L128-L162) - Function
  - `src.main.bootstrapApp.then() callback` (L163-L249) - Function
  - `src.main.bootstrapApp.then() callback.catch() callback` (L202-L207) - Function
  - `src.main.bootstrapApp.then() callback.watch() callback` (L231-L231) - Function
  - `src.main.bootstrapApp.then() callback.then() callback` (L242-L248) - Function
  - `src.main.catch() callback` (L251-L268) - Function

### Locale Resolution & Language Switching
The locale-resolution sub-component that decides which languages the app offers and how each dictionary is assembled. It owns the pseudo-locale registration gate (en-XA), the remote-locale manifest fetch/merge that adds API-only languages and removes switched-off ones, the per-language override fetch/merge (withLocaleOverrides), the live-preview refresh of a running locale after an edit, and the router's locale-choice guard that resolves the language tag on the first navigation. It is the i18n spine that the boot sequence gates on before mounting.

**Related Classes/Methods**:

- `src.main.registerPseudoLocale`:106-117
- `src.infrastructure.locale-overrides.fetchLocaleOverrides`:234-241
- `src.infrastructure.locale-overrides.withLocaleOverrides`:291-295
- `src.infrastructure.locale-overrides.refreshRunningLocale`:314-320
- `src.app.guards.locale-choice.localeChoice`:158-204

**Source Files:**

- `src/app/guards/locale-choice.ts`
  - `src.app.guards.locale-choice.fetchLanguageApi` (L41-L78) - Class
  - `src.app.guards.locale-choice.then() callback` (L61-L61) - Function
  - `src.app.guards.locale-choice.fetchLanguageApi.catch() callback` (L67-L74) - Function
  - `src.app.guards.locale-choice.fetchLanguageApi.then() callback` (L76-L76) - Function
  - `src.app.guards.locale-choice.supportedSpellingOf` (L108-L111) - Class
  - `src.app.guards.locale-choice.supportedSpellingOf.supportedLanguages.find() callback` (L110-L110) - Function
  - `src.app.guards.locale-choice.localeChoice` (L158-L204) - Class
  - `src.app.guards.locale-choice.localeChoice.then() callback.then() callback` (L193-L193) - Function
  - `src.app.guards.locale-choice.localeChoice.then() callback` (L195-L195) - Function
- `src/infrastructure/locale-overrides.ts`
  - `src.infrastructure.locale-overrides.fetchLocaleOverrides` (L234-L241) - Class
  - `src.infrastructure.locale-overrides.fetchLocaleOverrides.catch() callback` (L236-L240) - Function
  - `src.infrastructure.locale-overrides.withLocaleOverrides` (L291-L295) - Class
  - `src.infrastructure.locale-overrides.withLocaleOverrides.then() callback` (L295-L295) - Function
  - `src.infrastructure.locale-overrides.refreshRunningLocale` (L314-L320) - Class
  - `src.infrastructure.locale-overrides.refreshRunningLocale.then() callback` (L317-L317) - Function
  - `src.infrastructure.locale-overrides.refreshRunningLocale.catch() callback` (L318-L320) - Function
- `src/infrastructure/utils/uploads.ts`
  - `src.infrastructure.utils.uploads.imageUploadSchema` (L77-L83) - Class
  - `src.infrastructure.utils.uploads.error` (L78-L78) - Method
  - `src.infrastructure.utils.uploads.imageUploadSchema.error` (L81-L81) - Method
- `src/main.ts`
  - `src.main.registerPseudoLocale` (L106-L117) - Class
  - `src.main.registerPseudoLocale.then() callback` (L113-L113) - Function
  - `src.main.registerPseudoLocale.catch() callback` (L114-L116) - Function

### Runtime Contract & Storage Registration
The runtime-contract and browser-storage registration sub-component that hands domain-owned data down into the bottom tiers. It owns the browser-storage item registry (BROWSER_STORAGE_ITEMS), the response-schema route table that maps method+URL patterns to Zod schemas (buildCoreRouteSchemas, routesForModules) loaded lazily after mount, the contract-issue formatting for validation failures, and the shared form/money/record helpers that the registered contract rows and storage items rely on. It is the mechanism layer that turns generated contract rows and YAML-owned storage rules into runtime behavior without the bottom tier importing @/modules.

**Related Classes/Methods**:

- `src.infrastructure.browser-storage.BROWSER_STORAGE_ITEMS`:94-96
- `src.infrastructure.http.response-schema-map.buildCoreRouteSchemas`:154-160
- `src.infrastructure.http.response-schema-map.routesForModules`:132-141
- `src.infrastructure.http.validate.formatContractIssues`:82-85
- `src.infrastructure.utils.forms.shapeObject`:107-120

**Source Files:**

- `src/infrastructure/browser-storage.ts`
  - `src.infrastructure.browser-storage.BrowserStorageItem` (L42-L74) - Interface
  - `src.infrastructure.browser-storage.BROWSER_STORAGE_ITEMS` (L94-L96) - Class
  - `src.infrastructure.browser-storage.BROWSER_STORAGE_ITEMS.BROWSER_STORAGE_DATA.map() callback` (L95-L95) - Function
- `src/infrastructure/http/response-schema-map.ts`
  - `src.infrastructure.http.response-schema-map.routesForModules` (L132-L141) - Class
  - `src.infrastructure.http.response-schema-map.routesForModules.ROUTES.filter() callback` (L137-L140) - Function
  - `src.infrastructure.http.response-schema-map.routesForModules.map() callback` (L141-L141) - Function
  - `src.infrastructure.http.response-schema-map.buildCoreRouteSchemas` (L154-L160) - Class
  - `src.infrastructure.http.response-schema-map.buildCoreRouteSchemas.ROUTES.filter() callback` (L156-L159) - Function
  - `src.infrastructure.http.response-schema-map.buildCoreRouteSchemas.map() callback` (L160-L160) - Function
- `src/infrastructure/http/validate.ts`
  - `src.infrastructure.http.validate.formatContractIssues` (L82-L85) - Class
  - `src.infrastructure.http.validate.formatContractIssues.issues.map() callback` (L85-L85) - Function
- `src/infrastructure/utils/forms.ts`
  - `src.infrastructure.utils.forms.shapeObject` (L107-L120) - Class
  - `src.infrastructure.utils.forms.filter() callback` (L114-L114) - Function
  - `src.infrastructure.utils.forms.shapeObject.map() callback` (L116-L117) - Function
  - `src.infrastructure.utils.forms.shapeObject.filter() callback` (L119-L119) - Function
  - `src.infrastructure.utils.forms.toRequestBody` (L168-L180) - Class
  - `src.infrastructure.utils.forms.toRequestBody.then() callback` (L174-L179) - Function
- `src/infrastructure/utils/money.ts`
  - `src.infrastructure.utils.money.sumDecimals` (L97-L103) - Class
  - `src.infrastructure.utils.money.sumDecimals.scale` (L98-L98) - Class
  - `src.infrastructure.utils.money.sumDecimals.scale.amounts.map() callback` (L98-L98) - Function
  - `src.infrastructure.utils.money.sumDecimals.amounts.reduce() callback` (L100-L100) - Function
- `src/infrastructure/utils/use-missing-record.ts`
  - `src.infrastructure.utils.use-missing-record.useMissingRecord.<function>.status` (L36-L36) - Class
  - `src.infrastructure.utils.use-missing-record.useMissingRecord.<function>.status.find() callback` (L36-L36) - Function
