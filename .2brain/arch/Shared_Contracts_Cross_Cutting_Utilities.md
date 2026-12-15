---
tags:
  - 2brain
  - 2brain/arch
  - project/target-repo
type: architecture
component: Shared_Contracts_Cross_Cutting_Utilities
---

```mermaid
graph LR
    Shared_Vocabulary_UI_Type_Contracts["Shared Vocabulary & UI Type Contracts"]
    HTTP_Interaction_Protocol_Session_Guards["HTTP Interaction Protocol & Session Guards"]
    Contract_Codegen_Idempotency_Pipeline["Contract Codegen & Idempotency Pipeline"]
    HTTP_Interaction_Protocol_Session_Guards -- "calls" --> Shared_Vocabulary_UI_Type_Contracts
    Contract_Codegen_Idempotency_Pipeline -- "Build pipeline emits generated Zod schemas consumed by form payload shaping helpers" --> Shared_Vocabulary_UI_Type_Contracts
    Contract_Codegen_Idempotency_Pipeline -- "Idempotency key settlement delegates retain-vs-mint decision to HTTP error classification" --> HTTP_Interaction_Protocol_Session_Guards
    click Shared_Vocabulary_UI_Type_Contracts href "./Shared_Vocabulary_UI_Type_Contracts.md" "Details"
    click HTTP_Interaction_Protocol_Session_Guards href "./HTTP_Interaction_Protocol_Session_Guards.md" "Details"
    click Contract_Codegen_Idempotency_Pipeline href "./Contract_Codegen_Idempotency_Pipeline.md" "Details"
```

## Details

Provides the shared vocabulary layer (kernel slots, UI type contracts, app-nav primitives) and cross-cutting runtime helpers (analytics consent, idempotency, reauth prompts, error/form handling), plus the contract codegen tooling (generate-spec for shared-rules, pull-baseline for lighthouse) that keeps the OpenAPI/AsyncAPI pipeline in sync.

### Shared Vocabulary & UI Type Contracts [[Expand]](./Shared_Vocabulary_UI_Type_Contracts.md)
Defines the application's shared language — the kernel slot registry, UI type contracts (detail-field rows, list-row shapes), app-nav primitives, and form/list data-shaping helpers that every domain module imports to render consistent UI. This is the lowest-level shared surface: modules never define their own slot names or row shapes; they consume the vocabulary established here. The SlotNames enum anchors the kernel's slot system, DetailFieldRow / createListStaleTracker standardize how data is displayed in detail and list views, AppNavItem provides the navigation contract for the app shell, and omitNulls / uploadThenClear normalize form payloads before they hit the HTTP layer.

**Related Classes/Methods**:

- `src.infrastructure.utils.forms.omitNulls`:235-241
- `src.infrastructure.utils.list-row.createListStaleTracker`:40-69

**Source Files:**

- `src/app/components/app-nav-item.ts`
  - `src.app.components.app-nav-item.AppNavItem` (L15-L49) - Interface
- `src/infrastructure/analytics-consent.ts`
  - `src.infrastructure.analytics-consent.useAnalyticsConsentStore` (L87-L224) - Class
  - `src.infrastructure.analytics-consent.useAnalyticsConsentStore.defineStore('analytics-consent') callback` (L87-L224) - Function
  - `src.infrastructure.analytics-consent.useAnalyticsConsentStore.defineStore('analytics-consent') callback.effective.computed() callback` (L103-L106) - Function
  - `src.infrastructure.analytics-consent.useAnalyticsConsentStore.defineStore('analytics-consent') callback.effectiveAnswer.computed() callback` (L112-L113) - Function
  - `src.infrastructure.analytics-consent.useAnalyticsConsentStore.defineStore('analytics-consent') callback.promptOpen.computed() callback` (L134-L134) - Function
- `src/infrastructure/utils/forms.ts`
  - `src.infrastructure.utils.forms.uploadThenClear` (L205-L224) - Class
  - `src.infrastructure.utils.forms.uploadThenClear.then() callback` (L221-L222) - Function
  - `src.infrastructure.utils.forms.omitNulls` (L235-L241) - Class
  - `src.infrastructure.utils.forms.omitNulls.keys.filter() callback` (L240-L240) - Function
  - `src.infrastructure.utils.forms.omitNulls.map() callback` (L240-L240) - Function
- `src/infrastructure/utils/list-row.ts`
  - `src.infrastructure.utils.list-row.createListStaleTracker` (L40-L69) - Class
  - `src.infrastructure.utils.list-row.createListStaleTracker.note` (L52-L62) - Method
  - `src.infrastructure.utils.list-row.createListStaleTracker.take` (L67-L67) - Method
- `src/infrastructure/utils/logger.ts`
  - `src.infrastructure.utils.logger.LogScopes` (L47-L51) - Interface
- `src/infrastructure/utils/sort.ts`
  - `src.infrastructure.utils.sort.SingleSort` (L17-L22) - Interface
- `src/kernel/slots.ts`
  - `src.kernel.slots.SlotNames` (L25-L60) - Interface
- `src/modules/account/stores/auth.ts`
  - `src.modules.account.stores.auth.useAccountAuthStore.defineStore('account-auth') callback.toLoginOutcome` (L84-L113) - Class
  - `src.modules.account.stores.auth.useAccountAuthStore.defineStore('account-auth') callback.toLoginOutcome.then() callback` (L112-L112) - Function
  - `src.modules.account.stores.auth.defineStore('account-auth') callback.login` (L136-L154) - Class
  - `src.modules.account.stores.auth.defineStore('account-auth') callback.signup` (L181-L216) - Class
  - `src.modules.account.stores.auth.defineStore('account-auth') callback.setAvatarAfterSignup` (L230-L236) - Class
  - `src.modules.account.stores.auth.defineStore('account-auth') callback.setAvatarAfterSignup.then() callback` (L234-L234) - Function
  - `src.modules.account.stores.auth.defineStore('account-auth') callback.requestPasswordReset` (L247-L248) - Class
  - `src.modules.account.stores.auth.defineStore('account-auth') callback.confirmPasswordReset` (L261-L276) - Class
  - `src.modules.account.stores.auth.defineStore('account-auth') callback.logout` (L286-L293) - Class
  - `src.modules.account.stores.auth.defineStore('account-auth') callback.logoutEverywhere` (L300-L305) - Class
