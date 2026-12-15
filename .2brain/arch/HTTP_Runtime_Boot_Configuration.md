---
tags:
  - 2brain
  - 2brain/arch
  - project/target-repo
type: architecture
component: HTTP_Runtime_Boot_Configuration
---

```mermaid
graph LR
    Session_Auth_Guard_Language_Re_entry["Session Auth Guard & Language Re-entry"]
    HTTP_Interceptor_Pipeline_Contract_Validation["HTTP Interceptor Pipeline & Contract Validation"]
    Boot_Configuration_Locale_Overrides_Port["Boot Configuration & Locale Overrides Port"]
    Session_Auth_Guard_Language_Re_entry -- "Reads locale metadata and draft-language flags to validate and drive locale re-entry transitions" --> Boot_Configuration_Locale_Overrides_Port
    HTTP_Interceptor_Pipeline_Contract_Validation -- "Dispatches auth-invalidation and reauth signals that the guard consumes for route-access decisions" --> Session_Auth_Guard_Language_Re_entry
    Boot_Configuration_Locale_Overrides_Port -- "Uses the shared axios instance and single-flight utility to perform boot-blocking configuration and locale-manifest fetches" --> HTTP_Interceptor_Pipeline_Contract_Validation
```

## Details

The boot-time wiring and the runtime HTTP pipeline. loadConfig performs the single-flight, never-rejecting fetch of the public configuration; installHttpInterceptors registers the full interceptor chain (auth token, Accept-Language, ETag, download, step-up/refresh) on the shared axios instance; interceptors.ts normalizes every rejection into the RFC 9457 problem envelope via readProblemBody / syntheticProblem; response-schema-map.ts maps method+URL to Zod schemas for live contract validation; single-flight.ts de-duplicates concurrent token-renewal and reauth prompts; locale-overrides.ts exposes the LocaleOverridesSource port and the boot-blocking listLocales / getLocaleMessages reads; authentications.ts provides tryRestoreAuth and the RouteAccess / RoutePermission types that the router guard enforces; use-language-switch.ts drives the locale-param re-entry that activates a new language.

### Session Auth Guard & Language Re-entry
The navigation-gating and locale-switching layer that sits on top of the HTTP pipeline. authentications.ts provides tryRestoreAuth and the RouteAccess / RoutePermission types that the router guard enforces; it reads the SessionCredential (from infrastructure/session.ts) to decide whether a route is reachable. use-language-switch.ts drives the locale-param re-entry that activates a new language — it re-enters the router with a new locale prefix rather than mutating the current view, so the boot-blocking locale read and the dictionary merge are re-triggered cleanly. session.ts's SessionCredential is the shared session state (authorize, hasSession, noteActivity, onUnauthorized, persistLocale, restore) that both the guard and the language switcher depend on. This is the human-facing edge of the subsystem: it turns the HTTP pipeline's auth/refresh signals into router decisions and locale transitions.

**Related Classes/Methods**:

- `src.app.guards.authentications.tryRestoreAuth`:106-110
- `src.infrastructure.session.SessionCredential`:30-72
- `src.modules.account.module.session`:41-54

**Source Files:**

- `src/app/components/use-language-switch.ts`
  - `src.app.components.use-language-switch.switchLanguage` (L53-L69) - Class
- `src/app/guards/authentications.ts`
  - `src.app.guards.authentications.'vue-router'.RouteMeta` (L66-L92) - Interface
  - `src.app.guards.authentications.tryRestoreAuth` (L106-L110) - Class
  - `src.app.guards.authentications.tryRestoreAuth.then() callback` (L109-L109) - Function
  - `src.app.guards.authentications.tryRestoreAuth.catch() callback` (L110-L110) - Function
- `src/infrastructure/session.ts`
  - `src.infrastructure.session.SessionCredential` (L30-L72) - Interface
  - `src.infrastructure.session.SessionCredential.authorize` (L37-L37) - Method
  - `src.infrastructure.session.SessionCredential.hasSession` (L41-L41) - Method
  - `src.infrastructure.session.SessionCredential.restore` (L48-L48) - Method
  - `src.infrastructure.session.SessionCredential.onUnauthorized` (L57-L60) - Method
  - `src.infrastructure.session.SessionCredential.noteActivity` (L64-L64) - Method
  - `src.infrastructure.session.SessionCredential.persistLocale` (L71-L71) - Method
- `src/modules/account/module.ts`
  - `src.modules.account.module.'@/kernel/slots'.SlotNames` (L27-L34) - Interface
  - `src.modules.account.module.session` (L41-L54) - Class
  - `src.modules.account.module.session.authorize` (L42-L46) - Method
  - `src.modules.account.module.session.hasSession` (L47-L47) - Method
  - `src.modules.account.module.session.restore` (L48-L48) - Method
  - `src.modules.account.module.session.noteActivity` (L50-L52) - Method
