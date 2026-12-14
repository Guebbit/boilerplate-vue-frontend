---
tags:
  - 2brain
  - 2brain/arch
  - project/target-repo
type: architecture
component: Application_Bootstrap_Shell
---

```mermaid
graph LR
    Composition_Root_Boot_Orchestration["Composition Root & Boot Orchestration"]
    i18n_Runtime_Engine["i18n Runtime Engine"]
    Locale_Prefixed_Router_Navigation_Shell["Locale-Prefixed Router & Navigation Shell"]
    Composition_Root_Boot_Orchestration -- "Boots, configures, and feeds the i18n runtime before and after mount" --> i18n_Runtime_Engine
    Composition_Root_Boot_Orchestration -- "Installs the router, awaits initial navigation, and arms shell-level watchers" --> Locale_Prefixed_Router_Navigation_Shell
    i18n_Runtime_Engine -- "Dispatches locale load failures to the shell error handler" --> Composition_Root_Boot_Orchestration
    Locale_Prefixed_Router_Navigation_Shell -- "Consumes locale state for navigation guards, redirects, and error recovery" --> i18n_Runtime_Engine
    click Composition_Root_Boot_Orchestration href "./Composition_Root_Boot_Orchestration.md" "Details"
    click i18n_Runtime_Engine href "./i18n_Runtime_Engine.md" "Details"
```

## Details

The composition root and app shell — main.ts bootstraps the Vue app, wires the i18n runtime (locale loading, fallback, pseudo-locale registration, language switching), and mounts the shell-level concerns (viewer-query invalidation, locale-choice guard, router anchor/announcer, error-message mapping) that every domain module inherits.

### Composition Root & Boot Orchestration [[Expand]](./Composition_Root_Boot_Orchestration.md)
The entry-point orchestration that turns a cold page into a mounted, ready app. bootstrapApp sequences the pre-mount work (Pinia activation, pseudo-locale registration, remote-locale merge) so the locale guard has a complete language list before the first navigation, then performs the single synchronous createApp → use(...) → mount block, installs the global error handler, provides the module slot registry, kicks off the deferred response-schema chunk, runs each module's setup, and arms the shell-level watchers (viewer-change cache invalidation, session-driven locale re-merge). It also carries the shell's locale-aware link rewriting and the locale-override fetch/merge that feed the i18n runtime.

**Related Classes/Methods**:

- `src.main.bootstrapApp`:126-249
- `src.app.forget-viewer-queries.forgetQueriesOnViewerChange`:55-107
- `src.i18n.router-link.routerLinkI18n`:41-57
- `src.infrastructure.locale-overrides.mergeRemoteLocales`:264-282

**Source Files:**

- `src/app/forget-viewer-queries.ts`
  - `src.app.forget-viewer-queries.forgetQueriesOnViewerChange` (L55-L107) - Class
  - `src.app.forget-viewer-queries.watch() callback` (L63-L63) - Function
  - `src.app.forget-viewer-queries.forgetQueriesOnViewerChange.watch() callback` (L89-L104) - Function
  - `src.app.forget-viewer-queries.forgetQueriesOnViewerChange.watch() callback.predicate` (L101-L102) - Method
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
- `src/i18n/router-link.ts`
  - `src.i18n.router-link.prefixLocalePath` (L24-L28) - Function
  - `src.i18n.router-link.routerLinkI18n` (L41-L57) - Function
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
  - `src.infrastructure.locale-overrides.fetchLocaleOverrides` (L234-L241) - Class
  - `src.infrastructure.locale-overrides.fetchLocaleOverrides.catch() callback` (L236-L240) - Function
  - `src.infrastructure.locale-overrides.mergeRemoteLocales` (L264-L282) - Class
  - `src.infrastructure.locale-overrides.mergeRemoteLocales.then() callback` (L265-L282) - Function
  - `src.infrastructure.locale-overrides.withLocaleOverrides` (L291-L295) - Class
  - `src.infrastructure.locale-overrides.withLocaleOverrides.then() callback` (L295-L295) - Function
  - `src.infrastructure.locale-overrides.refreshRunningLocale` (L314-L320) - Class
  - `src.infrastructure.locale-overrides.refreshRunningLocale.then() callback` (L317-L317) - Function
  - `src.infrastructure.locale-overrides.refreshRunningLocale.catch() callback` (L318-L320) - Function
