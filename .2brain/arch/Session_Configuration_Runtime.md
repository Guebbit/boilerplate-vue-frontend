---
tags:
  - 2brain
  - 2brain/arch
  - project/target-repo
type: architecture
component: Session_Configuration_Runtime
---

```mermaid
graph LR
    Session_State_Module_Registry["Session State & Module Registry"]
    HTTP_Runtime_Boot_Configuration["HTTP Runtime & Boot Configuration"]
    Language_UI_Interaction_Primitives["Language & UI Interaction Primitives"]
    HTTP_Runtime_Boot_Configuration -- "Language label resolution for the switcher UI" --> Language_UI_Interaction_Primitives
    HTTP_Runtime_Boot_Configuration -- "Auth lifecycle signaling and credential port dispatch" --> Session_State_Module_Registry
    click Session_State_Module_Registry href "./Session_State_Module_Registry.md" "Details"
    click HTTP_Runtime_Boot_Configuration href "./HTTP_Runtime_Boot_Configuration.md" "Details"
```

## Details

Manages the application's runtime session state (credentials, viewer, abilities), loads and validates configuration, installs HTTP interceptors and the API envelope, initializes the i18n language-label translator and locale-override sources, and exposes the module registry (audit flags, inbox notices) that domain modules register into.

### Session State & Module Registry [[Expand]](./Session_State_Module_Registry.md)
Owns the Pinia session store (viewer projection, hasSession / isAuth derivation, tenant & platform CASL abilities, expiredSignal / abilitiesSignal), the SessionCredential port that the account module fills in, and the kernel-side aggregation surface that domain modules register into: collectModuleAuditFlags, useInboxNotices, useBadgeRefresh, and the shared API-envelope types (ApiErrorItem, PackedAbilities). This is the single source of truth for 'who is signed in, what may they see, and what have the modules declared?'

**Related Classes/Methods**:

- `src.infrastructure.session.useSessionStore`:211-383
- `src.kernel.registry.collectModuleAuditFlags`:529-537
- `src.kernel.inbox-notices.useInboxNotices`:33-42

**Source Files:**

- `src/infrastructure/http/envelope.ts`
  - `src.infrastructure.http.envelope.ApiErrorItem` (L19-L24) - Interface
- `src/infrastructure/session.ts`
  - `src.infrastructure.session.PackedAbilities` (L105-L122) - Interface
  - `src.infrastructure.session.SessionViewer` (L164-L206) - Interface
  - `src.infrastructure.session.useSessionStore` (L211-L383) - Class
  - `src.infrastructure.session.useSessionStore.defineStore('session') callback` (L211-L383) - Function
  - `src.infrastructure.session.defineStore('session') callback.hasSession` (L221-L221) - Class
  - `src.infrastructure.session.useSessionStore.defineStore('session') callback.hasSession.computed() callback` (L221-L221) - Function
  - `src.infrastructure.session.defineStore('session') callback.isAuth` (L228-L228) - Class
  - `src.infrastructure.session.useSessionStore.defineStore('session') callback.isAuth.computed() callback` (L228-L228) - Function
- `src/infrastructure/utils/forms.ts`
  - `src.infrastructure.utils.forms.uploadThenClear.rest` (L218-L220) - Class
  - `src.infrastructure.utils.forms.uploadThenClear.rest.entries.filter() callback` (L219-L219) - Function
- `src/infrastructure/utils/list-row.ts`
  - `src.infrastructure.utils.list-row.unsetOmitted.unset` (L25-L25) - Class
  - `src.infrastructure.utils.list-row.unsetOmitted.unset.map() callback` (L25-L25) - Function
- `src/infrastructure/utils/sort.ts`
  - `src.infrastructure.utils.sort.sortTokensOf.valid` (L90-L90) - Class
  - `src.infrastructure.utils.sort.sortTokensOf.valid.tokens.filter() callback` (L90-L90) - Function
- `src/infrastructure/utils/use-blocking-error.ts`
  - `src.infrastructure.utils.use-blocking-error.UseBlockingErrorReturn` (L18-L49) - Interface
  - `src.infrastructure.utils.use-blocking-error.useBlockingError` (L58-L85) - Class
  - `src.infrastructure.utils.use-blocking-error.useBlockingError.report` (L72-L76) - Method
  - `src.infrastructure.utils.use-blocking-error.useBlockingError.warn` (L77-L80) - Method
  - `src.infrastructure.utils.use-blocking-error.useBlockingError.clear` (L81-L83) - Method