- `src/modules/account/stores/credential.ts`
  - `src.modules.account.stores.credential.useCredentialStore` (L97-L641) - Class
  - `src.modules.account.stores.credential.useCredentialStore.defineStore('credential') callback` (L97-L641) - Function
  - `src.modules.account.stores.credential.defineStore('credential') callback.hasSession` (L133-L133) - Class
  - `src.modules.account.stores.credential.useCredentialStore.defineStore('credential') callback.hasSession.computed() callback` (L133-L133) - Function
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

### HTTP Interceptor Pipeline & Contract Validation
The runtime HTTP pipeline. installHttpInterceptors registers the full interceptor chain (auth token, Accept-Language, ETag, download, step-up/refresh) on the shared axios instance — kept out of index.ts to avoid the session-store → generated-client → orvalMutator import cycle. interceptors.ts normalizes every rejection into the RFC 9457 problem envelope via readProblemBody / syntheticProblem / rejectionOf, lifting details.field for forms and attaching correlation headers. response-schema-map.ts maps method+URL to Zod schemas (generated from openapi.yaml) for live contract validation, with rows arriving by registration so infrastructure never imports @/modules. single-flight.ts de-duplicates concurrent token-renewal and reauth prompts. step-up.ts and session-refresh.ts handle REAUTH_REQUIRED 401s and the refresh branch. This is the central vertical flow of the subsystem: every API call passes through it.

**Related Classes/Methods**:

- `src.infrastructure.http.install.installHttpInterceptors`:20-47
- `src.infrastructure.http.interceptors.onResponseReject`:257-262
- `src.infrastructure.http.single-flight.singleFlight`:15-23
- `src.infrastructure.http.step-up.onResponseRejectWithStepUp`:70-111

**Source Files:**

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
- `src/modules/account/session-refresh.ts`
  - `src.modules.account.session-refresh.shouldSkipRefresh` (L49-L55) - Class
  - `src.modules.account.session-refresh.shouldSkipRefresh.NO_REFRESH_ROUTES.some() callback` (L53-L53) - Function
  - `src.modules.account.session-refresh.onUnauthorized` (L131-L211) - Class
  - `src.modules.account.session-refresh.onUnauthorized.then() callback` (L184-L196) - Function

### Boot Configuration & Locale Overrides Port
The boot-time, pre-mount fetch layer. loadConfig performs the single-flight, never-rejecting fetch of the public configuration (GET /config) and holds it in a module-level ref shared by every reader (session mode, OAuth providers, antibot, operator, terms). locale-overrides.ts exposes the LocaleOverridesSource port and the boot-blocking listLocales / getLocaleMessages reads that resolve to safe defaults (never reject) so the offline-bundled dictionaries remain the floor. This is the contract-first entry point: it reads the backend's published config and locale manifest before any module is known to be enabled, and it is the only place that may block first paint (bounded by BOOT_READ_TIMEOUT_MS).

**Related Classes/Methods**:

- `src.infrastructure.config.loadConfig`:34-46

**Source Files:**

- `src/infrastructure/config.ts`
  - `src.infrastructure.config.loadConfig` (L34-L46) - Class
  - `src.infrastructure.config.loadConfig.then() callback` (L36-L39) - Function
  - `src.infrastructure.config.loadConfig.catch() callback` (L40-L44) - Function
- `src/infrastructure/locale-overrides.ts`
  - `src.infrastructure.locale-overrides.RemoteLocaleList` (L59-L73) - Interface
  - `src.infrastructure.locale-overrides.LocaleOverridesSource` (L80-L85) - Interface
  - `src.infrastructure.locale-overrides.RemoteLocales` (L121-L133) - Interface
  - `src.infrastructure.locale-overrides.mergeRemoteLocales.then() callback.target` (L273-L275) - Class
  - `src.infrastructure.locale-overrides.mergeRemoteLocales.then() callback.target.filter() callback` (L274-L274) - Function
- `src/modules/account/email-verification.ts`
  - `src.modules.account.email-verification.resendEmailVerification` (L28-L29) - Class
  - `src.modules.account.email-verification.resendEmailVerification.then() callback` (L29-L29) - Function
- `src/modules/account/schemas.ts`
  - `src.modules.account.schemas.loginPasswordSchema` (L19-L22) - Class
  - `src.modules.account.schemas.error` (L21-L21) - Method
  - `src.modules.account.schemas.loginPasswordSchema.error` (L22-L22) - Method
  - `src.modules.account.schemas.resetPasswordConfirmSchema` (L35-L39) - Class
  - `src.modules.account.schemas.resetPasswordConfirmSchema.error` (L38-L38) - Method
- `src/modules/account/session-refresh.ts`
  - `src.modules.account.session-refresh.NO_REFRESH_ROUTES` (L40-L40) - Class
  - `src.modules.account.session-refresh.NO_REFRESH_ROUTES.ROUTES.filter() callback` (L40-L40) - Function
- `src/modules/account/stores/credential.ts`
  - `src.modules.account.stores.credential.defineStore('credential') callback.loadSessionMode` (L224-L232) - Class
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