- `src/modules/account/stores/profile.ts`
  - `src.modules.account.stores.profile.useAccountProfileStore` (L72-L684) - Class
  - `src.modules.account.stores.profile.useAccountProfileStore.defineStore('account-profile') callback` (L72-L684) - Function
  - `src.modules.account.stores.profile.defineStore('account-profile') callback.fetchProfile` (L162-L212) - Class
  - `src.modules.account.stores.profile.useAccountProfileStore.defineStore('account-profile') callback.fetchProfile.fetchTarget() callback` (L169-L199) - Function
  - `src.modules.account.stores.profile.useAccountProfileStore.defineStore('account-profile') callback.fetchProfile.fetchTarget() callback.then() callback` (L170-L199) - Function
  - `src.modules.account.stores.profile.useAccountProfileStore.defineStore('account-profile') callback.fetchProfile.then() callback` (L202-L211) - Function
  - `src.modules.account.stores.profile.useAccountProfileStore.defineStore('account-profile') callback.fetchProfile.then() callback.then() callback` (L210-L210) - Function
  - `src.modules.account.stores.profile.useAccountProfileStore.defineStore('account-profile') callback.refetchProfile` (L220-L220) - Class
  - `src.modules.account.stores.profile.useAccountProfileStore.defineStore('account-profile') callback.refetchProfile.then() callback` (L220-L220) - Function
  - `src.modules.account.stores.profile.useAccountProfileStore.defineStore('account-profile') callback.withFreshProfile` (L230-L230) - Class
  - `src.modules.account.stores.profile.useAccountProfileStore.defineStore('account-profile') callback.withFreshProfile.then() callback` (L230-L230) - Function
  - `src.modules.account.stores.profile.defineStore('account-profile') callback.updateProfile` (L305-L372) - Class
  - `src.modules.account.stores.profile.useAccountProfileStore.defineStore('account-profile') callback.updateProfile.updateTarget() callback` (L332-L346) - Function
  - `src.modules.account.stores.profile.defineStore('account-profile') callback.updateProfile.updateTarget() callback.uploadThenClear() callback` (L337-L338) - Function
  - `src.modules.account.stores.profile.useAccountProfileStore.defineStore('account-profile') callback.updateProfile.updateTarget() callback.uploadThenClear() callback` (L339-L339) - Function
  - `src.modules.account.stores.profile.useAccountProfileStore.defineStore('account-profile') callback.updateProfile.updateTarget() callback.then() callback` (L342-L346) - Function
  - `src.modules.account.stores.profile.useAccountProfileStore.defineStore('account-profile') callback.updateProfile.then() callback` (L360-L370) - Function
  - `src.modules.account.stores.profile.useAccountProfileStore.defineStore('account-profile') callback.updateProfile.then() callback.then() callback` (L369-L369) - Function
  - `src.modules.account.stores.profile.useAccountProfileStore.defineStore('account-profile') callback.requestEmailChange.fetchAny() callback` (L413-L413) - Function
  - `src.modules.account.stores.profile.useAccountProfileStore.defineStore('account-profile') callback.cancelPendingEmailChange.fetchAny() callback` (L427-L427) - Function
  - `src.modules.account.stores.profile.useAccountProfileStore.defineStore('account-profile') callback.resendPendingEmail.fetchAny() callback` (L446-L446) - Function
  - `src.modules.account.stores.profile.useAccountProfileStore.defineStore('account-profile') callback.resendPendingEmail.then() callback` (L449-L449) - Function
  - `src.modules.account.stores.profile.useAccountProfileStore.defineStore('account-profile') callback.changePassword.fetchAny() callback` (L470-L476) - Function
  - `src.modules.account.stores.profile.useAccountProfileStore.defineStore('account-profile') callback.changePassword.fetchAny() callback.then() callback` (L472-L475) - Function
  - `src.modules.account.stores.profile.useAccountProfileStore.defineStore('account-profile') callback.confirmEmailVerification.fetchAny() callback` (L489-L489) - Function
  - `src.modules.account.stores.profile.useAccountProfileStore.defineStore('account-profile') callback.confirmEmailChange.fetchAny() callback` (L501-L501) - Function
  - `src.modules.account.stores.profile.useAccountProfileStore.defineStore('account-profile') callback.undoEmailChange.fetchAny() callback` (L513-L513) - Function
  - `src.modules.account.stores.profile.useAccountProfileStore.defineStore('account-profile') callback.watch() callback` (L521-L523) - Function
  - `src.modules.account.stores.profile.useAccountProfileStore.defineStore('account-profile') callback.saveAnalyticsConsent` (L532-L536) - Class
  - `src.modules.account.stores.profile.useAccountProfileStore.defineStore('account-profile') callback.saveAnalyticsConsent.catch() callback` (L533-L535) - Function
  - `src.modules.account.stores.profile.useAccountProfileStore.defineStore('account-profile') callback.$onAction() callback` (L542-L547) - Function
  - `src.modules.account.stores.profile.useAccountProfileStore.defineStore('account-profile') callback.$onAction() callback.after() callback` (L544-L546) - Function
  - `src.modules.account.stores.profile.useAccountProfileStore.defineStore('account-profile') callback.requestAccountDelete.fetchAny() callback` (L577-L577) - Function
  - `src.modules.account.stores.profile.useAccountProfileStore.defineStore('account-profile') callback.requestAccountDelete.fetchAny() callback.then() callback` (L577-L577) - Function
  - `src.modules.account.stores.profile.useAccountProfileStore.defineStore('account-profile') callback.requestAccountDelete.then() callback` (L577-L584) - Function
  - `src.modules.account.stores.profile.useAccountProfileStore.defineStore('account-profile') callback.requestAccountExport.fetchAny() callback` (L598-L598) - Function
  - `src.modules.account.stores.profile.useAccountProfileStore.defineStore('account-profile') callback.fetchAccountExport.fetchAny() callback` (L608-L612) - Function
  - `src.modules.account.stores.profile.useAccountProfileStore.defineStore('account-profile') callback.fetchAccountExport.fetchAny() callback.catch() callback` (L609-L612) - Function
  - `src.modules.account.stores.profile.useAccountProfileStore.defineStore('account-profile') callback.downloadAccountExport.fetchAny() callback` (L627-L627) - Function
  - `src.modules.account.stores.profile.useAccountProfileStore.defineStore('account-profile') callback.downloadAccountExport.then() callback` (L628-L628) - Function
  - `src.modules.account.stores.profile.useAccountProfileStore.defineStore('account-profile') callback.restoreAccount.fetchAny() callback` (L638-L638) - Function
  - `src.modules.account.stores.profile.useAccountProfileStore.defineStore('account-profile') callback.uploadingAvatar.computed() callback` (L643-L643) - Function
  - `src.modules.account.stores.profile.useAccountProfileStore.defineStore('account-profile') callback.removingAvatar.computed() callback` (L648-L648) - Function
  - `src.modules.account.stores.profile.useAccountProfileStore.defineStore('account-profile') callback.savingProfile.computed() callback` (L653-L653) - Function
  - `src.modules.account.stores.profile.useAccountProfileStore.defineStore('account-profile') callback.changingPendingEmail.computed() callback` (L658-L658) - Function