- `src/infrastructure/utils/use-stale-record.ts`
  - `src.infrastructure.utils.use-stale-record.UseStaleRecordReturn` (L17-L39) - Interface
  - `src.infrastructure.utils.use-stale-record.useStaleRecord` (L48-L74) - Class
  - `src.infrastructure.utils.use-stale-record.useStaleRecord.handle` (L59-L64) - Method
  - `src.infrastructure.utils.use-stale-record.useStaleRecord.reloadLatest` (L65-L69) - Method
  - `src.infrastructure.utils.use-stale-record.useStaleRecord.clear` (L70-L72) - Method
- `src/kernel/inbox-notices.ts`
  - `src.kernel.inbox-notices.InboxNotice` (L17-L26) - Interface
  - `src.kernel.inbox-notices.useInboxNotices` (L33-L42) - Class
  - `src.kernel.inbox-notices.useInboxNotices.computed() callback` (L36-L40) - Function
  - `src.kernel.inbox-notices.useInboxNotices.computed() callback.persistentMessages.value.flatMap() callback` (L37-L39) - Function
- `src/kernel/registry.ts`
  - `src.kernel.registry.collectModuleRoutes.routes` (L452-L452) - Class
  - `src.kernel.registry.collectModuleRoutes.routes.appModules.flatMap() callback` (L452-L452) - Function
  - `src.kernel.registry.collectModuleAuditFlags` (L529-L537) - Class
  - `src.kernel.registry.collectModuleAuditFlags.appModules.flatMap() callback` (L531-L531) - Function
  - `src.kernel.registry.collectModuleLocaleOverrides.sources.appModules.flatMap() callback` (L668-L669) - Function
  - `src.kernel.registry.collectModuleLocaleOverrides.sources` (L668-L670) - Class
- `src/kernel/use-badge-refresh.ts`
  - `src.kernel.use-badge-refresh.BadgeRefreshOptions` (L25-L41) - Interface
  - `src.kernel.use-badge-refresh.useBadgeRefresh` (L54-L115) - Class
  - `src.kernel.use-badge-refresh.useBadgeRefresh.refresh` (L67-L78) - Class
  - `src.kernel.use-badge-refresh.useBadgeRefresh.refresh.then() callback` (L70-L72) - Function
  - `src.kernel.use-badge-refresh.useBadgeRefresh.refresh.catch() callback` (L73-L77) - Function
  - `src.kernel.use-badge-refresh.useBadgeRefresh.watch() callback` (L99-L101) - Function
  - `src.kernel.use-badge-refresh.useBadgeRefresh.onScopeDispose() callback` (L112-L114) - Function
- `src/modules/account/locale-preference.ts`
  - `src.modules.account.locale-preference.persistLocalePreference` (L27-L34) - Class
  - `src.modules.account.locale-preference.persistLocalePreference.then() callback` (L32-L32) - Function
  - `src.modules.account.locale-preference.persistLocalePreference.catch() callback` (L33-L33) - Function
- `src/modules/account/stores/credential.ts`
  - `src.modules.account.stores.credential.defineStore('credential') callback.reloadAbilities` (L251-L267) - Class
  - `src.modules.account.stores.credential.defineStore('credential') callback.restore` (L422-L438) - Class
  - `src.modules.account.stores.credential.defineStore('credential') callback.restore.then() callback` (L427-L427) - Function
- `src/modules/account/stores/profile.ts`
  - `src.modules.account.stores.profile.defineStore('account-profile') callback.requestEmailChange` (L411-L416) - Class
  - `src.modules.account.stores.profile.defineStore('account-profile') callback.cancelPendingEmailChange` (L425-L433) - Class
  - `src.modules.account.stores.profile.defineStore('account-profile') callback.resendPendingEmail` (L445-L449) - Class
- `src/modules/account/stores/reauth.ts`
  - `src.modules.account.stores.reauth.useReauthStore` (L53-L89) - Class
  - `src.modules.account.stores.reauth.useReauthStore.defineStore('reauth') callback` (L53-L89) - Function
  - `src.modules.account.stores.reauth.defineStore('reauth') callback.reauth` (L74-L86) - Class
  - `src.modules.account.stores.reauth.useReauthStore.defineStore('reauth') callback.reauth.then() callback` (L78-L82) - Function
  - `src.modules.account.stores.reauth.useReauthStore.defineStore('reauth') callback.reauth.finally() callback` (L83-L85) - Function
- `src/modules/account/stores/two-factor.ts`
  - `src.modules.account.stores.two-factor.defineStore('account-two-factor') callback.setupMethod` (L208-L224) - Class
  - `src.modules.account.stores.two-factor.defineStore('account-two-factor') callback.sendMethodCode` (L234-L244) - Class
  - `src.modules.account.stores.two-factor.defineStore('account-two-factor') callback.confirmMethod` (L256-L264) - Class
  - `src.modules.account.stores.two-factor.defineStore('account-two-factor') callback.removeMethod` (L274-L278) - Class
  - `src.modules.account.stores.two-factor.defineStore('account-two-factor') callback.disableAll` (L286-L290) - Class
  - `src.modules.account.stores.two-factor.defineStore('account-two-factor') callback.regenerateBackupCodes` (L302-L306) - Class
