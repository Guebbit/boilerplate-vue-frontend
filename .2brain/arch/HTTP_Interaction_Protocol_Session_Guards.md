---
tags:
  - 2brain
  - 2brain/arch
  - project/target-repo
type: architecture
component: HTTP_Interaction_Protocol_Session_Guards
---

```mermaid
graph LR
    Reauth_Interception_Request_Ticket_Protocol["Reauth Interception & Request Ticket Protocol"]
    Session_Countdown_Credential_Lifecycle["Session Countdown & Credential Lifecycle"]
    Error_Normalization_Record_Absence_Routing["Error Normalization & Record-Absence Routing"]
    Session_Countdown_Credential_Lifecycle -- "Consumes ticket/era protocol for idempotent read ordering and viewer-change barrier" --> Reauth_Interception_Request_Ticket_Protocol
    Session_Countdown_Credential_Lifecycle -- "Consumes error envelope predicates and toast dispatch for post-write refetch failures" --> Error_Normalization_Record_Absence_Routing
```

## Details

Mediates all runtime HTTP interactions between the SPA and the paired backend. It provides: (1) a reauth-prompt store that intercepts 401/step-up challenges and presents a user-facing re-authentication flow without losing in-progress state; (2) error normalization (firstApiMessage, hasErrorCode, AnsweredRejection) that converts raw API error payloads into a uniform shape for UI display; (3) request-ticket management (createRequestTickets, RequestClaim) that enforces idempotent request submission and deduplication; (4) session/viewer guards (useMissingRecord, useResetOnViewerChange, useCountdown) that react to session expiry, record deletion, and viewer identity changes. This sub-component is the protocol boundary — modules call into it rather than handling HTTP edge cases directly.

### Reauth Interception & Request Ticket Protocol
The core protocol primitives that enforce session continuity and request idempotency at the boundary. The useReauthPromptStore is a promise-based parking lot: when a 401 step-up challenge arrives, the interceptor calls requestStepUp(requiredMethods), which suspends the in-flight request as a pending promise and opens a user-facing dialog. The store resolves or rejects that promise when the user completes (or abandons) re-authentication. useResetOnViewerChange ensures a prompt opened for one viewer is never answered by the next. The createRequestTickets factory provides a monotonically-increasing ticket/era mechanism for idempotent read ordering and stale-response rejection. Together, these primitives form the 'never lose in-progress state, never apply stale data' invariant that all module stores rely on.

**Related Classes/Methods**:

- `src.infrastructure.http.reauth-prompt.useReauthPromptStore`:42-98
- `src.infrastructure.utils.request-ticket.createRequestTickets`:48-85
- `src.infrastructure.utils.use-reset-on-viewer-change.useResetOnViewerChange`:22-35
- `src.infrastructure.http.reauth-prompt.PendingStepUp`:18-33

**Source Files:**

- `src/infrastructure/http/reauth-prompt.ts`
  - `src.infrastructure.http.reauth-prompt.PendingStepUp` (L18-L33) - Interface
  - `src.infrastructure.http.reauth-prompt.useReauthPromptStore` (L42-L98) - Class
  - `src.infrastructure.http.reauth-prompt.useReauthPromptStore.defineStore('reauth-prompt') callback` (L42-L98) - Function
  - `src.infrastructure.http.reauth-prompt.useReauthPromptStore.defineStore('reauth-prompt') callback.isOpen.computed() callback` (L51-L51) - Function
  - `src.infrastructure.http.reauth-prompt.useReauthPromptStore.defineStore('reauth-prompt') callback.requiredMethods.computed() callback` (L56-L56) - Function
  - `src.infrastructure.http.reauth-prompt.useReauthPromptStore.defineStore('reauth-prompt') callback.requestStepUp.<function>` (L66-L68) - Function
  - `src.infrastructure.http.reauth-prompt.useReauthPromptStore.defineStore('reauth-prompt') callback.useResetOnViewerChange() callback` (L95-L95) - Function
- `src/infrastructure/utils/request-ticket.ts`
  - `src.infrastructure.utils.request-ticket.RequestClaim` (L16-L27) - Interface
  - `src.infrastructure.utils.request-ticket.RequestTickets` (L32-L41) - Interface
  - `src.infrastructure.utils.request-ticket.createRequestTickets` (L48-L85) - Class
  - `src.infrastructure.utils.request-ticket.createRequestTickets.take` (L65-L78) - Method
  - `src.infrastructure.utils.request-ticket.createRequestTickets.take.Object.assign() callback` (L71-L75) - Function
  - `src.infrastructure.utils.request-ticket.createRequestTickets.take.isSameEra` (L76-L76) - Method
  - `src.infrastructure.utils.request-ticket.createRequestTickets.reset` (L79-L83) - Method