- `src/modules/locales/schemas.ts`
  - `src.modules.locales.schemas.tag.error` (L46-L46) - Method
  - `src.modules.locales.schemas.localesLanguageSchema.tag.error` (L48-L48) - Method
  - `src.modules.locales.schemas.name.error` (L51-L51) - Method
  - `src.modules.locales.schemas.localesLanguageSchema.name.error` (L52-L52) - Method
  - `src.modules.locales.schemas.nativeName.error` (L55-L55) - Method
  - `src.modules.locales.schemas.localesLanguageSchema.nativeName.error` (L57-L57) - Method
  - `src.modules.locales.schemas.localesEntrySchema.app.error` (L84-L84) - Method
  - `src.modules.locales.schemas.localesEntrySchema.key.error` (L85-L85) - Method
  - `src.modules.locales.schemas.localesEntrySchema.value.error` (L86-L86) - Method
- `src/modules/notes/domain/publication.ts`
  - `src.modules.notes.domain.publication.Publication` (L21-L26) - Interface
- `src/modules/notes/module.ts`
  - `src.modules.notes.module.'@/infrastructure/utils/logger.ts'.LogScopes` (L25-L27) - Interface
- `src/modules/notes/provided.ts`
  - `src.modules.notes.provided.ProvidedNote` (L19-L26) - Interface
- `src/modules/site/module.ts`
  - `src.modules.site.module.'@/kernel/slots'.SlotNames` (L20-L36) - Interface
- `src/modules/users/store.ts`
  - `src.modules.users.store.asRecords` (L97-L98) - Class
  - `src.modules.users.store.asRecords.items.map() callback` (L98-L98) - Function
  - `src.modules.users.store.useUsersStore` (L107-L413) - Class
  - `src.modules.users.store.useUsersStore.defineStore('users') callback` (L107-L413) - Function
  - `src.modules.users.store.defineStore('users') callback.hardDeleteUser` (L249-L250) - Class
  - `src.modules.users.store.useUsersStore.defineStore('users') callback.hardDeleteUser.deleteTarget() callback` (L250-L250) - Function
  - `src.modules.users.store.defineStore('users') callback.restoreUser` (L259-L265) - Class
  - `src.modules.users.store.useUsersStore.defineStore('users') callback.restoreUser.fetchAny() callback` (L260-L264) - Function
  - `src.modules.users.store.useUsersStore.defineStore('users') callback.restoreUser.fetchAny() callback.then() callback` (L261-L264) - Function
  - `src.modules.users.store.defineStore('users') callback.activateUser` (L274-L280) - Class
  - `src.modules.users.store.useUsersStore.defineStore('users') callback.activateUser.fetchAny() callback` (L275-L279) - Function
  - `src.modules.users.store.useUsersStore.defineStore('users') callback.activateUser.fetchAny() callback.then() callback` (L276-L279) - Function
  - `src.modules.users.store.defineStore('users') callback.deactivateUser` (L289-L295) - Class
  - `src.modules.users.store.useUsersStore.defineStore('users') callback.deactivateUser.fetchAny() callback` (L290-L294) - Function
  - `src.modules.users.store.useUsersStore.defineStore('users') callback.deactivateUser.fetchAny() callback.then() callback` (L291-L294) - Function
  - `src.modules.users.store.defineStore('users') callback.assignRole` (L306-L312) - Class
  - `src.modules.users.store.useUsersStore.defineStore('users') callback.assignRole.fetchAny() callback` (L307-L311) - Function
  - `src.modules.users.store.useUsersStore.defineStore('users') callback.assignRole.fetchAny() callback.then() callback` (L308-L311) - Function
  - `src.modules.users.store.defineStore('users') callback.revokeRole` (L321-L327) - Class
  - `src.modules.users.store.useUsersStore.defineStore('users') callback.revokeRole.fetchAny() callback` (L322-L326) - Function
  - `src.modules.users.store.useUsersStore.defineStore('users') callback.revokeRole.fetchAny() callback.then() callback` (L323-L326) - Function
  - `src.modules.users.store.defineStore('users') callback.applyAccessChange` (L338-L350) - Class
  - `src.modules.users.store.useUsersStore.defineStore('users') callback.applyAccessChange.then() callback` (L347-L350) - Function
  - `src.modules.users.store.defineStore('users') callback.fetchUser` (L360-L363) - Class
  - `src.modules.users.store.useUsersStore.defineStore('users') callback.fetchUser.then() callback` (L361-L362) - Function
  - `src.modules.users.store.defineStore('users') callback.watchUser` (L372-L381) - Class
  - `src.modules.users.store.useUsersStore.defineStore('users') callback.watchUser.watchOneUser() callback` (L373-L381) - Function
  - `src.modules.users.store.useUsersStore.defineStore('users') callback.watchUser.watchOneUser() callback.catch() callback` (L379-L379) - Function
- `src/modules/webhooks/domain/subscription-status.ts`
  - `src.modules.webhooks.domain.subscription-status.SubscriptionStatusFilter` (L32-L35) - Interface