- `src/modules/locales/composables/use-cell-saves.ts`
  - `src.modules.locales.composables.use-cell-saves.CellSave` (L13-L28) - Interface
  - `src.modules.locales.composables.use-cell-saves.useCellSaves` (L37-L127) - Function
  - `src.modules.locales.composables.use-cell-saves.useCellSaves.onScopeDispose() callback` (L60-L62) - Function
  - `src.modules.locales.composables.use-cell-saves.save` (L78-L107) - Class
  - `src.modules.locales.composables.use-cell-saves.useCellSaves.save.waiting.set() callback` (L82-L84) - Function
  - `src.modules.locales.composables.use-cell-saves.save.then() callback` (L90-L93) - Function
  - `src.modules.locales.composables.use-cell-saves.useCellSaves.save.then() callback` (L94-L99) - Function
  - `src.modules.locales.composables.use-cell-saves.useCellSaves.save.finally() callback` (L101-L106) - Function
- `src/modules/locales/composables/use-dictionary-aggregation.ts`
  - `src.modules.locales.composables.use-dictionary-aggregation.useDictionaryAggregation.entriesIndex` (L95-L104) - Class
  - `src.modules.locales.composables.use-dictionary-aggregation.useDictionaryAggregation.entriesIndex.computed() callback` (L95-L104) - Function
  - `src.modules.locales.composables.use-dictionary-aggregation.useDictionaryAggregation.entriesIndex.computed() callback.filter() callback` (L100-L100) - Function
  - `src.modules.locales.composables.use-dictionary-aggregation.useDictionaryAggregation.entriesIndex.computed() callback.map() callback` (L101-L101) - Function
  - `src.modules.locales.composables.use-dictionary-aggregation.useDictionaryAggregation.baselines` (L109-L113) - Class
  - `src.modules.locales.composables.use-dictionary-aggregation.useDictionaryAggregation.baselines.computed() callback` (L109-L113) - Function
- `src/modules/locales/composables/use-dictionary-cell-editor.ts`
  - `src.modules.locales.composables.use-dictionary-cell-editor.useDictionaryCellEditor` (L55-L436) - Function
  - `src.modules.locales.composables.use-dictionary-cell-editor.useDictionaryCellEditor.markSaved` (L153-L158) - Class
  - `src.modules.locales.composables.use-dictionary-cell-editor.useDictionaryCellEditor.markSaved.setTimeout() callback` (L155-L157) - Function
  - `src.modules.locales.composables.use-dictionary-cell-editor.useDictionaryCellEditor.failCell` (L174-L194) - Class
  - `src.modules.locales.composables.use-dictionary-cell-editor.useDictionaryCellEditor.failCell.<function>` (L177-L193) - Function
  - `src.modules.locales.composables.use-dictionary-cell-editor.useDictionaryCellEditor.writeCell` (L210-L227) - Class
  - `src.modules.locales.composables.use-dictionary-cell-editor.useDictionaryCellEditor.writeCell.request.then() callback` (L219-L225) - Function
  - `src.modules.locales.composables.use-dictionary-cell-editor.useDictionaryCellEditor.writeCell.then() callback` (L226-L226) - Function
  - `src.modules.locales.composables.use-dictionary-cell-editor.handleCellBlur` (L243-L259) - Class
  - `src.modules.locales.composables.use-dictionary-cell-editor.useDictionaryCellEditor.handleCellBlur.write` (L255-L255) - Method
  - `src.modules.locales.composables.use-dictionary-cell-editor.useDictionaryCellEditor.handleCellBlur.again` (L256-L256) - Method
  - `src.modules.locales.composables.use-dictionary-cell-editor.handleCellClear` (L274-L329) - Class
  - `src.modules.locales.composables.use-dictionary-cell-editor.useDictionaryCellEditor.handleCellClear.remove` (L288-L305) - Class
  - `src.modules.locales.composables.use-dictionary-cell-editor.handleCellClear.remove.then() callback` (L293-L303) - Function
  - `src.modules.locales.composables.use-dictionary-cell-editor.useDictionaryCellEditor.handleCellClear.remove.then() callback` (L304-L304) - Function
  - `src.modules.locales.composables.use-dictionary-cell-editor.useDictionaryCellEditor.handleCellClear.then() callback` (L314-L325) - Function
  - `src.modules.locales.composables.use-dictionary-cell-editor.useDictionaryCellEditor.handleCellClear.finally() callback` (L326-L328) - Function
  - `src.modules.locales.composables.use-dictionary-cell-editor.useDictionaryCellEditor.hasUnsaved.computed() callback` (L370-L371) - Function
  - `src.modules.locales.composables.use-dictionary-cell-editor.hasUnsaved` (L370-L372) - Class
  - `src.modules.locales.composables.use-dictionary-cell-editor.useDictionaryCellEditor.hasUnsaved.computed() callback.some() callback` (L371-L371) - Function
  - `src.modules.locales.composables.use-dictionary-cell-editor.commitFocused` (L379-L385) - Class
  - `src.modules.locales.composables.use-dictionary-cell-editor.useDictionaryCellEditor.commitFocused.some() callback` (L383-L383) - Function