- `src/infrastructure/utils/errors.ts`
  - `src.infrastructure.utils.errors.hasErrorCode` (L217-L231) - Class
  - `src.infrastructure.utils.errors.hasErrorCode.errors.some() callback` (L223-L228) - Function
- `src/infrastructure/utils/forms.ts`
  - `src.infrastructure.utils.forms.shapeObject` (L107-L120) - Class
  - `src.infrastructure.utils.forms.shapeObject.map() callback` (L116-L117) - Function
  - `src.infrastructure.utils.forms.shapeObject.filter() callback` (L119-L119) - Function
  - `src.infrastructure.utils.forms.uploadThenClear.clears` (L215-L217) - Class
  - `src.infrastructure.utils.forms.uploadThenClear.clears.entries.filter() callback` (L216-L216) - Function
- `src/infrastructure/utils/money.ts`
  - `src.infrastructure.utils.money.normalizeAmount.mark` (L176-L176) - Class
  - `src.infrastructure.utils.money.normalizeAmount.mark.parts.find() callback` (L176-L176) - Function
- `src/infrastructure/utils/uploads.ts`
  - `src.infrastructure.utils.uploads.imageUploadSchema` (L77-L83) - Class
  - `src.infrastructure.utils.uploads.error` (L78-L78) - Method
  - `src.infrastructure.utils.uploads.imageUploadSchema.error` (L81-L81) - Method
- `src/infrastructure/utils/use-missing-record.ts`
  - `src.infrastructure.utils.use-missing-record.useMissingRecord.<function>.status` (L36-L36) - Class
  - `src.infrastructure.utils.use-missing-record.useMissingRecord.<function>.status.find() callback` (L36-L36) - Function
- `src/kernel/history-link.ts`
  - `src.kernel.history-link.useHistoryLink` (L24-L44) - Class
  - `src.kernel.history-link.useHistoryLink.computed() callback` (L35-L43) - Function
- `src/kernel/inbox-notices.ts`
  - `src.kernel.inbox-notices.InboxNotice` (L17-L26) - Interface
  - `src.kernel.inbox-notices.useInboxNotices` (L33-L42) - Class
  - `src.kernel.inbox-notices.useInboxNotices.computed() callback` (L36-L40) - Function
  - `src.kernel.inbox-notices.useInboxNotices.computed() callback.persistentMessages.value.flatMap() callback` (L37-L39) - Function
- `src/kernel/record-routes.ts`
  - `src.kernel.record-routes.eventTargetRouteOf.declared.find() callback` (L57-L58) - Function
  - `src.kernel.record-routes.eventTargetRouteOf.declared` (L57-L59) - Class