- `src/modules/webhooks/types.ts`
  - `src.modules.webhooks.types.WebhookDeliveryFilters` (L12-L19) - Interface
- `src/ui/composables/use-axios-upload-progress.ts`
  - `src.ui.composables.use-axios-upload-progress.AxiosUploadProgress` (L14-L32) - Interface
- `src/ui/types.ts`
  - `src.ui.types.DetailFieldRow` (L54-L71) - Interface

### HTTP Interaction Protocol & Session Guards [[Expand]](./HTTP_Interaction_Protocol_Session_Guards.md)
Mediates all runtime HTTP interactions between the SPA and the paired backend. It provides: (1) a reauth-prompt store that intercepts 401/step-up challenges and presents a user-facing re-authentication flow without losing in-progress state; (2) error normalization (firstApiMessage, hasErrorCode, AnsweredRejection) that converts raw API error payloads into a uniform shape for UI display; (3) request-ticket management (createRequestTickets, RequestClaim) that enforces idempotent request submission and deduplication; (4) session/viewer guards (useMissingRecord, useResetOnViewerChange, useCountdown) that react to session expiry, record deletion, and viewer identity changes. This sub-component is the protocol boundary — modules call into it rather than handling HTTP edge cases directly.

**Related Classes/Methods**:

- `src.infrastructure.http.reauth-prompt.useReauthPromptStore`:42-98
- `src.infrastructure.utils.errors.firstApiMessage`:28-38
- `src.infrastructure.utils.request-ticket.createRequestTickets`:48-85
- `src.infrastructure.utils.use-missing-record.useMissingRecord`:30-52
- `src.infrastructure.utils.use-reset-on-viewer-change.useResetOnViewerChange`:22-35

**Source Files:**

- `src/infrastructure/http/reauth-prompt.ts`
  - `src.infrastructure.http.reauth-prompt.PendingStepUp` (L18-L33) - Interface
  - `src.infrastructure.http.reauth-prompt.useReauthPromptStore` (L42-L98) - Class
  - `src.infrastructure.http.reauth-prompt.useReauthPromptStore.defineStore('reauth-prompt') callback` (L42-L98) - Function
  - `src.infrastructure.http.reauth-prompt.useReauthPromptStore.defineStore('reauth-prompt') callback.isOpen.computed() callback` (L51-L51) - Function
  - `src.infrastructure.http.reauth-prompt.useReauthPromptStore.defineStore('reauth-prompt') callback.requiredMethods.computed() callback` (L56-L56) - Function
  - `src.infrastructure.http.reauth-prompt.useReauthPromptStore.defineStore('reauth-prompt') callback.requestStepUp.<function>` (L66-L68) - Function
  - `src.infrastructure.http.reauth-prompt.useReauthPromptStore.defineStore('reauth-prompt') callback.useResetOnViewerChange() callback` (L95-L95) - Function
- `src/infrastructure/utils/errors.ts`
  - `src.infrastructure.utils.errors.firstApiMessage` (L28-L38) - Class
  - `src.infrastructure.utils.errors.firstApiMessage.find() callback` (L36-L36) - Function
  - `src.infrastructure.utils.errors.AnsweredRejection` (L67-L77) - Interface
  - `src.infrastructure.utils.errors.hasErrorCode` (L217-L231) - Class
  - `src.infrastructure.utils.errors.hasErrorCode.errors.some() callback` (L223-L228) - Function
- `src/infrastructure/utils/request-ticket.ts`
  - `src.infrastructure.utils.request-ticket.RequestClaim` (L16-L27) - Interface
  - `src.infrastructure.utils.request-ticket.RequestTickets` (L32-L41) - Interface
  - `src.infrastructure.utils.request-ticket.createRequestTickets` (L48-L85) - Class
  - `src.infrastructure.utils.request-ticket.createRequestTickets.take` (L65-L78) - Method
  - `src.infrastructure.utils.request-ticket.createRequestTickets.take.Object.assign() callback` (L71-L75) - Function
  - `src.infrastructure.utils.request-ticket.createRequestTickets.take.isSameEra` (L76-L76) - Method
  - `src.infrastructure.utils.request-ticket.createRequestTickets.reset` (L79-L83) - Method
- `src/infrastructure/utils/use-missing-record.ts`
  - `src.infrastructure.utils.use-missing-record.useMissingRecord` (L30-L52) - Class
  - `src.infrastructure.utils.use-missing-record.useMissingRecord.<function>` (L35-L51) - Function
- `src/infrastructure/utils/use-reset-on-viewer-change.ts`
  - `src.infrastructure.utils.use-reset-on-viewer-change.useResetOnViewerChange` (L22-L35) - Class
  - `src.infrastructure.utils.use-reset-on-viewer-change.watch() callback` (L30-L30) - Function
  - `src.infrastructure.utils.use-reset-on-viewer-change.useResetOnViewerChange.watch() callback` (L31-L33) - Function
- `src/modules/account/composables/use-countdown.ts`
  - `src.modules.account.composables.use-countdown.useCountdown` (L21-L76) - Class
  - `src.modules.account.composables.use-countdown.useCountdown.watch() callback` (L49-L56) - Function
  - `src.modules.account.composables.use-countdown.useCountdown.watch() callback.setInterval() callback` (L53-L55) - Function
  - `src.modules.account.composables.use-countdown.useCountdown.secondsLeft.computed() callback` (L65-L73) - Function
  - `src.modules.account.composables.use-countdown.useExpiryCountdown` (L85-L86) - Class
  - `src.modules.account.composables.use-countdown.useExpiryCountdown.computed() callback` (L86-L86) - Function