- `src/modules/locales/store.ts`
  - `src.modules.locales.store.defineStore('locales') callback.saveEntityTranslations` (L522-L537) - Class
- `src/modules/users/composables/use-role-options.ts`
  - `src.modules.users.composables.use-role-options.RoleOption` (L16-L19) - Interface
  - `src.modules.users.composables.use-role-options.useRoleOptions` (L27-L50) - Class
  - `src.modules.users.composables.use-role-options.roleOptions` (L40-L47) - Class
  - `src.modules.users.composables.use-role-options.useRoleOptions.roleOptions.map() callback` (L45-L45) - Function
  - `src.modules.users.composables.use-role-options.useRoleOptions.grantableRoles` (L49-L49) - Method
- `src/modules/users/composables/use-user-access-dialog.ts`
  - `src.modules.users.composables.use-user-access-dialog.UserAccessDialogTarget` (L17-L29) - Interface
  - `src.modules.users.composables.use-user-access-dialog.UserAccessDialogRequestOptions` (L36-L40) - Interface
  - `src.modules.users.composables.use-user-access-dialog.UserAccessDialogResult` (L47-L51) - Interface
  - `src.modules.users.composables.use-user-access-dialog.useUserAccessDialog` (L59-L119) - Class
  - `src.modules.users.composables.use-user-access-dialog.useUserAccessDialog.confirm` (L116-L116) - Method
  - `src.modules.users.composables.use-user-access-dialog.useUserAccessDialog.cancel` (L117-L117) - Method
- `src/modules/users/composables/use-user-summary.ts`
  - `src.modules.users.composables.use-user-summary.heroTitle` (L31-L31) - Class
  - `src.modules.users.composables.use-user-summary.useUserSummary.heroTitle.computed() callback` (L31-L31) - Function
  - `src.modules.users.composables.use-user-summary.heroDescription` (L34-L34) - Class
  - `src.modules.users.composables.use-user-summary.useUserSummary.heroDescription.computed() callback` (L34-L34) - Function
  - `src.modules.users.composables.use-user-summary.useUserSummary.userRole.computed() callback` (L40-L40) - Function
  - `src.modules.users.composables.use-user-summary.userRole` (L40-L40) - Class
  - `src.modules.users.composables.use-user-summary.useUserSummary.userStatus.computed() callback` (L43-L44) - Function
  - `src.modules.users.composables.use-user-summary.userStatus` (L43-L45) - Class
- `src/modules/users/schemas.ts`
  - `src.modules.users.schemas.usersEmailSchema` (L19-L21) - Class
  - `src.modules.users.schemas.error` (L20-L20) - Method
  - `src.modules.users.schemas.usersEmailSchema.error` (L21-L21) - Method
  - `src.modules.users.schemas.usersUsernameSchema` (L26-L29) - Class
  - `src.modules.users.schemas.usersUsernameSchema.error` (L29-L29) - Method
  - `src.modules.users.schemas.usersPasswordSchema` (L36-L39) - Class
  - `src.modules.users.schemas.usersPasswordSchema.error` (L39-L39) - Method
- `src/modules/webhooks/badge-store.ts`
  - `src.modules.webhooks.badge-store.useWebhooksBadgeStore` (L20-L54) - Class
  - `src.modules.webhooks.badge-store.useWebhooksBadgeStore.defineStore('webhooks-badge') callback` (L20-L54) - Function
  - `src.modules.webhooks.badge-store.defineStore('webhooks-badge') callback.loadAutoDisabledTotal` (L40-L51) - Class
  - `src.modules.webhooks.badge-store.useWebhooksBadgeStore.defineStore('webhooks-badge') callback.loadAutoDisabledTotal.fetchAny() callback` (L43-L43) - Function
  - `src.modules.webhooks.badge-store.useWebhooksBadgeStore.defineStore('webhooks-badge') callback.loadAutoDisabledTotal.then() callback` (L49-L51) - Function
