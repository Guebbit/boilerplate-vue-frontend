---
tags:
  - 2brain
  - 2brain/arch
  - project/target-repo
type: architecture
component: Shared_Vocabulary_UI_Type_Contracts
---

```mermaid
graph LR
    Shared_Type_Vocabulary_UI_Contracts["Shared Type Vocabulary & UI Contracts"]
    Form_List_Data_Shaping_Helpers["Form & List Data-Shaping Helpers"]
    Account_Authentication_Flow["Account Authentication Flow"]
    Shared_Type_Vocabulary_UI_Contracts -- "Profile store applies partial patches to cached records using the null-stripping helper to avoid clobbering untouched fields" --> Form_List_Data_Shaping_Helpers
    Account_Authentication_Flow -- "Consumes consent state-machine and profile coordination APIs to gate analytics and synchronize session lifecycle" --> Shared_Type_Vocabulary_UI_Contracts
    Account_Authentication_Flow -- "Shapes form payloads into wire bodies via schema-driven transformation before dispatching to the generated REST client" --> Form_List_Data_Shaping_Helpers
```

## Details

Defines the application's shared language — the kernel slot registry, UI type contracts (detail-field rows, list-row shapes), app-nav primitives, and form/list data-shaping helpers that every domain module imports to render consistent UI. This is the lowest-level shared surface: modules never define their own slot names or row shapes; they consume the vocabulary established here. The SlotNames enum anchors the kernel's slot system, DetailFieldRow / createListStaleTracker standardize how data is displayed in detail and list views, AppNavItem provides the navigation contract for the app shell, and omitNulls / uploadThenClear normalize form payloads before they hit the HTTP layer.

### Shared Type Vocabulary & UI Contracts
The kernel-level shared language of the application. Defines the slot registry that lets modules contribute UI into shell regions without the shell knowing which module owns them, the UI type contracts that standardize how detail cards and list rows are rendered, the app-nav primitive that the shell's menu consumes, and the cross-cutting type/sort/consent primitives that every module imports. This is the 'vocabulary' half of the subsystem: pure types and enums with no runtime behavior, anchoring the kernel's slot system and the UI layer's rendering contracts.

**Related Classes/Methods**:

- `src.infrastructure.analytics-consent.useAnalyticsConsentStore`:87-224

**Source Files:**

- `src/app/components/app-nav-item.ts`
  - `src.app.components.app-nav-item.AppNavItem` (L15-L49) - Interface
- `src/infrastructure/analytics-consent.ts`
  - `src.infrastructure.analytics-consent.useAnalyticsConsentStore` (L87-L224) - Class
  - `src.infrastructure.analytics-consent.useAnalyticsConsentStore.defineStore('analytics-consent') callback` (L87-L224) - Function
  - `src.infrastructure.analytics-consent.useAnalyticsConsentStore.defineStore('analytics-consent') callback.effective.computed() callback` (L103-L106) - Function
  - `src.infrastructure.analytics-consent.useAnalyticsConsentStore.defineStore('analytics-consent') callback.effectiveAnswer.computed() callback` (L112-L113) - Function
  - `src.infrastructure.analytics-consent.useAnalyticsConsentStore.defineStore('analytics-consent') callback.promptOpen.computed() callback` (L134-L134) - Function
- `src/infrastructure/utils/logger.ts`
  - `src.infrastructure.utils.logger.LogScopes` (L47-L51) - Interface
- `src/infrastructure/utils/sort.ts`
  - `src.infrastructure.utils.sort.SingleSort` (L17-L22) - Interface
- `src/kernel/slots.ts`
  - `src.kernel.slots.SlotNames` (L25-L60) - Interface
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
- `src/modules/webhooks/domain/subscription-status.ts`
  - `src.modules.webhooks.domain.subscription-status.SubscriptionStatusFilter` (L32-L35) - Interface
- `src/modules/webhooks/types.ts`
  - `src.modules.webhooks.types.WebhookDeliveryFilters` (L12-L19) - Interface
- `src/ui/composables/use-axios-upload-progress.ts`
  - `src.ui.composables.use-axios-upload-progress.AxiosUploadProgress` (L14-L32) - Interface
- `src/ui/types.ts`
  - `src.ui.types.DetailFieldRow` (L54-L71) - Interface

### Form & List Data-Shaping Helpers
The runtime helpers that normalize form payloads and reconcile list/detail cache staleness before data reaches the HTTP layer. omitNulls strips null/undefined keys from a patch so the wire payload only carries present fields; uploadThenClear sequences a file upload and then clears the local file reference; createListStaleTracker provides a note/take pair that lets a list view flag rows whose cached detail record has drifted. These are the 'shaping' half of the subsystem: small, pure, composable functions that every domain module's store and form view imports.

**Related Classes/Methods**:

- `src.infrastructure.utils.forms.omitNulls`:235-241
- `src.infrastructure.utils.forms.uploadThenClear`:205-224
- `src.infrastructure.utils.list-row.createListStaleTracker`:40-69
- `src.modules.users.store.useUsersStore`:107-413

**Source Files:**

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

### Account Authentication Flow
The account-auth Pinia store — the canonical end-to-end consumer of the shared vocabulary and the form-shaping helpers. It owns the full authentication lifecycle: login (with MFA/deletion-pending outcome discrimination), signup (with idempotency-key protection), setAvatarAfterSignup, requestPasswordReset / confirmPasswordReset, logout (this session) and logoutEverywhere (all sessions). Every action goes through the generated REST slice and coordinates with the credential store, the profile store, and the analytics-consent store.

**Related Classes/Methods**:

- `src.modules.account.stores.auth.useAccountAuthStore.defineStore('account-auth') callback.toLoginOutcome`:84-113

**Source Files:**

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