- `src/infrastructure/utils/use-reset-on-viewer-change.ts`
  - `src.infrastructure.utils.use-reset-on-viewer-change.useResetOnViewerChange` (L22-L35) - Class
  - `src.infrastructure.utils.use-reset-on-viewer-change.watch() callback` (L30-L30) - Function
  - `src.infrastructure.utils.use-reset-on-viewer-change.useResetOnViewerChange.watch() callback` (L31-L33) - Function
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

### Session Countdown & Credential Lifecycle
The time-bound state layer that makes session expiry, resend cooldowns, and credential lifecycles reactive and server-authoritative. useCountdown(deadline) is a composable that ticks a now ref every second and exposes a secondsLeft computed — the single source of truth for any 'N seconds remaining' UI. The useAccountTwoFactorStore drives the full login-time MFA challenge flow, enrollment, and credential management. Every write goes through refetchProfileThen to keep local state in sync, and every rate-limited call is wrapped by applyResendCooldown which reads the server's retryAfter from a 429 and starts the countdown before rethrowing. This sub-component ensures that no client-invented timer can disagree with the server's rate limiter or session TTL.

**Related Classes/Methods**:

- `src.modules.account.composables.use-countdown.useCountdown`:21-76
- `src.modules.account.stores.two-factor.useAccountTwoFactorStore`:77-509
- `src.modules.account.stores.two-factor.LoginChallenge`:48-54
- `src.modules.account.stores.two-factor.refetchProfileThen`:64-67

**Source Files:**

- `src/modules/account/composables/use-countdown.ts`
  - `src.modules.account.composables.use-countdown.useCountdown` (L21-L76) - Class
  - `src.modules.account.composables.use-countdown.useCountdown.watch() callback` (L49-L56) - Function
  - `src.modules.account.composables.use-countdown.useCountdown.watch() callback.setInterval() callback` (L53-L55) - Function
  - `src.modules.account.composables.use-countdown.useCountdown.secondsLeft.computed() callback` (L65-L73) - Function
  - `src.modules.account.composables.use-countdown.useExpiryCountdown` (L85-L86) - Class
  - `src.modules.account.composables.use-countdown.useExpiryCountdown.computed() callback` (L86-L86) - Function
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

### Error Normalization & Record-Absence Routing
The uniform error-shape layer that converts heterogeneous raw API error payloads into a single, predictable structure for UI consumption. firstApiMessage(error) extracts the first human-readable message from either error.errors[0].message or error.detail. hasErrorCode(error, ...codes) checks whether an AnsweredRejection carries a specific machine-readable code, enabling stores to branch on why a call failed without string-matching messages. AnsweredRejection is the typed shape that the HTTP client produces for any non-2xx response. useMissingRecord() is the navigation guard: when a 404 or 403 is detected, it routes the user to the locale-prefixed Error page. Together, these primitives ensure that no module ever inspects raw AxiosError internals.

**Related Classes/Methods**:

- `src.infrastructure.utils.errors.firstApiMessage`:28-38
- `src.infrastructure.utils.errors.hasErrorCode`:217-231
- `src.infrastructure.utils.errors.AnsweredRejection`:67-77
- `src.infrastructure.utils.use-missing-record.useMissingRecord`:30-52

**Source Files:**

- `src/infrastructure/utils/errors.ts`
  - `src.infrastructure.utils.errors.firstApiMessage` (L28-L38) - Class
  - `src.infrastructure.utils.errors.firstApiMessage.find() callback` (L36-L36) - Function
  - `src.infrastructure.utils.errors.AnsweredRejection` (L67-L77) - Interface
  - `src.infrastructure.utils.errors.hasErrorCode` (L217-L231) - Class
  - `src.infrastructure.utils.errors.hasErrorCode.errors.some() callback` (L223-L228) - Function
- `src/infrastructure/utils/use-missing-record.ts`
  - `src.infrastructure.utils.use-missing-record.useMissingRecord` (L30-L52) - Class
  - `src.infrastructure.utils.use-missing-record.useMissingRecord.<function>` (L35-L51) - Function