- `src/modules/webhooks/composables/use-auto-disabled-badge.ts`
  - `src.modules.webhooks.composables.use-auto-disabled-badge.useAutoDisabledBadge` (L19-L37) - Class
  - `src.modules.webhooks.composables.use-auto-disabled-badge.useAutoDisabledBadge.readerId.computed() callback` (L27-L28) - Function
  - `src.modules.webhooks.composables.use-auto-disabled-badge.useAutoDisabledBadge.read` (L30-L30) - Method
  - `src.modules.webhooks.composables.use-auto-disabled-badge.useAutoDisabledBadge.clear` (L31-L33) - Method
- `src/modules/webhooks/domain/event-options.ts`
  - `src.modules.webhooks.domain.event-options.isStreamLocked` (L27-L33) - Class
  - `src.modules.webhooks.domain.event-options.isStreamLocked.catalogue.some() callback` (L32-L32) - Function
- `src/modules/webhooks/schemas.ts`
  - `src.modules.webhooks.schemas.webhookEventTypesSchema` (L38-L40) - Class
  - `src.modules.webhooks.schemas.webhookEventTypesSchema.error` (L40-L40) - Method
  - `src.modules.webhooks.schemas.webhookCreateSchema.description.error` (L51-L51) - Method
- `src/modules/webhooks/store.ts`
  - `src.modules.webhooks.store.SubscriptionFilters` (L51-L58) - Interface
  - `src.modules.webhooks.store.DeliveryFilters` (L61-L64) - Interface
  - `src.modules.webhooks.store.defineStore('webhooks') callback.createSubscription` (L181-L188) - Class
  - `src.modules.webhooks.store.defineStore('webhooks') callback.writingSubscription` (L193-L193) - Class
  - `src.modules.webhooks.store.defineStore('webhooks') callback.createSecret` (L206-L215) - Class
  - `src.modules.webhooks.store.defineStore('webhooks') callback.removeSecret` (L227-L237) - Class
  - `src.modules.webhooks.store.defineStore('webhooks') callback.removeSecret.fetchAnySubscriptions() callback.then() callback` (L231-L231) - Function
  - `src.modules.webhooks.store.defineStore('webhooks') callback.enableSubscription` (L246-L254) - Class
  - `src.modules.webhooks.store.defineStore('webhooks') callback.disableSubscription` (L261-L269) - Class
  - `src.modules.webhooks.store.defineStore('webhooks') callback.replayDelivery` (L316-L317) - Class
  - `src.modules.webhooks.store.defineStore('webhooks') callback.eventCatalog` (L337-L337) - Class
  - `src.modules.webhooks.store.defineStore('webhooks') callback.fetchEventCatalog` (L342-L342) - Class
- `src/ui/composables/use-server-sort.ts`
  - `src.ui.composables.use-server-sort.useServerSort.sortBy.get` (L61-L61) - Method

### HTTP Runtime & Boot Configuration [[Expand]](./HTTP_Runtime_Boot_Configuration.md)
The boot-time wiring and the runtime HTTP pipeline. loadConfig performs the single-flight, never-rejecting fetch of the public configuration; installHttpInterceptors registers the full interceptor chain (auth token, Accept-Language, ETag, download, step-up/refresh) on the shared axios instance; interceptors.ts normalizes every rejection into the RFC 9457 problem envelope via readProblemBody / syntheticProblem; response-schema-map.ts maps method+URL to Zod schemas for live contract validation; single-flight.ts de-duplicates concurrent token-renewal and reauth prompts; locale-overrides.ts exposes the LocaleOverridesSource port and the boot-blocking listLocales / getLocaleMessages reads; authentications.ts provides tryRestoreAuth and the RouteAccess / RoutePermission types that the router guard enforces; use-language-switch.ts drives the locale-param re-entry that activates a new language.

**Related Classes/Methods**:

- `src.infrastructure.config.loadConfig`:34-46
- `src.infrastructure.http.install.installHttpInterceptors`:20-47
- `src.infrastructure.http.interceptors.onResponseReject`:257-262
- `src.app.guards.authentications.tryRestoreAuth`:106-110

**Source Files:**

- `src/app/components/use-language-switch.ts`
  - `src.app.components.use-language-switch.switchLanguage` (L53-L69) - Class
- `src/app/guards/authentications.ts`
  - `src.app.guards.authentications.'vue-router'.RouteMeta` (L66-L92) - Interface
  - `src.app.guards.authentications.tryRestoreAuth` (L106-L110) - Class
  - `src.app.guards.authentications.tryRestoreAuth.then() callback` (L109-L109) - Function
  - `src.app.guards.authentications.tryRestoreAuth.catch() callback` (L110-L110) - Function
