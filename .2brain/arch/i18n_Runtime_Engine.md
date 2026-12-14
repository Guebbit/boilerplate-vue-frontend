---
tags:
  - 2brain
  - 2brain/arch
  - project/target-repo
type: architecture
component: i18n_Runtime_Engine
---

```mermaid
graph LR
    HTTP_Idempotency_Response_Contract_Validation["HTTP Idempotency & Response Contract Validation"]
    Locale_Dictionary_Lifecycle_Activation_Pipeline["Locale Dictionary Lifecycle & Activation Pipeline"]
    Reactive_State_Ordering_Form_Primitives["Reactive State Ordering & Form Primitives"]
    HTTP_Idempotency_Response_Contract_Validation -- "Zod schema error thunks invoke translate at parse time for localized validation messages" --> Locale_Dictionary_Lifecycle_Activation_Pipeline
    HTTP_Idempotency_Response_Contract_Validation -- "Idempotency settle delegates keep-vs-mint decision to error classification" --> Reactive_State_Ordering_Form_Primitives
    Reactive_State_Ordering_Form_Primitives -- "Error helpers invoke translate for fallback wording and ambient toast copy" --> Locale_Dictionary_Lifecycle_Activation_Pipeline
```

## Details

The vue-i18n runtime core that the composition root installs and the router guards call. It owns the app-wide i18n instance, the translate thunk used by Zod schemas, and the full locale lifecycle: _loadLocale (lazy dictionary import), _ensureFallbackLoaded, _updateLocale (dictionary merge), _changeLanguage (activation + HTML lang/dir sync), plus the public changeLanguage, getDefaultLocale, loadBundledDictionary, mergeDictionaries, and runtimeLocaleValue. It is the single funnel through which every language activation passes, guaranteeing the fallback dictionary is present before a locale becomes active.

### HTTP Idempotency & Response Contract Validation
Owns the safe-retry semantics for guarded writes (one Idempotency-Key per user intent, kept only while the attempt may still be in-flight, minted fresh after any answer) and the route→Zod-schema map that lets the HTTP mutator validate every live response against the generated OpenAPI contract without the mutator knowing which operation it serves. Also carries the notes module's Zod schemas and store that exercise both mechanisms.

**Related Classes/Methods**:

- `src.infrastructure.http.idempotency.useIdempotencyKey`:45-62
- `src.infrastructure.http.idempotency.sendKeyed`:104-118
- `src.infrastructure.http.response-schema-map.buildCoreRouteSchemas`:154-160
- `src.modules.notes.schemas.noteBodySchema`:24-27

**Source Files:**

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

### Locale Dictionary Lifecycle & Activation Pipeline
The vue-i18n runtime core installed by the composition root and called by router guards. Owns the app-wide i18n instance, the translate thunk used by Zod schemas, and the full locale lifecycle: _loadLocale (lazy dictionary import), _ensureFallbackLoaded (guarantees fallback presence before activation), _updateLocale (deep-merge of shared + module dictionaries), _changeLanguage (activation + <html lang>/dir sync), plus the public changeLanguage, getDefaultLocale, loadBundledDictionary, mergeDictionaries, and runtimeLocaleValue. It is the single funnel through which every language activation passes.

**Related Classes/Methods**:

- `src.i18n.index._changeLanguage`:417-429
- `src.i18n.index._loadLocale`:204-232
- `src.i18n.index._ensureFallbackLoaded`:365-392
- `src.i18n.index.mergeDictionaries`:244-250
- `src.i18n.index.getDefaultLocale`:449-464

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

### Reactive State Ordering & Form Primitives
A set of pure, framework-agnostic primitives and thin Vue composables that domain stores and views consume to keep state consistent under concurrent, out-of-order network responses and to serialize/validate form data. Includes request-ticket ordering (last-write-wins with era barriers), form body serialization, API error classification, list staleness tracking, sort descriptor construction, and reactive composable guards (useBlockingError, useMissingRecord).

**Related Classes/Methods**:

- `src.infrastructure.utils.request-ticket.createRequestTickets`:48-85
- `src.infrastructure.utils.errors.firstApiMessage`:28-38
- `src.infrastructure.utils.forms.toRequestBody`:168-180
- `src.infrastructure.utils.use-blocking-error.useBlockingError`:58-85
- `src.infrastructure.utils.sort.sortFieldsOf`:100-102

**Source Files:**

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