- `src/kernel/registry.ts`
  - `src.kernel.registry.routeIdentitiesOf` (L400-L410) - Class
  - `src.kernel.registry.routeIdentitiesOf.routes.flatMap() callback` (L404-L410) - Function
  - `src.kernel.registry.collectModuleRoutes.routes` (L452-L452) - Class
  - `src.kernel.registry.collectModuleRoutes.routes.appModules.flatMap() callback` (L452-L452) - Function
  - `src.kernel.registry.collectModuleNavigation` (L469-L470) - Class
  - `src.kernel.registry.collectModuleNavigation.appModules.flatMap() callback` (L470-L470) - Function
  - `src.kernel.registry.collectModuleAuditFlags` (L529-L537) - Class
  - `src.kernel.registry.collectModuleAuditFlags.appModules.flatMap() callback` (L531-L531) - Function
  - `src.kernel.registry.sortNavigation` (L558-L563) - Class
  - `src.kernel.registry.sortNavigation.entries.toSorted() callback` (L561-L562) - Function
  - `src.kernel.registry.collectModuleResponseSchemas` (L596-L601) - Class
  - `src.kernel.registry.collectModuleResponseSchemas.appModules.map() callback` (L600-L600) - Function
  - `src.kernel.registry.collectModuleResponseSchemas.filter() callback` (L601-L601) - Function
  - `src.kernel.registry.collectModuleLoadingKeys` (L632-L633) - Class
  - `src.kernel.registry.collectModuleLoadingKeys.appModules.flatMap() callback` (L633-L633) - Function
  - `src.kernel.registry.collectModuleLocaleOverrides.sources.appModules.flatMap() callback` (L668-L669) - Function
  - `src.kernel.registry.collectModuleLocaleOverrides.sources` (L668-L670) - Class
  - `src.kernel.registry.collectModuleSession.credentials` (L684-L684) - Class
  - `src.kernel.registry.collectModuleSession.credentials.appModules.flatMap() callback` (L684-L684) - Function
- `src/kernel/use-badge-refresh.ts`
  - `src.kernel.use-badge-refresh.BadgeRefreshOptions` (L25-L41) - Interface
  - `src.kernel.use-badge-refresh.useBadgeRefresh` (L54-L115) - Class
  - `src.kernel.use-badge-refresh.useBadgeRefresh.refresh` (L67-L78) - Class
  - `src.kernel.use-badge-refresh.useBadgeRefresh.refresh.then() callback` (L70-L72) - Function
  - `src.kernel.use-badge-refresh.useBadgeRefresh.refresh.catch() callback` (L73-L77) - Function
  - `src.kernel.use-badge-refresh.useBadgeRefresh.staffNoticeCount` (L80-L82) - Class
  - `src.kernel.use-badge-refresh.useBadgeRefresh.staffNoticeCount.computed() callback` (L81-L81) - Function
  - `src.kernel.use-badge-refresh.useBadgeRefresh.staffNoticeCount.computed() callback.notices.value.filter() callback` (L81-L81) - Function
  - `src.kernel.use-badge-refresh.watch() callback` (L86-L89) - Function
  - `src.kernel.use-badge-refresh.useBadgeRefresh.watch() callback` (L99-L101) - Function
  - `src.kernel.use-badge-refresh.useBadgeRefresh.onScopeDispose() callback` (L112-L114) - Function
- `src/main.ts`
  - `src.main.onLocaleLoadError() callback` (L73-L75) - Function
  - `src.main.registerPseudoLocale` (L106-L117) - Class
  - `src.main.registerPseudoLocale.then() callback` (L113-L113) - Function
  - `src.main.registerPseudoLocale.catch() callback` (L114-L116) - Function
  - `src.main.bootstrapApp` (L126-L249) - Class
  - `src.main.then() callback` (L128-L162) - Function
  - `src.main.then() callback.then() callback` (L160-L160) - Function
  - `src.main.bootstrapApp.then() callback` (L163-L249) - Function
  - `src.main.bootstrapApp.then() callback.catch() callback` (L202-L207) - Function
  - `src.main.then() callback.watch() callback` (L229-L229) - Function
  - `src.main.bootstrapApp.then() callback.watch() callback` (L231-L231) - Function
  - `src.main.bootstrapApp.then() callback.then() callback` (L242-L248) - Function
  - `src.main.catch() callback` (L251-L268) - Function
- `src/modules/notes/composables/use-note-transition.ts`
  - `src.modules.notes.composables.use-note-transition.useNoteTransition.changeStatus.singleFlight() callback` (L53-L70) - Function
  - `src.modules.notes.composables.use-note-transition.useNoteTransition.changeStatus.singleFlight() callback.then() callback` (L60-L62) - Function
  - `src.modules.notes.composables.use-note-transition.useNoteTransition.changeStatus.singleFlight() callback.catch() callback` (L63-L66) - Function
  - `src.modules.notes.composables.use-note-transition.useNoteTransition.changeStatus.singleFlight() callback.finally() callback` (L67-L69) - Function
