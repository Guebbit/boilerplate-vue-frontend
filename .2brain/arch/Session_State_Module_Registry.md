---
tags:
  - 2brain
  - 2brain/arch
  - project/target-repo
type: architecture
component: Session_State_Module_Registry
---

```mermaid
graph LR
    Session_Identity_Kernel_Aggregation_Surface["Session Identity & Kernel Aggregation Surface"]
    Session_Derived_State_Reactive_Data_Utilities["Session-Derived State & Reactive Data Utilities"]
    Webhooks_Bounded_Context_Module["Webhooks Bounded-Context Module"]
    Session_Identity_Kernel_Aggregation_Surface -- "Ambient failure notification for background badge reads" --> Session_Derived_State_Reactive_Data_Utilities
    Session_Derived_State_Reactive_Data_Utilities -- "Reactive session-state reads for authorization gating and per-person state lifecycle" --> Session_Identity_Kernel_Aggregation_Surface
    Webhooks_Bounded_Context_Module -- "Authorization gate, badge trigger wiring, and registry descriptor contribution" --> Session_Identity_Kernel_Aggregation_Surface
    Webhooks_Bounded_Context_Module -- "Inline error surfacing and optimistic-update safety in workflow views" --> Session_Derived_State_Reactive_Data_Utilities
```

## Details

Owns the Pinia session store (viewer projection, hasSession / isAuth derivation, tenant & platform CASL abilities, expiredSignal / abilitiesSignal), the SessionCredential port that the account module fills in, and the kernel-side aggregation surface that domain modules register into: collectModuleAuditFlags, useInboxNotices, useBadgeRefresh, and the shared API-envelope types (ApiErrorItem, PackedAbilities). This is the single source of truth for 'who is signed in, what may they see, and what have the modules declared?'

### Session Identity & Kernel Aggregation Surface
The architectural spine of the subsystem. Owns the Pinia session store that holds the SessionViewer projection, derives hasSession/isAuth from the registered SessionCredential port, unpacks server-published PackedAbilities into two CASL abilities (tenant + platform), and exposes can(action, subject) as the single authorization query for guards, nav entries, and action buttons. The expiredSignal and abilitiesSignal refs provide reactive re-check triggers for the shell. On the kernel side, this component provides the aggregation surface that domain modules register into: collectModuleAuditFlags merges per-module audit flags with collision detection, useInboxNotices reads the toolkit's persistent messages stamped by the inbox module (no direct module dependency), and useBadgeRefresh wires route-change, tab-visibility, and staff-notice triggers to a badge's read/clear cycle. The shared ApiErrorItem type and PackedAbilities interface bridge the HTTP transport to the session store. This is the component that makes 'who is signed in, what may they see, and what have the modules declared?' answerable from a single reactive surface.

**Related Classes/Methods**:

- `src.infrastructure.session.useSessionStore`:211-383
- `src.kernel.registry.collectModuleAuditFlags`:529-537
- `src.kernel.inbox-notices.useInboxNotices`:33-42
- `src.kernel.use-badge-refresh.useBadgeRefresh`:54-115

**Source Files:**

- `src/infrastructure/http/envelope.ts`
  - `src.infrastructure.http.envelope.ApiErrorItem` (L19-L24) - Interface
- `src/infrastructure/session.ts`
  - `src.infrastructure.session.PackedAbilities` (L105-L122) - Interface
  - `src.infrastructure.session.SessionViewer` (L164-L206) - Interface
  - `src.infrastructure.session.useSessionStore` (L211-L383) - Class
  - `src.infrastructure.session.useSessionStore.defineStore('session') callback` (L211-L383) - Function
  - `src.infrastructure.session.useSessionStore.defineStore('session') callback.hasSession.computed() callback` (L221-L221) - Function
  - `src.infrastructure.session.useSessionStore.defineStore('session') callback.isAuth.computed() callback` (L228-L228) - Function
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
- `src/ui/composables/use-server-sort.ts`
  - `src.ui.composables.use-server-sort.useServerSort.sortBy.get` (L61-L61) - Method

### Session-Derived State & Reactive Data Utilities
The reactive derivation layer and the data-manipulation utility composables that domain modules consume. The hasSession and isAuth computed refs (exposed from the session store) are the reactive signals that route guards, nav visibility, and badge triggers watch. The utility composables form a small, focused toolkit: useBlockingError provides a report/warn/clear triad for surfacing API errors that block a user action; useStaleRecord tracks whether a local record has diverged from the server (optimistic-update safety); uploadThenClear handles file-upload form state with a reset; sortTokensOf provides validated sort-token parsing for list views; and useCellSaves / useDictionaryAggregation support inline-edit and aggregation patterns in data tables. These are the 'hands' of the subsystem — the reactive state flows from the session store into these utilities, which then flow into module views.

**Related Classes/Methods**:

- `src.infrastructure.utils.use-blocking-error.useBlockingError`:58-85
- `src.infrastructure.utils.use-stale-record.useStaleRecord`:48-74

**Source Files:**

- `src/infrastructure/session.ts`
  - `src.infrastructure.session.defineStore('session') callback.hasSession` (L221-L221) - Class
  - `src.infrastructure.session.defineStore('session') callback.isAuth` (L228-L228) - Class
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

### Webhooks Bounded-Context Module
A concrete domain module that demonstrates the bounded-context pattern the subsystem's infrastructure is designed to host. The webhooks module owns its own Pinia store (webhooks) with CRUD actions (createSecret, createSubscription, enableSubscription, disableSubscription, removeSecret, fetchEventCatalog), filter state (DeliveryFilters, SubscriptionFilters), and a Zod schema (webhookEventTypesSchema) for validating event-type payloads. The domain layer (event-options.ts) encapsulates business rules like isStreamLocked that determine whether a subscription's event stream can be modified. This module is the consumer of the session store (it checks can() before rendering actions) and the producer of registry declarations (it contributes audit flags, navigation entries, and inbox notices that the kernel aggregates). Its presence in this subsystem validates the one-way dependency invariant: the module reaches into the kernel and infrastructure, never the reverse.

**Related Classes/Methods**:

- `src.modules.webhooks.schemas.webhookEventTypesSchema`:38-40
- `src.modules.webhooks.domain.event-options.isStreamLocked`:27-33

**Source Files:**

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
