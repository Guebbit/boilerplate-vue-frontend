---
tags:
  - 2brain
  - 2brain/arch
  - project/target-repo
type: architecture
component: Composition_Root_Boot_Orchestration
---

```mermaid
graph LR
    Boot_Orchestration_Shell_Runtime["Boot Orchestration & Shell Runtime"]
    Locale_Provisioning_Language_Guard["Locale Provisioning & Language Guard"]
    Shell_Navigation_Module_Aggregation["Shell Navigation & Module Aggregation"]
    Boot_Orchestration_Shell_Runtime -- "Sequences locale provisioning before mount and re-enters on session transitions" --> Locale_Provisioning_Language_Guard
    Boot_Orchestration_Shell_Runtime -- "Aggregates module registry contributions into the shell's runtime surface" --> Shell_Navigation_Module_Aggregation
    Shell_Navigation_Module_Aggregation -- "Reads i18n state for locale-aware link rewriting on every translatable navigation" --> Locale_Provisioning_Language_Guard
```

## Details

The entry-point orchestration that turns a cold page into a mounted, ready app. bootstrapApp sequences the pre-mount work (Pinia activation, pseudo-locale registration, remote-locale merge) so the locale guard has a complete language list before the first navigation, then performs the single synchronous createApp → use(...) → mount block, installs the global error handler, provides the module slot registry, kicks off the deferred response-schema chunk, runs each module's setup, and arms the shell-level watchers (viewer-change cache invalidation, session-driven locale re-merge). It also carries the shell's locale-aware link rewriting and the locale-override fetch/merge that feed the i18n runtime.

### Boot Orchestration & Shell Runtime
The entry-point sequencing core. bootstrapApp orders the pre-mount work (Pinia activation, pseudo-locale registration, remote-locale merge) so the locale guard sees a complete language list before the first navigation, then performs the single synchronous createApp → use(...) → mount block, installs the global error handler, provides the module slot registry, kicks off the deferred response-schema chunk, runs each module's setup, and arms the shell-level watchers (viewer-change cache invalidation, session-driven locale re-merge). It also owns the locale-aware link rewriting helper that feeds the i18n runtime. This is the backbone of the boot flow and the natural spine of the flow diagram.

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
- `src/infrastructure/utils/errors.ts`
  - `src.infrastructure.utils.errors.hasErrorCode` (L217-L231) - Class
  - `src.infrastructure.utils.errors.hasErrorCode.errors.some() callback` (L223-L228) - Function
- `src/infrastructure/utils/money.ts`
  - `src.infrastructure.utils.money.normalizeAmount.mark` (L176-L176) - Class
  - `src.infrastructure.utils.money.normalizeAmount.mark.parts.find() callback` (L176-L176) - Function
- `src/infrastructure/utils/use-missing-record.ts`
  - `src.infrastructure.utils.use-missing-record.useMissingRecord.<function>.status` (L36-L36) - Class
  - `src.infrastructure.utils.use-missing-record.useMissingRecord.<function>.status.find() callback` (L36-L36) - Function
- `src/kernel/registry.ts`
  - `src.kernel.registry.sortNavigation` (L558-L563) - Class
  - `src.kernel.registry.sortNavigation.entries.toSorted() callback` (L561-L562) - Function
  - `src.kernel.registry.collectModuleResponseSchemas` (L596-L601) - Class
  - `src.kernel.registry.collectModuleResponseSchemas.appModules.map() callback` (L600-L600) - Function
  - `src.kernel.registry.collectModuleResponseSchemas.filter() callback` (L601-L601) - Function
  - `src.kernel.registry.collectModuleSession.credentials` (L684-L684) - Class
  - `src.kernel.registry.collectModuleSession.credentials.appModules.flatMap() callback` (L684-L684) - Function
- `src/main.ts`
  - `src.main.onLocaleLoadError() callback` (L73-L75) - Function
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

### Locale Provisioning & Language Guard
The pre-mount locale provisioning path and the navigation guard that consumes it. It registers the pseudo-locale (en-XA) from a copy of the English dictionary, fetches and merges the API's language manifest and per-language overrides, and exposes the localeChoice guard (with fetchLanguageApi / supportedSpellingOf) that decides which language a navigation resolves to. It also provides the live-preview refresh (refreshRunningLocale) and the override-merge helper (withLocaleOverrides) that feed the i18n runtime. This is the language availability branch of the boot flow, sequenced before mount so the guard never redirects a valid language away.

**Related Classes/Methods**:

- `src.main.registerPseudoLocale`:106-117
- `src.infrastructure.locale-overrides.fetchLocaleOverrides`:234-241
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
- `src/infrastructure/utils/forms.ts`
  - `src.infrastructure.utils.forms.shapeObject` (L107-L120) - Class
  - `src.infrastructure.utils.forms.shapeObject.map() callback` (L116-L117) - Function
  - `src.infrastructure.utils.forms.shapeObject.filter() callback` (L119-L119) - Function
  - `src.infrastructure.utils.forms.uploadThenClear.clears` (L215-L217) - Class
  - `src.infrastructure.utils.forms.uploadThenClear.clears.entries.filter() callback` (L216-L216) - Function
- `src/infrastructure/utils/uploads.ts`
  - `src.infrastructure.utils.uploads.imageUploadSchema` (L77-L83) - Class
  - `src.infrastructure.utils.uploads.error` (L78-L78) - Method
  - `src.infrastructure.utils.uploads.imageUploadSchema.error` (L81-L81) - Method
- `src/main.ts`
  - `src.main.registerPseudoLocale` (L106-L117) - Class
  - `src.main.registerPseudoLocale.then() callback` (L113-L113) - Function
  - `src.main.registerPseudoLocale.catch() callback` (L114-L116) - Function

### Shell Navigation & Module Aggregation
The shell's navigation and cross-module aggregation surface. It provides locale-aware link rewriting (prefixLocalePath), the history-link helper (useHistoryLink), the inbox-notices runtime (useInboxNotices), the badge-refresh watcher (useBadgeRefresh), and the module-registry aggregation functions (collectModuleNavigation, collectModuleAuditFlags, collectModuleLoadingKeys, routeIdentitiesOf) that fold each enabled module's contributions into the shell. This is the shell chrome branch — the parts that assemble per-module navigation, badges, and notices into the mounted app.

**Related Classes/Methods**:

- `src.i18n.router-link.prefixLocalePath`:24-28
- `src.kernel.registry.collectModuleNavigation`:469-470
- `src.kernel.use-badge-refresh.useBadgeRefresh`:54-115
- `src.kernel.inbox-notices.useInboxNotices`:33-42

**Source Files:**

- `src/i18n/router-link.ts`
  - `src.i18n.router-link.prefixLocalePath` (L24-L28) - Function
  - `src.i18n.router-link.routerLinkI18n` (L41-L57) - Function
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
  - `src.kernel.registry.collectModuleLoadingKeys` (L632-L633) - Class
  - `src.kernel.registry.collectModuleLoadingKeys.appModules.flatMap() callback` (L633-L633) - Function
  - `src.kernel.registry.collectModuleLocaleOverrides.sources.appModules.flatMap() callback` (L668-L669) - Function
  - `src.kernel.registry.collectModuleLocaleOverrides.sources` (L668-L670) - Class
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