- `src/ui/composables/use-server-sort.ts`
  - `src.ui.composables.use-server-sort.ServerSortOptions` (L15-L20) - Interface
  - `src.ui.composables.use-server-sort.ServerSort` (L25-L30) - Interface
  - `src.ui.composables.use-server-sort.useServerSort.sortBy.set` (L62-L62) - Method
  - `src.ui.composables.use-server-sort.useServerSort.choice.get` (L66-L66) - Method
  - `src.ui.composables.use-server-sort.useServerSort.choice.set` (L67-L67) - Method

### i18n Runtime Engine [[Expand]](./i18n_Runtime_Engine.md)
The vue-i18n runtime core that the composition root installs and the router guards call. It owns the app-wide i18n instance, the translate thunk used by Zod schemas, and the full locale lifecycle: _loadLocale (lazy dictionary import), _ensureFallbackLoaded, _updateLocale (dictionary merge), _changeLanguage (activation + HTML lang/dir sync), plus the public changeLanguage, getDefaultLocale, loadBundledDictionary, mergeDictionaries, and runtimeLocaleValue. It is the single funnel through which every language activation passes, guaranteeing the fallback dictionary is present before a locale becomes active.

**Related Classes/Methods**:

- `src.i18n.index._loadLocale`:204-232
- `src.i18n.index._changeLanguage`:417-429
- `src.i18n.index._ensureFallbackLoaded`:365-392
- `src.i18n.index.getDefaultLocale`:449-464
- `src.i18n.index.mergeDictionaries`:244-250

**Source Files:**

- `src/i18n/index.ts`
  - `src.i18n.index.runtimeLocaleValue` (L38-L42) - Function
  - `src.i18n.index._loadLocale` (L204-L232) - Function
  - `src.i18n.index.mergeDictionaries` (L244-L250) - Class
  - `src.i18n.index.mergeDictionaries.mergeWith() callback` (L248-L249) - Function
  - `src.i18n.index.loadBundledDictionary` (L267-L283) - Function
  - `src.i18n.index.loadLocale` (L291-L293) - Function
  - `src.i18n.index._updateLocale` (L316-L340) - Function
  - `src.i18n.index.updateLocale` (L349-L351) - Function
  - `src.i18n.index._ensureFallbackLoaded` (L365-L392) - Function
  - `src.i18n.index.applyHtmlLocaleAttributes` (L403-L407) - Function
  - `src.i18n.index._changeLanguage` (L417-L429) - Function
  - `src.i18n.index.changeLanguage` (L437-L439) - Function
  - `src.i18n.index.getDefaultLocale` (L449-L464) - Function
- `src/infrastructure/http/idempotency.ts`
  - `src.infrastructure.http.idempotency.IdempotencyKeyKeeper` (L19-L36) - Interface
  - `src.infrastructure.http.idempotency.useIdempotencyKey` (L45-L62) - Class
  - `src.infrastructure.http.idempotency.useIdempotencyKey.withKey` (L53-L57) - Method
  - `src.infrastructure.http.idempotency.useIdempotencyKey.settle` (L58-L60) - Method
  - `src.infrastructure.http.idempotency.IdempotencyKeysBySubject` (L65-L73) - Interface
  - `src.infrastructure.http.idempotency.useIdempotencyKeys` (L82-L92) - Class
  - `src.infrastructure.http.idempotency.useIdempotencyKeys.forSubject` (L86-L90) - Method
  - `src.infrastructure.http.idempotency.sendKeyed` (L104-L118) - Class
  - `src.infrastructure.http.idempotency.then() callback` (L110-L113) - Function
  - `src.infrastructure.http.idempotency.sendKeyed.then() callback` (L114-L117) - Function
