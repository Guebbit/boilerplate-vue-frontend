---
tags:
  - 2brain
  - 2brain/arch
  - project/target-repo
type: architecture
component: Contract_Codegen_Idempotency_Pipeline
---

```mermaid
graph LR
    Idempotency_Telemetry_Consent_Gate["Idempotency & Telemetry Consent Gate"]
    Contract_Spec_Generation_Performance_Baseline["Contract Spec Generation & Performance Baseline"]
    API_Key_Domain_Build_Type_Contract_Surface["API-Key Domain & Build-Type Contract Surface"]
    Contract_Spec_Generation_Performance_Baseline -- "Emits contract-bound typed constants consumed by domain Zod validation schemas" --> API_Key_Domain_Build_Type_Contract_Surface
    API_Key_Domain_Build_Type_Contract_Surface -- "Stamps Analytics-Consent header on every outbound request via shared axios interceptor" --> Idempotency_Telemetry_Consent_Gate
```

## Details

Owns the contract pipeline tooling that keeps the OpenAPI/AsyncAPI surface in sync with the shared-rules YAML definitions and the lighthouse performance baseline. The generate-spec script reads shared-rules YAML and emits typed spec artifacts (GenerateSpec, GeneratedExport, KeyedEntry) that feed the codegen step producing the Axios client and Zod schemas. The pull-baseline script fetches and caches lighthouse performance baselines for regression gating. At runtime, the IdempotencyKeyKeeper / IdempotencyKeysBySubject pair manages per-subject idempotency keys that the HTTP layer uses to tag mutating requests. The analytics-consent store's internal state machine (effective, effectiveAnswer, promptOpen) gates all telemetry emission. Vite env type declarations (ImportMetaEnv, ViteTypeOptions) anchor the build-time contract surface.

### Idempotency & Telemetry Consent Gate
Runtime gate on the two most safety-critical edges of the SPA: mutating HTTP requests and telemetry emission. IdempotencyKeyKeeper maintains a per-subject key map and exposes sendKeyed, which wraps Axios calls so every POST/PUT/PATCH carries a stable idempotency token. The analytics-consent Pinia store implements a three-state machine (promptOpen → effectiveAnswer → effective) that must resolve to effective === true before any Umami/observability adapter fires. Together these form the horizontal guard band between the domain-module band and the infrastructure/external-backend band.

**Related Classes/Methods**:

- `src.infrastructure.http.idempotency.IdempotencyKeyKeeper`:19-36
- `src.infrastructure.http.idempotency.sendKeyed`:104-118
- `src.infrastructure.http.idempotency.useIdempotencyKeys`:82-92

**Source Files:**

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

### Contract Spec Generation & Performance Baseline
Build-time spine of the contract pipeline. GenerateSpec reads shared-rules YAML definitions and emits a typed GeneratedExport containing KeyedEntry records — the intermediate artifact consumed by downstream codegen to produce the Axios HTTP client and Zod validation schemas. The pull-baseline script fetches and caches Lighthouse performance scores, providing the regression-gating threshold that CI compares against on every build. Sits at the top of the vertical contract pipeline: shared-rules YAML → GenerateSpec → GeneratedExport / KeyedEntry → codegen → generated client + schemas.

**Related Classes/Methods**:

- `scripts.contracts.shared-rules.generate-spec.GenerateSpec`:31-36
- `scripts.contracts.shared-rules.generate-spec.GeneratedExport`:19-28
- `scripts.contracts.shared-rules.generate-spec.KeyedEntry`:39-44

**Source Files:**

- `scripts/contracts/shared-rules/generate-spec.ts`
  - `scripts.contracts.shared-rules.generate-spec.GeneratedExport` (L19-L28) - Interface
  - `scripts.contracts.shared-rules.generate-spec.GenerateSpec` (L31-L36) - Interface
  - `scripts.contracts.shared-rules.generate-spec.KeyedEntry` (L39-L44) - Interface
- `scripts/lighthouse/pull-baseline.ts`
  - `scripts.lighthouse.pull-baseline.then() callback` (L24-L26) - Function
  - `scripts.lighthouse.pull-baseline.catch() callback` (L27-L32) - Function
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

### API-Key Domain & Build-Type Contract Surface
Anchors the build-time type contract and demonstrates the full domain-module data flow that the codegen pipeline produces. ImportMetaEnv declares the typed surface of import.meta.env for static checking of build-time configuration keys. The API-keys module exercises the generated pipeline end-to-end: Zod schemas validate user input, useApiKeysStore (Pinia) holds filters and CRUD state, and CoreDataTableFieldHeader renders column headers in the Vuetify data-table. The use-audit-trail composable ties store mutations to an append-only log.

**Related Classes/Methods**:

- `src.vite-env.d.ImportMetaEnv`:22-47
- `src.modules.api-keys.schemas.apiKeyPermissionsSchema`:24-26
- `src.modules.api-keys.store.useApiKeysStore`:33-155
- `src.ui.organisms.data-table-headers.CoreDataTableFieldHeader`:17-37

**Source Files:**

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
- `src/ui/organisms/data-table-headers.ts`
  - `src.ui.organisms.data-table-headers.CoreDataTableFieldHeader` (L17-L37) - Interface
  - `src.ui.organisms.data-table-headers.CoreDataTableSyntheticHeader` (L46-L67) - Interface
- `src/vite-env.d.ts`
  - `src.vite-env.d.ViteTypeOptions` (L13-L15) - Interface
  - `src.vite-env.d.ImportMetaEnv` (L22-L47) - Interface