- `src/infrastructure/config.ts`
  - `src.infrastructure.config.loadConfig` (L34-L46) - Class
  - `src.infrastructure.config.loadConfig.then() callback` (L36-L39) - Function
  - `src.infrastructure.config.loadConfig.catch() callback` (L40-L44) - Function
- `src/infrastructure/http/install.ts`
  - `src.infrastructure.http.install.installHttpInterceptors` (L20-L47) - Class
  - `src.infrastructure.http.install.installHttpInterceptors.instance.interceptors.response.use() callback` (L36-L38) - Function
- `src/infrastructure/http/interceptors.ts`
  - `src.infrastructure.http.interceptors.onResponseReject` (L257-L262) - Class
  - `src.infrastructure.http.interceptors.onResponseReject.then() callback` (L260-L261) - Function
- `src/infrastructure/http/problem.ts`
  - `src.infrastructure.http.problem.readProblemBody` (L46-L58) - Class
  - `src.infrastructure.http.problem.readProblemBody.then() callback` (L56-L56) - Function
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
- `src/infrastructure/locale-overrides.ts`
  - `src.infrastructure.locale-overrides.RemoteLocaleList` (L59-L73) - Interface
  - `src.infrastructure.locale-overrides.LocaleOverridesSource` (L80-L85) - Interface
  - `src.infrastructure.locale-overrides.RemoteLocales` (L121-L133) - Interface
  - `src.infrastructure.locale-overrides.mergeRemoteLocales.then() callback.target` (L273-L275) - Class
  - `src.infrastructure.locale-overrides.mergeRemoteLocales.then() callback.target.filter() callback` (L274-L274) - Function
- `src/infrastructure/session.ts`
  - `src.infrastructure.session.SessionCredential` (L30-L72) - Interface
  - `src.infrastructure.session.SessionCredential.authorize` (L37-L37) - Method
  - `src.infrastructure.session.SessionCredential.hasSession` (L41-L41) - Method
  - `src.infrastructure.session.SessionCredential.restore` (L48-L48) - Method
  - `src.infrastructure.session.SessionCredential.onUnauthorized` (L57-L60) - Method
  - `src.infrastructure.session.SessionCredential.noteActivity` (L64-L64) - Method
  - `src.infrastructure.session.SessionCredential.persistLocale` (L71-L71) - Method
- `src/modules/account/email-verification.ts`
  - `src.modules.account.email-verification.resendEmailVerification` (L28-L29) - Class
  - `src.modules.account.email-verification.resendEmailVerification.then() callback` (L29-L29) - Function
- `src/modules/account/module.ts`
  - `src.modules.account.module.'@/kernel/slots'.SlotNames` (L27-L34) - Interface
  - `src.modules.account.module.session` (L41-L54) - Class
  - `src.modules.account.module.session.authorize` (L42-L46) - Method
  - `src.modules.account.module.session.hasSession` (L47-L47) - Method
  - `src.modules.account.module.session.restore` (L48-L48) - Method
  - `src.modules.account.module.session.noteActivity` (L50-L52) - Method
- `src/modules/account/schemas.ts`
  - `src.modules.account.schemas.loginPasswordSchema` (L19-L22) - Class
  - `src.modules.account.schemas.error` (L21-L21) - Method
  - `src.modules.account.schemas.loginPasswordSchema.error` (L22-L22) - Method
  - `src.modules.account.schemas.resetPasswordConfirmSchema` (L35-L39) - Class
  - `src.modules.account.schemas.resetPasswordConfirmSchema.error` (L38-L38) - Method
- `src/modules/account/session-refresh.ts`
  - `src.modules.account.session-refresh.NO_REFRESH_ROUTES` (L40-L40) - Class
  - `src.modules.account.session-refresh.NO_REFRESH_ROUTES.ROUTES.filter() callback` (L40-L40) - Function
  - `src.modules.account.session-refresh.shouldSkipRefresh` (L49-L55) - Class
  - `src.modules.account.session-refresh.shouldSkipRefresh.NO_REFRESH_ROUTES.some() callback` (L53-L53) - Function
  - `src.modules.account.session-refresh.onUnauthorized` (L131-L211) - Class
  - `src.modules.account.session-refresh.onUnauthorized.then() callback` (L184-L196) - Function