- `src/modules/account/stores/oauth-links.ts`
  - `src.modules.account.stores.oauth-links.useAccountOAuthLinksStore` (L50-L128) - Class
  - `src.modules.account.stores.oauth-links.useAccountOAuthLinksStore.defineStore('account-oauth-links') callback` (L50-L128) - Function
  - `src.modules.account.stores.oauth-links.useAccountOAuthLinksStore.defineStore('account-oauth-links') callback.fetchLinks.fetchAny() callback` (L93-L96) - Function
  - `src.modules.account.stores.oauth-links.useAccountOAuthLinksStore.defineStore('account-oauth-links') callback.fetchLinks.fetchAny() callback.then() callback` (L95-L95) - Function
  - `src.modules.account.stores.oauth-links.useAccountOAuthLinksStore.defineStore('account-oauth-links') callback.unlinkProvider.fetchAny() callback` (L108-L117) - Function
  - `src.modules.account.stores.oauth-links.useAccountOAuthLinksStore.defineStore('account-oauth-links') callback.unlinkProvider.fetchAny() callback.then() callback` (L112-L115) - Function
  - `src.modules.account.stores.oauth-links.useAccountOAuthLinksStore.defineStore('account-oauth-links') callback.unlinkProvider.fetchAny() callback.then() callback.then() callback` (L115-L115) - Function
  - `src.modules.account.stores.oauth-links.useAccountOAuthLinksStore.defineStore('account-oauth-links') callback.useResetOnViewerChange() callback` (L122-L125) - Function
- `src/modules/account/stores/sessions.ts`
  - `src.modules.account.stores.sessions.useAccountSessionsStore` (L21-L87) - Class
  - `src.modules.account.stores.sessions.useAccountSessionsStore.defineStore('account-sessions') callback` (L21-L87) - Function
  - `src.modules.account.stores.sessions.useAccountSessionsStore.defineStore('account-sessions') callback.fetchSessions.fetchAny() callback` (L50-L56) - Function
  - `src.modules.account.stores.sessions.useAccountSessionsStore.defineStore('account-sessions') callback.fetchSessions.fetchAny() callback.then() callback` (L52-L55) - Function
  - `src.modules.account.stores.sessions.useAccountSessionsStore.defineStore('account-sessions') callback.revokeSession.fetchAny() callback` (L69-L70) - Function
  - `src.modules.account.stores.sessions.useAccountSessionsStore.defineStore('account-sessions') callback.revokeSession.fetchAny() callback.then() callback` (L70-L70) - Function
  - `src.modules.account.stores.sessions.useAccountSessionsStore.defineStore('account-sessions') callback.useResetOnViewerChange() callback` (L76-L79) - Function
- `src/modules/account/stores/two-factor.ts`
  - `src.modules.account.stores.two-factor.LoginChallenge` (L48-L54) - Interface
  - `src.modules.account.stores.two-factor.refetchProfileThen` (L64-L67) - Class
  - `src.modules.account.stores.two-factor.refetchProfileThen.then() callback` (L67-L67) - Function
  - `src.modules.account.stores.two-factor.useAccountTwoFactorStore` (L77-L509) - Class
  - `src.modules.account.stores.two-factor.useAccountTwoFactorStore.defineStore('account-two-factor') callback` (L77-L509) - Function
  - `src.modules.account.stores.two-factor.useAccountTwoFactorStore.defineStore('account-two-factor') callback.applyResendCooldown` (L148-L153) - Class
  - `src.modules.account.stores.two-factor.useAccountTwoFactorStore.defineStore('account-two-factor') callback.applyResendCooldown.promise.catch() callback` (L149-L153) - Function
  - `src.modules.account.stores.two-factor.defineStore('account-two-factor') callback.fetchStatus` (L167-L174) - Class
  - `src.modules.account.stores.two-factor.useAccountTwoFactorStore.defineStore('account-two-factor') callback.fetchStatus.fetchAny() callback` (L168-L174) - Function
  - `src.modules.account.stores.two-factor.useAccountTwoFactorStore.defineStore('account-two-factor') callback.fetchStatus.fetchAny() callback.then() callback` (L170-L173) - Function
  - `src.modules.account.stores.two-factor.useAccountTwoFactorStore.defineStore('account-two-factor') callback.refetchStatusThen` (L186-L192) - Class
  - `src.modules.account.stores.two-factor.useAccountTwoFactorStore.defineStore('account-two-factor') callback.refetchStatusThen.then() callback` (L188-L188) - Function
  - `src.modules.account.stores.two-factor.useAccountTwoFactorStore.defineStore('account-two-factor') callback.refetchStatusThen.catch() callback` (L189-L192) - Function
  - `src.modules.account.stores.two-factor.useAccountTwoFactorStore.defineStore('account-two-factor') callback.setupMethod.fetchAny() callback` (L211-L221) - Function
  - `src.modules.account.stores.two-factor.useAccountTwoFactorStore.defineStore('account-two-factor') callback.setupMethod.fetchAny() callback.then() callback` (L212-L221) - Function
  - `src.modules.account.stores.two-factor.useAccountTwoFactorStore.defineStore('account-two-factor') callback.sendMethodCode.fetchAny() callback` (L237-L241) - Function
  - `src.modules.account.stores.two-factor.useAccountTwoFactorStore.defineStore('account-two-factor') callback.sendMethodCode.fetchAny() callback.then() callback` (L238-L241) - Function
  - `src.modules.account.stores.two-factor.useAccountTwoFactorStore.defineStore('account-two-factor') callback.confirmMethod.fetchAny() callback` (L258-L262) - Function
  - `src.modules.account.stores.two-factor.useAccountTwoFactorStore.defineStore('account-two-factor') callback.confirmMethod.fetchAny() callback.then() callback` (L259-L262) - Function
  - `src.modules.account.stores.two-factor.useAccountTwoFactorStore.defineStore('account-two-factor') callback.removeMethod.fetchAny() callback` (L275-L275) - Function
  - `src.modules.account.stores.two-factor.useAccountTwoFactorStore.defineStore('account-two-factor') callback.disableAll.fetchAny() callback` (L287-L287) - Function
  - `src.modules.account.stores.two-factor.useAccountTwoFactorStore.defineStore('account-two-factor') callback.regenerateBackupCodes.fetchAny() callback` (L303-L303) - Function
  - `src.modules.account.stores.two-factor.defineStore('account-two-factor') callback.sendingCode` (L313-L313) - Class
  - `src.modules.account.stores.two-factor.useAccountTwoFactorStore.defineStore('account-two-factor') callback.sendingCode.computed() callback` (L313-L313) - Function
  - `src.modules.account.stores.two-factor.defineStore('account-two-factor') callback.confirmingCode` (L318-L318) - Class
  - `src.modules.account.stores.two-factor.useAccountTwoFactorStore.defineStore('account-two-factor') callback.confirmingCode.computed() callback` (L318-L318) - Function
  - `src.modules.account.stores.two-factor.defineStore('account-two-factor') callback.mutatingWithCode` (L324-L326) - Class
  - `src.modules.account.stores.two-factor.useAccountTwoFactorStore.defineStore('account-two-factor') callback.mutatingWithCode.computed() callback` (L325-L325) - Function
  - `src.modules.account.stores.two-factor.useAccountTwoFactorStore.defineStore('account-two-factor') callback.useResetOnViewerChange() callback` (L400-L404) - Function
  - `src.modules.account.stores.two-factor.defineStore('account-two-factor') callback.sendLoginCode` (L414-L425) - Class
  - `src.modules.account.stores.two-factor.useAccountTwoFactorStore.defineStore('account-two-factor') callback.sendLoginCode.fetchAny() callback` (L418-L422) - Function
  - `src.modules.account.stores.two-factor.useAccountTwoFactorStore.defineStore('account-two-factor') callback.sendLoginCode.fetchAny() callback.then() callback` (L419-L422) - Function
  - `src.modules.account.stores.two-factor.defineStore('account-two-factor') callback.submitLoginCode` (L448-L481) - Class
  - `src.modules.account.stores.two-factor.useAccountTwoFactorStore.defineStore('account-two-factor') callback.submitLoginCode.fetchAny() callback` (L451-L479) - Function
  - `src.modules.account.stores.two-factor.useAccountTwoFactorStore.defineStore('account-two-factor') callback.submitLoginCode.fetchAny() callback.then() callback` (L460-L479) - Function
