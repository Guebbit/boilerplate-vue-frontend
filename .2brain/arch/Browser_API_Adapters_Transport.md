---
tags:
  - 2brain
  - 2brain/arch
  - project/target-repo
type: architecture
component: Browser_API_Adapters_Transport
---

```mermaid
graph LR
    Session_Credential_Protocol_Error_Semantics["Session Credential Protocol & Error Semantics"]
    HTTP_Transport_Pipeline_Client_Wiring["HTTP Transport Pipeline & Client Wiring"]
    Browser_Persistence_Realtime_Adapters["Browser Persistence & Realtime Adapters"]
    Session_Credential_Protocol_Error_Semantics -- "Step-up reauth triggers transport state machine and request replay" --> HTTP_Transport_Pipeline_Client_Wiring
    HTTP_Transport_Pipeline_Client_Wiring -- "Transport pipeline enforces credential protocol on every request/response cycle" --> Session_Credential_Protocol_Error_Semantics
    Browser_Persistence_Realtime_Adapters -- "SSE client reuses contract-violation error semantics for diagnostic formatting" --> Session_Credential_Protocol_Error_Semantics
    Browser_Persistence_Realtime_Adapters -- "SSE client consults transport validation policy for per-frame contract gating" --> HTTP_Transport_Pipeline_Client_Wiring
```

## Details