- `src/infrastructure/http/response-schema-map.ts`
  - `src.infrastructure.http.response-schema-map.routesForModules` (L132-L141) - Class
  - `src.infrastructure.http.response-schema-map.routesForModules.ROUTES.filter() callback` (L137-L140) - Function
  - `src.infrastructure.http.response-schema-map.routesForModules.map() callback` (L141-L141) - Function
  - `src.infrastructure.http.response-schema-map.buildCoreRouteSchemas` (L154-L160) - Class
  - `src.infrastructure.http.response-schema-map.buildCoreRouteSchemas.ROUTES.filter() callback` (L156-L159) - Function
  - `src.infrastructure.http.response-schema-map.buildCoreRouteSchemas.map() callback` (L160-L160) - Function
- `src/infrastructure/locale-overrides.ts`
  - `src.infrastructure.locale-overrides.mergeRemoteLocales.then() callback.target` (L273-L275) - Class
  - `src.infrastructure.locale-overrides.mergeRemoteLocales.then() callback.target.filter() callback` (L274-L274) - Function
- `src/infrastructure/utils/errors.ts`
  - `src.infrastructure.utils.errors.firstApiMessage` (L28-L38) - Class
  - `src.infrastructure.utils.errors.firstApiMessage.find() callback` (L36-L36) - Function
  - `src.infrastructure.utils.errors.AnsweredRejection` (L67-L77) - Interface
- `src/infrastructure/utils/forms.ts`
  - `src.infrastructure.utils.forms.toRequestBody` (L168-L180) - Class
  - `src.infrastructure.utils.forms.toRequestBody.then() callback` (L174-L179) - Function
- `src/infrastructure/utils/list-row.ts`
  - `src.infrastructure.utils.list-row.unsetOmitted.unset` (L25-L25) - Class
  - `src.infrastructure.utils.list-row.unsetOmitted.unset.map() callback` (L25-L25) - Function
  - `src.infrastructure.utils.list-row.createListStaleTracker` (L40-L69) - Class
  - `src.infrastructure.utils.list-row.createListStaleTracker.note` (L52-L62) - Method
  - `src.infrastructure.utils.list-row.createListStaleTracker.take` (L67-L67) - Method
- `src/infrastructure/utils/request-ticket.ts`
  - `src.infrastructure.utils.request-ticket.RequestClaim` (L16-L27) - Interface
  - `src.infrastructure.utils.request-ticket.RequestTickets` (L32-L41) - Interface
  - `src.infrastructure.utils.request-ticket.createRequestTickets` (L48-L85) - Class
  - `src.infrastructure.utils.request-ticket.createRequestTickets.take` (L65-L78) - Method
  - `src.infrastructure.utils.request-ticket.createRequestTickets.take.Object.assign() callback` (L71-L75) - Function
  - `src.infrastructure.utils.request-ticket.createRequestTickets.take.isSameEra` (L76-L76) - Method
  - `src.infrastructure.utils.request-ticket.createRequestTickets.reset` (L79-L83) - Method
- `src/infrastructure/utils/sort.ts`
  - `src.infrastructure.utils.sort.SingleSort` (L17-L22) - Interface
  - `src.infrastructure.utils.sort.sortFieldsOf` (L100-L102) - Class
  - `src.infrastructure.utils.sort.sortFieldsOf.map() callback` (L101-L101) - Function
- `src/infrastructure/utils/use-blocking-error.ts`
  - `src.infrastructure.utils.use-blocking-error.UseBlockingErrorReturn` (L18-L49) - Interface
  - `src.infrastructure.utils.use-blocking-error.useBlockingError` (L58-L85) - Class
  - `src.infrastructure.utils.use-blocking-error.useBlockingError.report` (L72-L76) - Method
  - `src.infrastructure.utils.use-blocking-error.useBlockingError.warn` (L77-L80) - Method
  - `src.infrastructure.utils.use-blocking-error.useBlockingError.clear` (L81-L83) - Method
- `src/infrastructure/utils/use-missing-record.ts`
  - `src.infrastructure.utils.use-missing-record.useMissingRecord` (L30-L52) - Class
  - `src.infrastructure.utils.use-missing-record.useMissingRecord.<function>` (L35-L51) - Function