- `src/modules/api-keys/store.ts`
  - `src.modules.api-keys.store.defineStore('api-keys') callback.mintCredential` (L93-L111) - Class
  - `src.modules.api-keys.store.defineStore('api-keys') callback.revokeCredential` (L125-L136) - Class
- `src/modules/locales/composables/use-dictionary-aggregation.ts`
  - `src.modules.locales.composables.use-dictionary-aggregation.useDictionaryAggregation` (L31-L277) - Function
  - `src.modules.locales.composables.use-dictionary-aggregation.appKind` (L44-L46) - Class
  - `src.modules.locales.composables.use-dictionary-aggregation.useDictionaryAggregation.appKind.computed() callback` (L45-L45) - Function
  - `src.modules.locales.composables.use-dictionary-aggregation.useDictionaryAggregation.appKind.computed() callback.apps.value.find() callback` (L45-L45) - Function
  - `src.modules.locales.composables.use-dictionary-aggregation.hasBaseline` (L51-L53) - Class
  - `src.modules.locales.composables.use-dictionary-aggregation.useDictionaryAggregation.hasBaseline.computed() callback` (L52-L52) - Function
  - `src.modules.locales.composables.use-dictionary-aggregation.useDictionaryAggregation.languages.computed() callback` (L61-L62) - Function
  - `src.modules.locales.composables.use-dictionary-aggregation.languages` (L61-L63) - Class
  - `src.modules.locales.composables.use-dictionary-aggregation.useDictionaryAggregation.languages.computed() callback.capabilities.value.filter() callback` (L62-L62) - Function
  - `src.modules.locales.composables.use-dictionary-aggregation.useDictionaryAggregation.appOptions.computed() callback` (L68-L69) - Function
  - `src.modules.locales.composables.use-dictionary-aggregation.appOptions` (L68-L70) - Class
  - `src.modules.locales.composables.use-dictionary-aggregation.useDictionaryAggregation.appOptions.computed() callback.apps.value.map() callback` (L69-L69) - Function
  - `src.modules.locales.composables.use-dictionary-aggregation.allKeys` (L146-L153) - Class
  - `src.modules.locales.composables.use-dictionary-aggregation.useDictionaryAggregation.allKeys.computed() callback` (L146-L153) - Function
  - `src.modules.locales.composables.use-dictionary-aggregation.useDictionaryAggregation.missingByTag.computed() callback` (L158-L164) - Function
  - `src.modules.locales.composables.use-dictionary-aggregation.missingByTag` (L158-L165) - Class
  - `src.modules.locales.composables.use-dictionary-aggregation.useDictionaryAggregation.missingByTag.computed() callback.languages.value.map() callback` (L160-L163) - Function
  - `src.modules.locales.composables.use-dictionary-aggregation.useDictionaryAggregation.missingByTag.computed() callback.languages.value.map() callback.allKeys.value.filter() callback` (L162-L162) - Function
  - `src.modules.locales.composables.use-dictionary-aggregation.loadLanguage` (L182-L194) - Class
  - `src.modules.locales.composables.use-dictionary-aggregation.useDictionaryAggregation.loadLanguage.then() callback` (L188-L193) - Function
  - `src.modules.locales.composables.use-dictionary-aggregation.putEntry` (L200-L206) - Class
  - `src.modules.locales.composables.use-dictionary-aggregation.useDictionaryAggregation.putEntry.rows.some() callback` (L203-L203) - Function
  - `src.modules.locales.composables.use-dictionary-aggregation.useDictionaryAggregation.putEntry.rows.map() callback` (L204-L204) - Function
  - `src.modules.locales.composables.use-dictionary-aggregation.dropEntry` (L212-L215) - Class
  - `src.modules.locales.composables.use-dictionary-aggregation.useDictionaryAggregation.dropEntry.filter() callback` (L214-L214) - Function
  - `src.modules.locales.composables.use-dictionary-aggregation.loadBoard` (L226-L234) - Class
  - `src.modules.locales.composables.use-dictionary-aggregation.useDictionaryAggregation.loadBoard.then() callback` (L229-L229) - Function
  - `src.modules.locales.composables.use-dictionary-aggregation.useDictionaryAggregation.loadBoard.then() callback.languages.value.map() callback` (L229-L229) - Function
  - `src.modules.locales.composables.use-dictionary-aggregation.useDictionaryAggregation.loadBoard.catch() callback` (L230-L233) - Function