The thin adapters over raw browser APIs — the storage inventory (every cookie/key the app leaves, with necessity and condition metadata), the SSE client factory (persistent EventSource with contract validation and auto-reconnect), and the HTTP client installation (interceptors, single-flight, step-up, antibot). Alongside these adapters live the app-shell interaction helpers: the language-switch composable, the auth guard (tryRestoreAuth calls the registered credential's restore), and the tour-seen tracking. This is the 'write side' and 'transport side' of the adapter layer.

### Session Credential Protocol & Error Semantics
The protocol layer that defines what the session lifecycle means and how HTTP failures are interpreted. It owns the SessionCredential interface (the contract every auth module must implement: restore, authorize, onUnauthorized, noteActivity, hasSession), the RFC 7807 problem-body parser, the step-up detection interceptor (onResponseRejectWithStepUp), the contract-validation issue formatter, and the app-shell auth guard (tryRestoreAuth) that silently invokes the registered credential's restore before route access is enforced. The language-label Translator and the use-language-switch composable's label-resolution side also live here, as they are the 'read' half of the i18n interaction that the transport layer depends on for locale-aware redirects.

**Related Classes/Methods**:

- `src.infrastructure.http.problem.readProblemBody`:46-58
- `src.infrastructure.http.step-up.onResponseRejectWithStepUp`:70-111
- `src.app.guards.authentications.tryRestoreAuth`:106-110
- `src.infrastructure.http.validate.formatContractIssues`:82-85

**Source Files:**

- `src/app/components/use-language-switch.ts`
  - `src.app.components.use-language-switch.useLanguageSwitch.choiceLabel.t` (L77-L77) - Method
  - `src.app.components.use-language-switch.useLanguageSwitch.choiceLabel.te` (L77-L77) - Method
- `src/app/guards/authentications.ts`
  - `src.app.guards.authentications.'vue-router'.RouteMeta` (L66-L92) - Interface
  - `src.app.guards.authentications.tryRestoreAuth` (L106-L110) - Class
  - `src.app.guards.authentications.tryRestoreAuth.then() callback` (L109-L109) - Function
  - `src.app.guards.authentications.tryRestoreAuth.catch() callback` (L110-L110) - Function
- `src/i18n/language-label.ts`
  - `src.i18n.language-label.Translator` (L12-L15) - Interface
- `src/infrastructure/http/interceptors.ts`
  - `src.infrastructure.http.interceptors.onResponseReject` (L257-L262) - Class
  - `src.infrastructure.http.interceptors.onResponseReject.then() callback` (L260-L261) - Function
- `src/infrastructure/http/problem.ts`
  - `src.infrastructure.http.problem.readProblemBody` (L46-L58) - Class
  - `src.infrastructure.http.problem.readProblemBody.then() callback` (L56-L56) - Function
- `src/infrastructure/http/step-up.ts`
  - `src.infrastructure.http.step-up.methodsOf` (L54-L59) - Class
  - `src.infrastructure.http.step-up.methodsOf.methods.filter() callback` (L57-L57) - Function
  - `src.infrastructure.http.step-up.onResponseRejectWithStepUp` (L70-L111) - Class
  - `src.infrastructure.http.step-up.onResponseRejectWithStepUp.then() callback` (L77-L111) - Function
  - `src.infrastructure.http.step-up.onResponseRejectWithStepUp.then() callback.catch() callback` (L96-L96) - Function
  - `src.infrastructure.http.step-up.onResponseRejectWithStepUp.then() callback.then() callback` (L98-L106) - Function
- `src/infrastructure/http/validate.ts`
  - `src.infrastructure.http.validate.formatContractIssues` (L82-L85) - Class
  - `src.infrastructure.http.validate.formatContractIssues.issues.map() callback` (L85-L85) - Function
- `src/infrastructure/session.ts`
  - `src.infrastructure.session.SessionCredential.authorize` (L37-L37) - Method
  - `src.infrastructure.session.SessionCredential.hasSession` (L41-L41) - Method
  - `src.infrastructure.session.SessionCredential.restore` (L48-L48) - Method
  - `src.infrastructure.session.SessionCredential.onUnauthorized` (L57-L60) - Method
  - `src.infrastructure.session.SessionCredential.noteActivity` (L64-L64) - Method
  - `src.infrastructure.session.defineStore('session') callback.hasSession` (L221-L221) - Class
  - `src.infrastructure.session.defineStore('session') callback.isAuth` (L228-L228) - Class
- `src/modules/admin-key/session.ts`
  - `src.modules.admin-key.session.adminKeySession` (L85-L118) - Class
  - `src.modules.admin-key.session.adminKeySession.authorize` (L87-L89) - Method
  - `src.modules.admin-key.session.adminKeySession.hasSession` (L91-L91) - Method
  - `src.modules.admin-key.session.adminKeySession.restore` (L93-L96) - Method
  - `src.modules.admin-key.session.adminKeySession.onUnauthorized` (L105-L115) - Method
  - `src.modules.admin-key.session.adminKeySession.noteActivity` (L117-L117) - Method

### HTTP Transport Pipeline & Client Wiring
The concrete transport mechanism: the shared axios instance, its interceptor installation, and the request/response pipeline that every generated-client call traverses. installHttpInterceptors wires auth, ETag, download, and step-up interceptors onto the instance at boot. The orvalMutator and send functions are the entry points the OpenAPI-generated client uses to issue requests. singleFlight provides the de-duplication primitive shared by token renewal and step-up reauth. The reauth-prompt store (useReauthPromptStore, PendingStepUp) and requestFreshSession implement the step-up flow's state machine. response-schema-map (findRoute, ResponseSchemaRoute) resolves which Zod schema validates a given route's response. Form utilities (omitNulls, filter) prepare payloads before they enter the pipeline.

**Related Classes/Methods**:

- `src.infrastructure.http.install.installHttpInterceptors`:20-47
- `src.infrastructure.http.index.orvalMutator`:60-76
- `src.infrastructure.http.single-flight.singleFlight`:15-23
- `src.infrastructure.http.reauth-prompt.useReauthPromptStore`:42-98
- `src.infrastructure.http.response-schema-map.findRoute`:231-240

**Source Files:**

- `src/infrastructure/http/index.ts`
  - `src.infrastructure.http.index.send` (L24-L39) - Class
  - `src.infrastructure.http.index.send.then() callback` (L25-L39) - Function
  - `src.infrastructure.http.index.orvalMutator` (L60-L76) - Class
  - `src.infrastructure.http.index.orvalMutator.then() callback` (L74-L74) - Function
- `src/infrastructure/http/install.ts`
  - `src.infrastructure.http.install.installHttpInterceptors` (L20-L47) - Class
  - `src.infrastructure.http.install.installHttpInterceptors.instance.interceptors.response.use() callback` (L36-L38) - Function
- `src/infrastructure/http/reauth-prompt.ts`
  - `src.infrastructure.http.reauth-prompt.PendingStepUp` (L18-L33) - Interface
  - `src.infrastructure.http.reauth-prompt.useReauthPromptStore` (L42-L98) - Class
  - `src.infrastructure.http.reauth-prompt.useReauthPromptStore.defineStore('reauth-prompt') callback` (L42-L98) - Function
  - `src.infrastructure.http.reauth-prompt.defineStore('reauth-prompt') callback.isOpen` (L51-L51) - Class
  - `src.infrastructure.http.reauth-prompt.useReauthPromptStore.defineStore('reauth-prompt') callback.isOpen.computed() callback` (L51-L51) - Function
  - `src.infrastructure.http.reauth-prompt.defineStore('reauth-prompt') callback.requiredMethods` (L56-L56) - Class
  - `src.infrastructure.http.reauth-prompt.useReauthPromptStore.defineStore('reauth-prompt') callback.requiredMethods.computed() callback` (L56-L56) - Function
  - `src.infrastructure.http.reauth-prompt.defineStore('reauth-prompt') callback.requestStepUp` (L65-L68) - Class
  - `src.infrastructure.http.reauth-prompt.useReauthPromptStore.defineStore('reauth-prompt') callback.requestStepUp.<function>` (L66-L68) - Function
  - `src.infrastructure.http.reauth-prompt.useReauthPromptStore.defineStore('reauth-prompt') callback.useResetOnViewerChange() callback` (L95-L95) - Function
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
- `src/infrastructure/utils/forms.ts`
  - `src.infrastructure.utils.forms.filter() callback` (L114-L114) - Function
  - `src.infrastructure.utils.forms.uploadThenClear` (L205-L224) - Class
  - `src.infrastructure.utils.forms.uploadThenClear.rest` (L218-L220) - Class
  - `src.infrastructure.utils.forms.uploadThenClear.rest.entries.filter() callback` (L219-L219) - Function
  - `src.infrastructure.utils.forms.uploadThenClear.then() callback` (L221-L222) - Function
  - `src.infrastructure.utils.forms.omitNulls` (L235-L241) - Class
  - `src.infrastructure.utils.forms.omitNulls.keys.filter() callback` (L240-L240) - Function
  - `src.infrastructure.utils.forms.omitNulls.map() callback` (L240-L240) - Function
- `src/infrastructure/utils/use-link-token.ts`
  - `src.infrastructure.utils.use-link-token.useLinkTokenCleanup` (L44-L49) - Class
  - `src.infrastructure.utils.use-link-token.useLinkTokenCleanup.onMounted() callback` (L45-L48) - Function
- `src/infrastructure/utils/use-reset-on-viewer-change.ts`
  - `src.infrastructure.utils.use-reset-on-viewer-change.useResetOnViewerChange` (L22-L35) - Class
  - `src.infrastructure.utils.use-reset-on-viewer-change.watch() callback` (L30-L30) - Function
  - `src.infrastructure.utils.use-reset-on-viewer-change.useResetOnViewerChange.watch() callback` (L31-L33) - Function

### Browser Persistence & Realtime Adapters
The thin adapters over raw browser APIs that have no HTTP involvement: the storage inventory (BROWSER_STORAGE_ITEMS, browserStorageFor) that catalogs every cookie/key the app leaves with necessity and condition metadata; the SSE client factory (createSseClient) that opens a persistent EventSource with per-event Zod contract validation, JSON-safe parsing, and auto-reconnect with failure counting; the tour-seen tracking (hasSeenTour, markTourSeen, readKeys) that persists a six-month-expiring record in localStorage; and the language-switch composable's action side (switchLanguage, choiceLabel) that drives locale-prefixed navigation. These are the 'write side' adapters — they mutate browser state (localStorage, EventSource connections) rather than reading HTTP responses.

**Related Classes/Methods**:

- `src.infrastructure.create-sse-client.createSseClient`:128-213
- `src.infrastructure.browser-storage.browserStorageFor`:107-111
- `src.infrastructure.browser-storage.BROWSER_STORAGE_ITEMS`:94-96

**Source Files:**

- `src/app/components/use-language-switch.ts`
  - `src.app.components.use-language-switch.switchLanguage` (L53-L69) - Class
  - `src.app.components.use-language-switch.useLanguageSwitch.switchLanguage.catch() callback` (L67-L67) - Function
  - `src.app.components.use-language-switch.choiceLabel` (L76-L77) - Class
- `src/infrastructure/browser-storage.ts`
  - `src.infrastructure.browser-storage.BrowserStorageItem` (L42-L74) - Interface
  - `src.infrastructure.browser-storage.BROWSER_STORAGE_ITEMS` (L94-L96) - Class
  - `src.infrastructure.browser-storage.BROWSER_STORAGE_ITEMS.BROWSER_STORAGE_DATA.map() callback` (L95-L95) - Function
  - `src.infrastructure.browser-storage.browserStorageFor` (L107-L111) - Class
  - `src.infrastructure.browser-storage.browserStorageFor.BROWSER_STORAGE_ITEMS.filter() callback` (L111-L111) - Function
- `src/infrastructure/create-sse-client.ts`
  - `src.infrastructure.create-sse-client.SseClientCallbacks` (L31-L45) - Interface
  - `src.infrastructure.create-sse-client.SseClient` (L50-L52) - Interface
  - `src.infrastructure.create-sse-client.createSseClient` (L128-L213) - Class
  - `src.infrastructure.create-sse-client.createSseClient.open` (L156-L189) - Class
  - `src.infrastructure.create-sse-client.createSseClient.open.source.addEventListener('open') callback` (L165-L168) - Function
  - `src.infrastructure.create-sse-client.createSseClient.open.source.addEventListener('error') callback` (L169-L173) - Function
  - `src.infrastructure.create-sse-client.createSseClient.open.source.addEventListener() callback` (L177-L187) - Function
  - `src.infrastructure.create-sse-client.createSseClient.close` (L207-L211) - Method
- `src/infrastructure/session.ts`
  - `src.infrastructure.session.SessionCredential.persistLocale` (L71-L71) - Method
- `src/infrastructure/tour-seen.ts`
  - `src.infrastructure.tour-seen.readKeys` (L55-L62) - Class
  - `src.infrastructure.tour-seen.readKeys.filter() callback` (L61-L61) - Function
  - `src.infrastructure.tour-seen.keys` (L82-L82) - Class
  - `src.infrastructure.tour-seen.markTourSeen.keys.filter() callback` (L82-L82) - Function