- `src/modules/account/stores/credential.ts`
  - `src.modules.account.stores.credential.useCredentialStore` (L97-L641) - Class
  - `src.modules.account.stores.credential.useCredentialStore.defineStore('credential') callback` (L97-L641) - Function
  - `src.modules.account.stores.credential.defineStore('credential') callback.hasSession` (L133-L133) - Class
  - `src.modules.account.stores.credential.useCredentialStore.defineStore('credential') callback.hasSession.computed() callback` (L133-L133) - Function
  - `src.modules.account.stores.credential.defineStore('credential') callback.loadSessionMode` (L224-L232) - Class
  - `src.modules.account.stores.credential.useCredentialStore.defineStore('credential') callback.loadSessionMode.then() callback` (L225-L232) - Function
  - `src.modules.account.stores.credential.useCredentialStore.defineStore('credential') callback.reloadAbilities.then() callback` (L256-L261) - Function
  - `src.modules.account.stores.credential.useCredentialStore.defineStore('credential') callback.reloadAbilities.catch() callback` (L262-L262) - Function
  - `src.modules.account.stores.credential.useCredentialStore.defineStore('credential') callback.reloadAbilities.finally() callback` (L263-L265) - Function
  - `src.modules.account.stores.credential.defineStore('credential') callback.refreshToken` (L316-L355) - Class
  - `src.modules.account.stores.credential.useCredentialStore.defineStore('credential') callback.refreshToken.then() callback` (L328-L344) - Function
  - `src.modules.account.stores.credential.useCredentialStore.defineStore('credential') callback.refreshToken.catch() callback` (L345-L349) - Function
  - `src.modules.account.stores.credential.useCredentialStore.defineStore('credential') callback.refreshToken.finally() callback` (L350-L352) - Function
  - `src.modules.account.stores.credential.defineStore('credential') callback.restoreFromCookies` (L367-L376) - Class
  - `src.modules.account.stores.credential.useCredentialStore.defineStore('credential') callback.restoreFromCookies.then() callback` (L372-L376) - Function
  - `src.modules.account.stores.credential.useCredentialStore.defineStore('credential') callback.restoreFromCookies.then() callback.then() callback` (L374-L374) - Function
  - `src.modules.account.stores.credential.defineStore('credential') callback.loadViewer` (L385-L408) - Class
  - `src.modules.account.stores.credential.useCredentialStore.defineStore('credential') callback.loadViewer.then() callback` (L387-L407) - Function
  - `src.modules.account.stores.credential.useCredentialStore.defineStore('credential') callback.restore.then() callback` (L429-L436) - Function
  - `src.modules.account.stores.credential.useCredentialStore.defineStore('credential') callback.restore.catch() callback` (L437-L437) - Function
  - `src.modules.account.stores.credential.defineStore('credential') callback.touchSession` (L504-L508) - Class
  - `src.modules.account.stores.credential.useCredentialStore.defineStore('credential') callback.touchSession.catch() callback` (L508-L508) - Function
  - `src.modules.account.stores.credential.useCredentialStore.defineStore('credential') callback.rereadSession` (L517-L521) - Class
  - `src.modules.account.stores.credential.defineStore('credential') callback.rereadSession.then() callback` (L519-L519) - Function
  - `src.modules.account.stores.credential.useCredentialStore.defineStore('credential') callback.rereadSession.then() callback` (L520-L520) - Function
  - `src.modules.account.stores.credential.useCredentialStore.defineStore('credential') callback.rereadSession.catch() callback` (L521-L521) - Function
  - `src.modules.account.stores.credential.useCredentialStore.defineStore('credential') callback.onScopeDispose() callback` (L552-L552) - Function
  - `src.modules.account.stores.credential.defineStore('credential') callback.logout` (L602-L603) - Class
  - `src.modules.account.stores.credential.useCredentialStore.defineStore('credential') callback.logout.then() callback` (L603-L603) - Function
  - `src.modules.account.stores.credential.defineStore('credential') callback.logoutAll` (L612-L613) - Class
  - `src.modules.account.stores.credential.useCredentialStore.defineStore('credential') callback.logoutAll.then() callback` (L613-L613) - Function
- `src/modules/account/stores/oauth-links.ts`
  - `src.modules.account.stores.oauth-links.defineStore('account-oauth-links') callback.fetchLinks` (L92-L96) - Class
  - `src.modules.account.stores.oauth-links.defineStore('account-oauth-links') callback.unlinkProvider` (L107-L117) - Class
  - `src.modules.account.stores.oauth-links.defineStore('account-oauth-links') callback.unlinkProvider.fetchAny() callback.then() callback` (L111-L111) - Function