### Contract Codegen & Idempotency Pipeline [[Expand]](./Contract_Codegen_Idempotency_Pipeline.md)
Owns the contract pipeline tooling that keeps the OpenAPI/AsyncAPI surface in sync with the shared-rules YAML definitions and the lighthouse performance baseline. The generate-spec script reads shared-rules YAML and emits typed spec artifacts (GenerateSpec, GeneratedExport, KeyedEntry) that feed the codegen step producing the Axios client and Zod schemas. The pull-baseline script fetches and caches lighthouse performance baselines for regression gating. At runtime, the IdempotencyKeyKeeper / IdempotencyKeysBySubject pair manages per-subject idempotency keys that the HTTP layer uses to tag mutating requests. The analytics-consent store's internal state machine (effective, effectiveAnswer, promptOpen) gates all telemetry emission. Vite env type declarations (ImportMetaEnv, ViteTypeOptions) anchor the build-time contract surface.

**Related Classes/Methods**:

- `scripts.contracts.shared-rules.generate-spec.GenerateSpec`:31-36
- `src.infrastructure.http.idempotency.IdempotencyKeyKeeper`:19-36
- `src.vite-env.d.ImportMetaEnv`:22-47

**Source Files:**

- `scripts/contracts/shared-rules/generate-spec.ts`
  - `scripts.contracts.shared-rules.generate-spec.GeneratedExport` (L19-L28) - Interface
  - `scripts.contracts.shared-rules.generate-spec.GenerateSpec` (L31-L36) - Interface
  - `scripts.contracts.shared-rules.generate-spec.KeyedEntry` (L39-L44) - Interface
- `scripts/lighthouse/pull-baseline.ts`
  - `scripts.lighthouse.pull-baseline.then() callback` (L24-L26) - Function
  - `scripts.lighthouse.pull-baseline.catch() callback` (L27-L32) - Function
- `src/infrastructure/analytics-consent.ts`
  - `src.infrastructure.analytics-consent.defineStore('analytics-consent') callback.effective` (L103-L106) - Class
  - `src.infrastructure.analytics-consent.defineStore('analytics-consent') callback.effectiveAnswer` (L112-L114) - Class
  - `src.infrastructure.analytics-consent.defineStore('analytics-consent') callback.promptOpen` (L134-L134) - Class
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
- `src/infrastructure/http/reauth-prompt.ts`
  - `src.infrastructure.http.reauth-prompt.defineStore('reauth-prompt') callback.isOpen` (L51-L51) - Class
  - `src.infrastructure.http.reauth-prompt.defineStore('reauth-prompt') callback.requiredMethods` (L56-L56) - Class
  - `src.infrastructure.http.reauth-prompt.defineStore('reauth-prompt') callback.requestStepUp` (L65-L68) - Class
- `src/modules/account/stores/auth.ts`
  - `src.modules.account.stores.auth.useAccountAuthStore` (L61-L316) - Class
  - `src.modules.account.stores.auth.useAccountAuthStore.defineStore('account-auth') callback` (L61-L316) - Function
  - `src.modules.account.stores.auth.useAccountAuthStore.defineStore('account-auth') callback.login.fetchAny() callback` (L142-L150) - Function
  - `src.modules.account.stores.auth.useAccountAuthStore.defineStore('account-auth') callback.login.fetchAny() callback.then() callback` (L150-L150) - Function
  - `src.modules.account.stores.auth.useAccountAuthStore.defineStore('account-auth') callback.login.then() callback` (L151-L154) - Function
  - `src.modules.account.stores.auth.useAccountAuthStore.defineStore('account-auth') callback.signup.fetchAny() callback` (L199-L215) - Function
  - `src.modules.account.stores.auth.useAccountAuthStore.defineStore('account-auth') callback.signup.fetchAny() callback.sendKeyed() callback` (L202-L213) - Function
  - `src.modules.account.stores.auth.useAccountAuthStore.defineStore('account-auth') callback.signup.fetchAny() callback.then() callback` (L215-L215) - Function
  - `src.modules.account.stores.auth.useAccountAuthStore.defineStore('account-auth') callback.setAvatarAfterSignup.then() callback` (L235-L235) - Function
  - `src.modules.account.stores.auth.useAccountAuthStore.defineStore('account-auth') callback.requestPasswordReset.fetchAny() callback` (L248-L248) - Function
  - `src.modules.account.stores.auth.useAccountAuthStore.defineStore('account-auth') callback.confirmPasswordReset.fetchAny() callback` (L267-L275) - Function
  - `src.modules.account.stores.auth.useAccountAuthStore.defineStore('account-auth') callback.confirmPasswordReset.fetchAny() callback.then() callback` (L273-L275) - Function
  - `src.modules.account.stores.auth.useAccountAuthStore.defineStore('account-auth') callback.logout.then() callback` (L288-L292) - Function
  - `src.modules.account.stores.auth.useAccountAuthStore.defineStore('account-auth') callback.logoutEverywhere.then() callback` (L301-L304) - Function
- `src/modules/account/stores/deletion-restore.ts`
  - `src.modules.account.stores.deletion-restore.PendingRestore` (L23-L32) - Interface
  - `src.modules.account.stores.deletion-restore.useAccountDeletionRestoreStore` (L37-L109) - Class
  - `src.modules.account.stores.deletion-restore.useAccountDeletionRestoreStore.defineStore('account-deletion-restore') callback` (L37-L109) - Function
  - `src.modules.account.stores.deletion-restore.defineStore('account-deletion-restore') callback.restoreAndSignIn` (L94-L106) - Class
  - `src.modules.account.stores.deletion-restore.useAccountDeletionRestoreStore.defineStore('account-deletion-restore') callback.restoreAndSignIn.fetchAny() callback` (L97-L104) - Function
  - `src.modules.account.stores.deletion-restore.useAccountDeletionRestoreStore.defineStore('account-deletion-restore') callback.restoreAndSignIn.fetchAny() callback.then() callback` (L101-L104) - Function
- `src/modules/account/stores/sessions.ts`
  - `src.modules.account.stores.sessions.defineStore('account-sessions') callback.fetchSessions` (L49-L56) - Class
  - `src.modules.account.stores.sessions.defineStore('account-sessions') callback.revokeSession` (L68-L71) - Class