- `src/infrastructure/utils/use-stale-record.ts`
  - `src.infrastructure.utils.use-stale-record.UseStaleRecordReturn` (L17-L39) - Interface
  - `src.infrastructure.utils.use-stale-record.useStaleRecord` (L48-L74) - Class
  - `src.infrastructure.utils.use-stale-record.useStaleRecord.handle` (L59-L64) - Method
  - `src.infrastructure.utils.use-stale-record.useStaleRecord.reloadLatest` (L65-L69) - Method
  - `src.infrastructure.utils.use-stale-record.useStaleRecord.clear` (L70-L72) - Method
- `src/modules/notes/schemas.ts`
  - `src.modules.notes.schemas.noteTitleSchema` (L15-L18) - Class
  - `src.modules.notes.schemas.noteTitleSchema.error` (L18-L18) - Method
  - `src.modules.notes.schemas.noteBodySchema` (L24-L27) - Class
  - `src.modules.notes.schemas.error` (L25-L25) - Method
  - `src.modules.notes.schemas.noteBodySchema.error` (L27-L27) - Method
- `src/modules/notes/store.ts`
  - `src.modules.notes.store.NoteFilters` (L45-L49) - Interface
  - `src.modules.notes.store.useNoteStore` (L57-L210) - Class
  - `src.modules.notes.store.useNoteStore.defineStore('note') callback` (L57-L210) - Function
  - `src.modules.notes.store.defineStore('note') callback.createNote` (L134-L139) - Class
  - `src.modules.notes.store.useNoteStore.defineStore('note') callback.createNote.sendKeyed() callback` (L137-L137) - Function
  - `src.modules.notes.store.defineStore('note') callback.transitionNote` (L149-L155) - Class
  - `src.modules.notes.store.useNoteStore.defineStore('note') callback.transitionNote.fetchAny() callback` (L150-L154) - Function
  - `src.modules.notes.store.useNoteStore.defineStore('note') callback.transitionNote.fetchAny() callback.then() callback` (L151-L154) - Function
  - `src.modules.notes.store.defineStore('note') callback.setCover` (L167-L173) - Class
  - `src.modules.notes.store.useNoteStore.defineStore('note') callback.setCover.fetchAny() callback` (L168-L172) - Function
  - `src.modules.notes.store.useNoteStore.defineStore('note') callback.setCover.fetchAny() callback.then() callback` (L169-L172) - Function
  - `src.modules.notes.store.defineStore('note') callback.fetchPublished` (L183-L183) - Class
  - `src.modules.notes.store.useNoteStore.defineStore('note') callback.fetchPublished.fetchAny() callback` (L183-L183) - Function

### Locale-Prefixed Router & Navigation Shell
The app's router and its navigation shell. It collects every domain route through the kernel registry (collectModuleRoutes), asserts route uniqueness against the shell's own Home/Error routes, builds the locale-prefixed route tree (/:locale + LayoutDefault + catch-all 404), and wires the navigation behaviors every module inherits: locale-less redirects, the locale-choice guard, anchor waiting (waitForAnchor), the a11y route-change announcer (announceRouteChange), the pseudo-locale install hook, and known-error-message mapping for the Error shell. It is the runtime consumer of the i18n engine (reading getDefaultLocale, syncing the active locale per navigation).

**Related Classes/Methods**:

- `src.app.router.index.router`:120-225
- `src.app.router.index.localeLessRedirects`:94-103
- `src.app.router.anchor.waitForAnchor`:24-44
- `src.app.router.announcer.announceRouteChange`:31-36
- `src.i18n.pseudo.installPseudoLocale`:96-100

**Source Files:**

- `src/app/router/anchor.ts`
  - `src.app.router.anchor.waitForAnchor` (L24-L44) - Class
  - `src.app.router.anchor.waitForAnchor.<function>` (L25-L44) - Function