- `src/modules/account/stores/oauth-providers.ts`
  - `src.modules.account.stores.oauth-providers.useAccountOAuthProvidersStore` (L85-L135) - Class
  - `src.modules.account.stores.oauth-providers.useAccountOAuthProvidersStore.defineStore('account-oauth-providers') callback` (L85-L135) - Function
  - `src.modules.account.stores.oauth-providers.useAccountOAuthProvidersStore.defineStore('account-oauth-providers') callback.fetchProviders.fetchAny() callback` (L119-L126) - Function
  - `src.modules.account.stores.oauth-providers.useAccountOAuthProvidersStore.defineStore('account-oauth-providers') callback.fetchProviders.fetchAny() callback.then() callback` (L120-L126) - Function
  - `src.modules.account.stores.oauth-providers.useAccountOAuthProvidersStore.defineStore('account-oauth-providers') callback.fetchProviders.catch() callback` (L127-L127) - Function
- `src/modules/account/stores/reauth.ts`
  - `src.modules.account.stores.reauth.reauthMethods` (L37-L38) - Class
  - `src.modules.account.stores.reauth.reauthMethods.then() callback` (L38-L38) - Function
- `src/modules/antibot/config.ts`
  - `src.modules.antibot.config.fetchAntibotConfig` (L13-L17) - Class
  - `src.modules.antibot.config.fetchAntibotConfig.then() callback` (L14-L17) - Function

### Language & UI Interaction Primitives
The small, self-contained set of UI-level primitives that the language switcher and the responsive shell depend on. language-label.ts provides the Translator interface and the languageLabel function that resolves a locale code to its display name through a four-tier fallback (app dictionary → manifest native name → Intl.DisplayNames → bare code). use-focus-tooltip.ts manages the accessible focus-tooltip lifecycle (open on real focus, close on blur/escape). use-media-query.ts and use-touch-friendly-size.ts provide reactive breakpoint and touch-target sizing so the shell can adapt its layout without each component re-implementing the logic. These are the leaf nodes that the language switcher composable (Group 2) and the layout (Group 1's consumers) call into.

**Related Classes/Methods**:

- `src.i18n.language-label.Translator`:12-15
- `src.app.components.use-focus-tooltip.useFocusTooltip`:52-72
- `src.ui.composables.use-media-query.useMediaQuery`:20-47
- `src.ui.composables.use-touch-friendly-size.useTouchFriendlySize`:43-47

**Source Files:**

- `src/app/components/use-focus-tooltip.ts`
  - `src.app.components.use-focus-tooltip.FocusTooltip` (L16-L33) - Interface
  - `src.app.components.use-focus-tooltip.useFocusTooltip` (L52-L72) - Class
  - `src.app.components.use-focus-tooltip.useFocusTooltip.openTooltipOnRealFocus` (L61-L64) - Method
  - `src.app.components.use-focus-tooltip.useFocusTooltip.closeTooltip` (L65-L70) - Method
  - `src.app.components.use-focus-tooltip.useFocusTooltip.closeTooltip.setTimeout() callback` (L67-L69) - Function
- `src/app/components/use-language-switch.ts`
  - `src.app.components.use-language-switch.useLanguageSwitch.switchLanguage.catch() callback` (L67-L67) - Function
  - `src.app.components.use-language-switch.choiceLabel` (L76-L77) - Class
  - `src.app.components.use-language-switch.useLanguageSwitch.choiceLabel.t` (L77-L77) - Method
  - `src.app.components.use-language-switch.useLanguageSwitch.choiceLabel.te` (L77-L77) - Method
- `src/i18n/language-label.ts`
  - `src.i18n.language-label.Translator` (L12-L15) - Interface
- `src/ui/composables/use-media-query.ts`
  - `src.ui.composables.use-media-query.useMediaQuery` (L20-L47) - Class
  - `src.ui.composables.use-media-query.useMediaQuery.onScopeDispose() callback` (L42-L44) - Function
- `src/ui/composables/use-touch-friendly-size.ts`
  - `src.ui.composables.use-touch-friendly-size.useIsTouch` (L25-L35) - Class
  - `src.ui.composables.use-touch-friendly-size.useIsTouch.computed() callback` (L34-L34) - Function
  - `src.ui.composables.use-touch-friendly-size.useTouchFriendlySize` (L43-L47) - Class
  - `src.ui.composables.use-touch-friendly-size.useTouchFriendlySize.computed() callback` (L46-L46) - Function
  - `src.ui.composables.use-touch-friendly-size.useTouchTarget` (L55-L59) - Class
  - `src.ui.composables.use-touch-friendly-size.useTouchTarget.computed() callback` (L58-L58) - Function
  - `src.ui.composables.use-touch-friendly-size.useTouchChipSize` (L67-L71) - Class
  - `src.ui.composables.use-touch-friendly-size.useTouchChipSize.computed() callback` (L70-L70) - Function