- `src/modules/api-keys/schemas.ts`
  - `src.modules.api-keys.schemas.apiKeyNameSchema` (L15-L18) - Class
  - `src.modules.api-keys.schemas.apiKeyNameSchema.error` (L18-L18) - Method
  - `src.modules.api-keys.schemas.apiKeyPermissionsSchema` (L24-L26) - Class
  - `src.modules.api-keys.schemas.apiKeyPermissionsSchema.error` (L26-L26) - Method
  - `src.modules.api-keys.schemas.apiKeyExpiresAtSchema` (L34-L39) - Class
  - `src.modules.api-keys.schemas.error` (L35-L35) - Method
  - `src.modules.api-keys.schemas.apiKeyExpiresAtSchema.refine() callback` (L37-L37) - Function
  - `src.modules.api-keys.schemas.apiKeyExpiresAtSchema.error` (L38-L38) - Method
- `src/modules/api-keys/store.ts`
  - `src.modules.api-keys.store.ApiKeyFilters` (L26-L28) - Interface
  - `src.modules.api-keys.store.useApiKeysStore` (L33-L155) - Class
  - `src.modules.api-keys.store.useApiKeysStore.defineStore('api-keys') callback` (L33-L155) - Function
  - `src.modules.api-keys.store.useApiKeysStore.defineStore('api-keys') callback.mintCredential.fetchAny() callback` (L94-L110) - Function
  - `src.modules.api-keys.store.useApiKeysStore.defineStore('api-keys') callback.mintCredential.fetchAny() callback.then() callback` (L95-L110) - Function
  - `src.modules.api-keys.store.useApiKeysStore.defineStore('api-keys') callback.revokeCredential.fetchAny() callback` (L126-L126) - Function
  - `src.modules.api-keys.store.useApiKeysStore.defineStore('api-keys') callback.revokeCredential.then() callback` (L126-L136) - Function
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
- `src/modules/observability/composables/use-audit-trail.ts`
  - `src.modules.observability.composables.use-audit-trail.UseAuditTrailReturn` (L27-L40) - Interface
  - `src.modules.observability.composables.use-audit-trail.entries` (L90-L90) - Class
  - `src.modules.observability.composables.use-audit-trail.useAuditTrail.entries.computed() callback` (L90-L90) - Function
  - `src.modules.observability.composables.use-audit-trail.total` (L95-L95) - Class
  - `src.modules.observability.composables.use-audit-trail.useAuditTrail.total.computed() callback` (L95-L95) - Function
  - `src.modules.observability.composables.use-audit-trail.pages` (L100-L100) - Class
  - `src.modules.observability.composables.use-audit-trail.useAuditTrail.pages.computed() callback` (L100-L100) - Function
  - `src.modules.observability.composables.use-audit-trail.fetchPage` (L109-L109) - Class
  - `src.modules.observability.composables.use-audit-trail.useAuditTrail.fetchPage.then() callback` (L109-L109) - Function
- `src/modules/webhooks/schemas.ts`
  - `src.modules.webhooks.schemas.webhookUrlSchema` (L25-L32) - Class
  - `src.modules.webhooks.schemas.webhookUrlSchema.error` (L31-L31) - Method
- `src/modules/webhooks/store.ts`
  - `src.modules.webhooks.store.useWebhooksStore` (L91-L389) - Class
  - `src.modules.webhooks.store.useWebhooksStore.defineStore('webhooks') callback` (L91-L389) - Function
  - `src.modules.webhooks.store.useWebhooksStore.defineStore('webhooks') callback.createSubscription.fetchAnySubscriptions() callback` (L182-L187) - Function
  - `src.modules.webhooks.store.useWebhooksStore.defineStore('webhooks') callback.createSubscription.fetchAnySubscriptions() callback.then() callback` (L183-L187) - Function
  - `src.modules.webhooks.store.useWebhooksStore.defineStore('webhooks') callback.writingSubscription.computed() callback` (L193-L193) - Function
  - `src.modules.webhooks.store.useWebhooksStore.defineStore('webhooks') callback.createSecret.fetchAnySubscriptions() callback` (L208-L213) - Function
  - `src.modules.webhooks.store.useWebhooksStore.defineStore('webhooks') callback.createSecret.fetchAnySubscriptions() callback.then() callback` (L209-L213) - Function
  - `src.modules.webhooks.store.useWebhooksStore.defineStore('webhooks') callback.removeSecret.fetchAnySubscriptions() callback` (L229-L235) - Function
  - `src.modules.webhooks.store.useWebhooksStore.defineStore('webhooks') callback.removeSecret.fetchAnySubscriptions() callback.then() callback` (L232-L235) - Function
  - `src.modules.webhooks.store.useWebhooksStore.defineStore('webhooks') callback.enableSubscription.fetchAnySubscriptions() callback` (L248-L252) - Function
  - `src.modules.webhooks.store.useWebhooksStore.defineStore('webhooks') callback.enableSubscription.fetchAnySubscriptions() callback.then() callback` (L249-L252) - Function
  - `src.modules.webhooks.store.useWebhooksStore.defineStore('webhooks') callback.disableSubscription.fetchAnySubscriptions() callback` (L263-L267) - Function
  - `src.modules.webhooks.store.useWebhooksStore.defineStore('webhooks') callback.disableSubscription.fetchAnySubscriptions() callback.then() callback` (L264-L267) - Function
  - `src.modules.webhooks.store.useWebhooksStore.defineStore('webhooks') callback.replayDelivery.updateTargetDelivery() callback` (L317-L317) - Function
  - `src.modules.webhooks.store.useWebhooksStore.defineStore('webhooks') callback.eventCatalog.computed() callback` (L337-L337) - Function
  - `src.modules.webhooks.store.useWebhooksStore.defineStore('webhooks') callback.fetchEventCatalog.then() callback` (L342-L342) - Function
- `src/ui/organisms/data-table-headers.ts`
  - `src.ui.organisms.data-table-headers.CoreDataTableFieldHeader` (L17-L37) - Interface
  - `src.ui.organisms.data-table-headers.CoreDataTableSyntheticHeader` (L46-L67) - Interface
- `src/vite-env.d.ts`
  - `src.vite-env.d.ViteTypeOptions` (L13-L15) - Interface
  - `src.vite-env.d.ImportMetaEnv` (L22-L47) - Interface