- `src/app/router/announcer.ts`
  - `src.app.router.announcer.announceRouteChange` (L31-L36) - Class
  - `src.app.router.announcer.announceRouteChange.nextTick() callback` (L33-L35) - Function
- `src/app/router/index.ts`
  - `src.app.router.index.localeLessRedirects` (L94-L103) - Class
  - `src.app.router.index.localeLessRedirects.filter() callback` (L98-L98) - Function
  - `src.app.router.index.localeLessRedirects.map() callback` (L100-L103) - Function
  - `src.app.router.index.localeLessRedirects.map() callback.redirect` (L102-L102) - Method
  - `src.app.router.index.router` (L120-L225) - Class
  - `src.app.router.index.router.scrollBehavior` (L142-L152) - Method
  - `src.app.router.index.router.scrollBehavior.then() callback` (L147-L148) - Function
  - `src.app.router.index.router.routes.children.component` (L192-L192) - Method
  - `src.app.router.index.router.routes.children.children.redirect` (L199-L206) - Method
  - `src.app.router.index.router.routes.redirect` (L215-L222) - Method
  - `src.app.router.index.router.onError() callback` (L244-L308) - Function
  - `src.app.router.index.router.onError() callback.recoverFromStaleDeploy() callback` (L261-L261) - Function
  - `src.app.router.index.router.beforeEach() callback` (L323-L330) - Function
  - `src.app.router.index.router.beforeEach() callback.then() callback` (L329-L329) - Function
  - `src.app.router.index.router.afterEach() callback` (L361-L396) - Function
- `src/app/utils/error-messages.ts`
  - `src.app.utils.error-messages.isKnownErrorMessage` (L28-L29) - Class
  - `src.app.utils.error-messages.isKnownErrorMessage.KNOWN_ERROR_MESSAGE_PREFIXES.some() callback` (L29-L29) - Function
- `src/i18n/index.ts`
  - `src.i18n.index.I18nRuntimeConfig` (L26-L29) - Interface
  - `src.i18n.index.TranslationDictionaries` (L48-L55) - Interface
  - `src.i18n.index.bundledLocales.map() callback` (L73-L74) - Function
  - `src.i18n.index.bundledLocales` (L73-L75) - Class
  - `src.i18n.index.i18n.modifiers.customSnakeCase` (L175-L175) - Method
  - `src.i18n.index._loadLocale.then() callback` (L219-L223) - Function
  - `src.i18n.index._loadLocale.then() callback.then() callback` (L221-L222) - Function
  - `src.i18n.index._loadLocale.catch() callback` (L225-L228) - Function
  - `src.i18n.index.loadBundledDictionary.catch() callback` (L273-L276) - Function
  - `src.i18n.index.loadBundledDictionary.map() callback` (L277-L277) - Function
  - `src.i18n.index.loadBundledDictionary.then() callback` (L278-L282) - Function
  - `src.i18n.index._updateLocale.map() callback` (L324-L324) - Function
  - `src.i18n.index._updateLocale.then() callback` (L325-L338) - Function
  - `src.i18n.index._ensureFallbackLoaded.then() callback` (L385-L386) - Function
  - `src.i18n.index._ensureFallbackLoaded.catch() callback` (L388-L390) - Function
  - `src.i18n.index.then() callback` (L423-L423) - Function
  - `src.i18n.index._changeLanguage.then() callback` (L428-L428) - Function
- `src/i18n/pseudo.ts`
  - `src.i18n.pseudo.isRendered` (L50-L51) - Class
  - `src.i18n.pseudo.isRendered.pieces.every() callback` (L51-L51) - Function
  - `src.i18n.pseudo.pseudoLocalize` (L74-L84) - Class
  - `src.i18n.pseudo.pseudoLocalize.translated.map() callback` (L81-L81) - Function
  - `src.i18n.pseudo.installPseudoLocale` (L96-L100) - Class
  - `src.i18n.pseudo.installPseudoLocale.then() callback` (L97-L99) - Function
