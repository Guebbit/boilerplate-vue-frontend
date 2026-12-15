---
tags:
  - 2brain
  - 2brain/arch
  - project/target-repo
type: architecture
component: Composition_Root_Application_Bootstrap
---

```mermaid
graph LR
    Bootstrap_Orchestration_Cross_Cutting_Wiring["Bootstrap Orchestration & Cross-Cutting Wiring"]
    i18n_Runtime_Locale_Lifecycle["i18n Runtime & Locale Lifecycle"]
    Router_Post_Mount_Navigation_Runtime["Router & Post-Mount Navigation Runtime"]
    Bootstrap_Orchestration_Cross_Cutting_Wiring -- "Sequences i18n initialization and installs the engine as a plugin" --> i18n_Runtime_Locale_Lifecycle
    Bootstrap_Orchestration_Cross_Cutting_Wiring -- "Installs the router and gates boot readiness on its initial navigation" --> Router_Post_Mount_Navigation_Runtime
    Router_Post_Mount_Navigation_Runtime -- "Resolves locale and titles through the i18n API during navigation" --> i18n_Runtime_Locale_Lifecycle
    click Bootstrap_Orchestration_Cross_Cutting_Wiring href "./Bootstrap_Orchestration_Cross_Cutting_Wiring.md" "Details"
    click Router_Post_Mount_Navigation_Runtime href "./Router_Post_Mount_Navigation_Runtime.md" "Details"
```

## Details

The entry-point composition root that bootstraps the Vue application (bootstrapApp), initializes the i18n runtime (locale loading, fallback resolution, pseudo-locale registration, language switching), wires app-level cross-cutting concerns (viewer-query forgetting, announcer, stale-deploy banner, error-message mapping), and orchestrates the plugin installation sequence that brings all other components online.

### Bootstrap Orchestration & Cross-Cutting Wiring [[Expand]](./Bootstrap_Orchestration_Cross_Cutting_Wiring.md)
The top-level orchestration layer that defines what happens during boot and in what order. It owns the bootstrapApp promise chain, the pseudo-locale registration gate, the remote-locale merge that populates the language switcher before the first navigation, and the post-mount cross-cutting wiring: viewer-query cache invalidation on session change, stale-deploy recovery, browser-storage item registration, response-schema lazy loading, and locale-override fetching. This is the conductor that sequences every other sub-component's initialization and installs the app-level watchers and error handlers that keep the running application coherent.

**Related Classes/Methods**:

- `src.main.bootstrapApp`:126-249
- `src.main.registerPseudoLocale`:106-117
- `src.app.forget-viewer-queries.forgetQueriesOnViewerChange`:55-107
- `src.infrastructure.locale-overrides.mergeRemoteLocales`:264-282

**Source Files:**

- `src/app/forget-viewer-queries.ts`
  - `src.app.forget-viewer-queries.forgetQueriesOnViewerChange` (L55-L107) - Class
  - `src.app.forget-viewer-queries.watch() callback` (L63-L63) - Function
  - `src.app.forget-viewer-queries.forgetQueriesOnViewerChange.watch() callback` (L89-L104) - Function
  - `src.app.forget-viewer-queries.forgetQueriesOnViewerChange.watch() callback.predicate` (L101-L102) - Method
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
- `src/app/router/stale-deploy.ts`
  - `src.app.router.stale-deploy.PreloadErrorSource` (L34-L39) - Interface
- `src/infrastructure/browser-storage.ts`
  - `src.infrastructure.browser-storage.BrowserStorageItem` (L42-L74) - Interface
  - `src.infrastructure.browser-storage.BROWSER_STORAGE_ITEMS` (L94-L96) - Class
  - `src.infrastructure.browser-storage.BROWSER_STORAGE_ITEMS.BROWSER_STORAGE_DATA.map() callback` (L95-L95) - Function
- `src/infrastructure/http/response-schema-map.ts`
  - `src.infrastructure.http.response-schema-map.routesForModules` (L132-L141) - Class
  - `src.infrastructure.http.response-schema-map.routesForModules.ROUTES.filter() callback` (L137-L140) - Function
  - `src.infrastructure.http.response-schema-map.routesForModules.map() callback` (L141-L141) - Function
  - `src.infrastructure.http.response-schema-map.buildCoreRouteSchemas` (L154-L160) - Class
  - `src.infrastructure.http.response-schema-map.buildCoreRouteSchemas.ROUTES.filter() callback` (L156-L159) - Function
  - `src.infrastructure.http.response-schema-map.buildCoreRouteSchemas.map() callback` (L160-L160) - Function
  - `src.infrastructure.http.response-schema-map.loadResponseSchemas` (L212-L223) - Class
  - `src.infrastructure.http.response-schema-map.loadResponseSchemas.moduleResponseSchemaLoaders.map() callback` (L217-L217) - Function
  - `src.infrastructure.http.response-schema-map.loadResponseSchemas.then() callback` (L220-L223) - Function
- `src/infrastructure/http/validate.ts`
  - `src.infrastructure.http.validate.formatContractIssues` (L82-L85) - Class
  - `src.infrastructure.http.validate.formatContractIssues.issues.map() callback` (L85-L85) - Function
- `src/infrastructure/locale-overrides.ts`
  - `src.infrastructure.locale-overrides.readRemoteLocales` (L175-L210) - Class
  - `src.infrastructure.locale-overrides.readRemoteLocales.then() callback` (L178-L205) - Function
  - `src.infrastructure.locale-overrides.readRemoteLocales.catch() callback` (L206-L210) - Function
  - `src.infrastructure.locale-overrides.fetchRemoteLocales` (L222-L223) - Class
  - `src.infrastructure.locale-overrides.fetchRemoteLocales.then() callback` (L223-L223) - Function
  - `src.infrastructure.locale-overrides.fetchLocaleOverrides` (L234-L241) - Class
  - `src.infrastructure.locale-overrides.fetchLocaleOverrides.catch() callback` (L236-L240) - Function
  - `src.infrastructure.locale-overrides.mergeRemoteLocales` (L264-L282) - Class
  - `src.infrastructure.locale-overrides.mergeRemoteLocales.then() callback` (L265-L282) - Function
  - `src.infrastructure.locale-overrides.withLocaleOverrides` (L291-L295) - Class
  - `src.infrastructure.locale-overrides.withLocaleOverrides.then() callback` (L295-L295) - Function
  - `src.infrastructure.locale-overrides.refreshRunningLocale` (L314-L320) - Class
  - `src.infrastructure.locale-overrides.refreshRunningLocale.then() callback` (L317-L317) - Function
  - `src.infrastructure.locale-overrides.refreshRunningLocale.catch() callback` (L318-L320) - Function
- `src/infrastructure/utils/forms.ts`
  - `src.infrastructure.utils.forms.shapeObject` (L107-L120) - Class
  - `src.infrastructure.utils.forms.filter() callback` (L114-L114) - Function
  - `src.infrastructure.utils.forms.shapeObject.map() callback` (L116-L117) - Function
  - `src.infrastructure.utils.forms.shapeObject.filter() callback` (L119-L119) - Function
  - `src.infrastructure.utils.forms.toRequestBody` (L168-L180) - Class
  - `src.infrastructure.utils.forms.toRequestBody.then() callback` (L174-L179) - Function
- `src/infrastructure/utils/money.ts`
  - `src.infrastructure.utils.money.sumDecimals` (L97-L103) - Class
  - `src.infrastructure.utils.money.sumDecimals.scale` (L98-L98) - Class
  - `src.infrastructure.utils.money.sumDecimals.scale.amounts.map() callback` (L98-L98) - Function
  - `src.infrastructure.utils.money.sumDecimals.amounts.reduce() callback` (L100-L100) - Function
- `src/infrastructure/utils/uploads.ts`
  - `src.infrastructure.utils.uploads.imageUploadSchema` (L77-L83) - Class
  - `src.infrastructure.utils.uploads.error` (L78-L78) - Method
  - `src.infrastructure.utils.uploads.imageUploadSchema.error` (L81-L81) - Method
- `src/infrastructure/utils/use-missing-record.ts`
  - `src.infrastructure.utils.use-missing-record.useMissingRecord.<function>.status` (L36-L36) - Class
  - `src.infrastructure.utils.use-missing-record.useMissingRecord.<function>.status.find() callback` (L36-L36) - Function
- `src/kernel/record-routes.ts`
  - `src.kernel.record-routes.eventTargetRouteOf.declared.find() callback` (L57-L58) - Function
  - `src.kernel.record-routes.eventTargetRouteOf.declared` (L57-L59) - Class
- `src/kernel/registry.ts`
  - `src.kernel.registry.AppNavigationEntry` (L55-L137) - Interface
  - `src.kernel.registry.AppTourStep` (L146-L179) - Interface
  - `src.kernel.registry.AppTourDefinition` (L186-L197) - Interface
  - `src.kernel.registry.AppDevelopmentLine` (L202-L220) - Interface
  - `src.kernel.registry.AppDevelopmentBlock` (L225-L237) - Interface
  - `src.kernel.registry.AppModule` (L249-L367) - Interface
  - `src.kernel.registry.routeIdentitiesOf` (L400-L410) - Class
  - `src.kernel.registry.routeIdentitiesOf.routes.flatMap() callback` (L404-L410) - Function
  - `src.kernel.registry.collectModuleNavigation` (L469-L470) - Class
  - `src.kernel.registry.collectModuleNavigation.appModules.flatMap() callback` (L470-L470) - Function
  - `src.kernel.registry.sortNavigation` (L558-L563) - Class
  - `src.kernel.registry.sortNavigation.entries.toSorted() callback` (L561-L562) - Function
  - `src.kernel.registry.collectModuleResponseSchemas` (L596-L601) - Class
  - `src.kernel.registry.collectModuleResponseSchemas.appModules.map() callback` (L600-L600) - Function
  - `src.kernel.registry.collectModuleResponseSchemas.filter() callback` (L601-L601) - Function
  - `src.kernel.registry.collectModuleLoadingKeys` (L632-L633) - Class
  - `src.kernel.registry.collectModuleLoadingKeys.appModules.flatMap() callback` (L633-L633) - Function
  - `src.kernel.registry.collectModuleSession.credentials` (L684-L684) - Class
  - `src.kernel.registry.collectModuleSession.credentials.appModules.flatMap() callback` (L684-L684) - Function
- `src/kernel/use-badge-refresh.ts`
  - `src.kernel.use-badge-refresh.useBadgeRefresh.staffNoticeCount` (L80-L82) - Class
  - `src.kernel.use-badge-refresh.useBadgeRefresh.staffNoticeCount.computed() callback` (L81-L81) - Function
  - `src.kernel.use-badge-refresh.useBadgeRefresh.staffNoticeCount.computed() callback.notices.value.filter() callback` (L81-L81) - Function
  - `src.kernel.use-badge-refresh.watch() callback` (L86-L89) - Function
- `src/main.ts`
  - `src.main.onLocaleLoadError() callback` (L73-L75) - Function
  - `src.main.registerPseudoLocale` (L106-L117) - Class
  - `src.main.registerPseudoLocale.then() callback` (L113-L113) - Function
  - `src.main.registerPseudoLocale.catch() callback` (L114-L116) - Function
  - `src.main.bootstrapApp` (L126-L249) - Class
  - `src.main.then() callback` (L128-L162) - Function
  - `src.main.bootstrapApp.then() callback` (L163-L249) - Function
  - `src.main.bootstrapApp.then() callback.catch() callback` (L202-L207) - Function
  - `src.main.bootstrapApp.then() callback.watch() callback` (L231-L231) - Function
  - `src.main.bootstrapApp.then() callback.then() callback` (L242-L248) - Function
  - `src.main.catch() callback` (L251-L268) - Function

### i18n Runtime & Locale Lifecycle
The self-contained internationalization engine that owns the single vue-i18n instance and every operation on it: loading bundled dictionaries, deep-merging module-contributed slices, registering server-fetched overrides, resolving fallbacks, switching the active language, and applying html lang attributes. It also provides locale-aware navigation helpers and the pseudo-localization installer for layout stress-testing. All other sub-components interact with this engine exclusively through its exported API (loadLocale, changeLanguage, translate, updateLocale, getDefaultLocale), never touching the vue-i18n instance directly.

**Related Classes/Methods**:

- `src.i18n.index._loadLocale`:204-232
- `src.i18n.index._updateLocale`:316-340
- `src.i18n.index.changeLanguage`:437-439
- `src.i18n.index.loadBundledDictionary`:267-283
- `src.i18n.pseudo.installPseudoLocale`:96-100

**Source Files:**

- `src/i18n/index.ts`
  - `src.i18n.index.I18nRuntimeConfig` (L26-L29) - Interface
  - `src.i18n.index.runtimeLocaleValue` (L38-L42) - Function
  - `src.i18n.index.TranslationDictionaries` (L48-L55) - Interface
  - `src.i18n.index.bundledLocales.map() callback` (L73-L74) - Function
  - `src.i18n.index.bundledLocales` (L73-L75) - Class
  - `src.i18n.index.i18n.modifiers.customSnakeCase` (L175-L175) - Method
  - `src.i18n.index._loadLocale` (L204-L232) - Function
  - `src.i18n.index._loadLocale.then() callback` (L219-L223) - Function
  - `src.i18n.index._loadLocale.then() callback.then() callback` (L221-L222) - Function
  - `src.i18n.index._loadLocale.catch() callback` (L225-L228) - Function
  - `src.i18n.index.mergeDictionaries` (L244-L250) - Class
  - `src.i18n.index.mergeDictionaries.mergeWith() callback` (L248-L249) - Function
  - `src.i18n.index.loadBundledDictionary` (L267-L283) - Function
  - `src.i18n.index.loadBundledDictionary.catch() callback` (L273-L276) - Function
  - `src.i18n.index.loadBundledDictionary.map() callback` (L277-L277) - Function
  - `src.i18n.index.loadBundledDictionary.then() callback` (L278-L282) - Function
  - `src.i18n.index.loadLocale` (L291-L293) - Function
  - `src.i18n.index._updateLocale` (L316-L340) - Function
  - `src.i18n.index._updateLocale.map() callback` (L324-L324) - Function
  - `src.i18n.index._updateLocale.then() callback` (L325-L338) - Function
  - `src.i18n.index.updateLocale` (L349-L351) - Function
  - `src.i18n.index._ensureFallbackLoaded` (L365-L392) - Function
  - `src.i18n.index._ensureFallbackLoaded.then() callback` (L385-L386) - Function
  - `src.i18n.index._ensureFallbackLoaded.catch() callback` (L388-L390) - Function
  - `src.i18n.index.applyHtmlLocaleAttributes` (L403-L407) - Function
  - `src.i18n.index._changeLanguage` (L417-L429) - Function
  - `src.i18n.index.then() callback` (L423-L423) - Function
  - `src.i18n.index._changeLanguage.then() callback` (L428-L428) - Function
  - `src.i18n.index.changeLanguage` (L437-L439) - Function
  - `src.i18n.index.getDefaultLocale` (L449-L464) - Function
- `src/i18n/pseudo.ts`
  - `src.i18n.pseudo.isRendered` (L50-L51) - Class
  - `src.i18n.pseudo.isRendered.pieces.every() callback` (L51-L51) - Function
  - `src.i18n.pseudo.pseudoLocalize` (L74-L84) - Class
  - `src.i18n.pseudo.pseudoLocalize.translated.map() callback` (L81-L81) - Function
  - `src.i18n.pseudo.installPseudoLocale` (L96-L100) - Class
  - `src.i18n.pseudo.installPseudoLocale.then() callback` (L97-L99) - Function
- `src/i18n/router-link.ts`
  - `src.i18n.router-link.prefixLocalePath` (L24-L28) - Function
  - `src.i18n.router-link.routerLinkI18n` (L41-L57) - Function
- `src/kernel/history-link.ts`
  - `src.kernel.history-link.useHistoryLink` (L24-L44) - Class
  - `src.kernel.history-link.useHistoryLink.computed() callback` (L35-L43) - Function
- `src/modules/account/composables/use-password-breach-check.ts`
  - `src.modules.account.composables.use-password-breach-check.usePasswordBreachCheck` (L21-L83) - Class
  - `src.modules.account.composables.use-password-breach-check.usePasswordBreachCheck.send` (L43-L58) - Class
  - `src.modules.account.composables.use-password-breach-check.usePasswordBreachCheck.send.debounce() callback` (L43-L58) - Function
  - `src.modules.account.composables.use-password-breach-check.usePasswordBreachCheck.send.debounce() callback.then() callback` (L47-L50) - Function
  - `src.modules.account.composables.use-password-breach-check.usePasswordBreachCheck.send.debounce() callback.catch() callback` (L51-L54) - Function
  - `src.modules.account.composables.use-password-breach-check.usePasswordBreachCheck.send.debounce() callback.finally() callback` (L55-L57) - Function
  - `src.modules.account.composables.use-password-breach-check.usePasswordBreachCheck.onScopeDispose() callback` (L80-L80) - Function
- `src/modules/account/composables/use-password-strength.ts`
  - `src.modules.account.composables.use-password-strength.loadZxcvbn` (L22-L54) - Class
  - `src.modules.account.composables.use-password-strength.loadZxcvbn.then() callback` (L29-L43) - Function
  - `src.modules.account.composables.use-password-strength.loadZxcvbn.catch() callback` (L49-L52) - Function
  - `src.modules.account.composables.use-password-strength.usePasswordStrength` (L65-L91) - Class
  - `src.modules.account.composables.use-password-strength.usePasswordStrength.watch() callback` (L70-L86) - Function
  - `src.modules.account.composables.use-password-strength.usePasswordStrength.watch() callback.then() callback` (L81-L84) - Function
  - `src.modules.account.composables.use-password-strength.usePasswordStrength.watch() callback.catch() callback` (L85-L85) - Function
- `src/modules/account/stores/oauth-links.ts`
  - `src.modules.account.stores.oauth-links.startProviderLink` (L34-L45) - Class
  - `src.modules.account.stores.oauth-links.startProviderLink.then() callback` (L41-L45) - Function
- `src/modules/account/stores/reauth.ts`
  - `src.modules.account.stores.reauth.sendReauthCode` (L46-L48) - Class
  - `src.modules.account.stores.reauth.sendReauthCode.then() callback` (L48-L48) - Function
- `src/modules/observability/composables/use-consultations.ts`
  - `src.modules.observability.composables.use-consultations.UseConsultationsReturn` (L22-L35) - Interface
  - `src.modules.observability.composables.use-consultations.useConsultations` (L42-L59) - Class
  - `src.modules.observability.composables.use-consultations.useConsultations.items.computed() callback` (L52-L52) - Function
  - `src.modules.observability.composables.use-consultations.useConsultations.windowDays.computed() callback` (L53-L53) - Function
  - `src.modules.observability.composables.use-consultations.useConsultations.pages.computed() callback` (L54-L54) - Function
  - `src.modules.observability.composables.use-consultations.useConsultations.fetchPage` (L57-L57) - Method
  - `src.modules.observability.composables.use-consultations.useConsultations.fetchPage.then() callback` (L57-L57) - Function
- `src/ui/composables/use-server-sort.ts`
  - `src.ui.composables.use-server-sort.ServerSortOptions` (L15-L20) - Interface
  - `src.ui.composables.use-server-sort.ServerSort` (L25-L30) - Interface

### Router & Post-Mount Navigation Runtime [[Expand]](./Router_Post_Mount_Navigation_Runtime.md)
The Vue Router instance and its surrounding navigation runtime. Owns the locale-prefixed route table (shell routes plus module-contributed routes merged via the kernel registry), the navigation guards (locale-choice, authentication, route-access enforcement), the afterEach pipeline that sets the document title, fires the accessibility announcer, and manages focus transfer. Contains the anchor-scrolling logic, the error-message mapping that translates raw API error strings into user-facing i18n keys, and the post-mount callbacks in main.ts that wire the session-watched locale refresh and analytics consent sync.

**Related Classes/Methods**:

- `src.app.router.index.router`:120-225
- `src.app.router.announcer.announceRouteChange`:31-36
- `src.app.router.anchor.waitForAnchor`:24-44
- `src.app.utils.error-messages.isKnownErrorMessage`:28-29

**Source Files:**

- `src/app/router/anchor.ts`
  - `src.app.router.anchor.waitForAnchor` (L24-L44) - Class
  - `src.app.router.anchor.waitForAnchor.<function>` (L25-L44) - Function
- `src/app/router/announcer.ts`
  - `src.app.router.announcer.announceRouteChange` (L31-L36) - Class
  - `src.app.router.announcer.announceRouteChange.nextTick() callback` (L33-L35) - Function
- `src/app/router/index.ts`
  - `src.app.router.index.router` (L120-L225) - Class
  - `src.app.router.index.router.scrollBehavior` (L142-L152) - Method
  - `src.app.router.index.router.scrollBehavior.then() callback` (L147-L148) - Function
  - `src.app.router.index.router.routes.children.component` (L192-L192) - Method
  - `src.app.router.index.router.routes.children.children.redirect` (L199-L206) - Method
  - `src.app.router.index.router.routes.redirect` (L215-L222) - Method
  - `src.app.router.index.router.onError() callback` (L244-L308) - Function
  - `src.app.router.index.router.onError() callback.recoverFromStaleDeploy() callback` (L261-L261) - Function
  - `src.app.router.index.router.beforeEach() callback` (L323-L330) - Function
  - `src.app.router.index.router.beforeEach() callback.then() callback` (L329-L329) - Function
  - `src.app.router.index.router.afterEach() callback` (L361-L396) - Function
- `src/app/utils/error-messages.ts`
  - `src.app.utils.error-messages.isKnownErrorMessage` (L28-L29) - Class
  - `src.app.utils.error-messages.isKnownErrorMessage.KNOWN_ERROR_MESSAGE_PREFIXES.some() callback` (L29-L29) - Function
- `src/main.ts`
  - `src.main.then() callback.then() callback` (L160-L160) - Function
  - `src.main.then() callback.watch() callback` (L229-L229) - Function
- `src/modules/account/composables/use-countdown.ts`
  - `src.modules.account.composables.use-countdown.secondsLeft` (L65-L73) - Class
  - `src.modules.account.composables.use-countdown.useCountdownAnnouncement` (L120-L150) - Class
  - `src.modules.account.composables.use-countdown.useCountdownAnnouncement.watch() callback` (L139-L145) - Function
  - `src.modules.account.composables.use-countdown.useCountdownAnnouncement.watch() callback.threshold` (L140-L140) - Class
  - `src.modules.account.composables.use-countdown.useCountdownAnnouncement.watch() callback.threshold.ANNOUNCEMENT_THRESHOLDS.find() callback` (L140-L140) - Function
- `src/modules/account/domain/permission-list.ts`
  - `src.modules.account.domain.permission-list.PermissionRule` (L11-L20) - Interface
  - `src.modules.account.domain.permission-list.PermissionLine` (L25-L30) - Interface
  - `src.modules.account.domain.permission-list.permissionsOf` (L47-L67) - Class
  - `src.modules.account.domain.permission-list.permissionsOf.toSorted() callback` (L60-L60) - Function
  - `src.modules.account.domain.permission-list.permissionsOf.map() callback` (L61-L66) - Function
  - `src.modules.account.domain.permission-list.permissionsOf.map() callback.actions.toSorted() callback` (L64-L64) - Function
  - `src.modules.account.domain.permission-list.permissionsOf.map() callback.actions.map() callback` (L65-L65) - Function
- `src/modules/account/schemas.ts`
  - `src.modules.account.schemas.signupPasswordConfirmSchema` (L27-L29) - Class
  - `src.modules.account.schemas.signupPasswordConfirmSchema.error` (L28-L28) - Method
- `src/modules/account/stores/oauth-providers.ts`
  - `src.modules.account.stores.oauth-providers.oauthStartUrl.parameters` (L72-L76) - Class
  - `src.modules.account.stores.oauth-providers.oauthStartUrl.parameters.filter() callback` (L73-L74) - Function
  - `src.modules.account.stores.oauth-providers.defineStore('account-oauth-providers') callback.fetchProviders` (L117-L128) - Class
- `src/modules/account/stores/profile.ts`
  - `src.modules.account.stores.profile.defineStore('account-profile') callback.changePassword` (L468-L478) - Class
  - `src.modules.account.stores.profile.defineStore('account-profile') callback.confirmEmailVerification` (L488-L489) - Class
  - `src.modules.account.stores.profile.defineStore('account-profile') callback.confirmEmailChange` (L500-L501) - Class
  - `src.modules.account.stores.profile.defineStore('account-profile') callback.undoEmailChange` (L512-L513) - Class
  - `src.modules.account.stores.profile.defineStore('account-profile') callback.watch() callback` (L520-L520) - Function
  - `src.modules.account.stores.profile.defineStore('account-profile') callback.requestAccountDelete` (L576-L584) - Class
  - `src.modules.account.stores.profile.defineStore('account-profile') callback.requestAccountExport` (L597-L598) - Class
  - `src.modules.account.stores.profile.defineStore('account-profile') callback.fetchAccountExport` (L607-L613) - Class
  - `src.modules.account.stores.profile.defineStore('account-profile') callback.downloadAccountExport` (L626-L629) - Class
  - `src.modules.account.stores.profile.defineStore('account-profile') callback.restoreAccount` (L638-L638) - Class
  - `src.modules.account.stores.profile.defineStore('account-profile') callback.uploadingAvatar` (L643-L643) - Class
  - `src.modules.account.stores.profile.defineStore('account-profile') callback.removingAvatar` (L648-L648) - Class
  - `src.modules.account.stores.profile.defineStore('account-profile') callback.savingProfile` (L653-L653) - Class
  - `src.modules.account.stores.profile.defineStore('account-profile') callback.changingPendingEmail` (L658-L658) - Class
- `src/modules/notes/composables/use-note-transition.ts`
  - `src.modules.notes.composables.use-note-transition.useNoteTransition.changeStatus.singleFlight() callback` (L53-L70) - Function
  - `src.modules.notes.composables.use-note-transition.useNoteTransition.changeStatus.singleFlight() callback.then() callback` (L60-L62) - Function
  - `src.modules.notes.composables.use-note-transition.useNoteTransition.changeStatus.singleFlight() callback.catch() callback` (L63-L66) - Function
  - `src.modules.notes.composables.use-note-transition.useNoteTransition.changeStatus.singleFlight() callback.finally() callback` (L67-L69) - Function
- `src/modules/notes/schemas.ts`
  - `src.modules.notes.schemas.noteTitleSchema` (L15-L18) - Class
  - `src.modules.notes.schemas.noteTitleSchema.error` (L18-L18) - Method
  - `src.modules.notes.schemas.noteBodySchema` (L24-L27) - Class
  - `src.modules.notes.schemas.error` (L25-L25) - Method
  - `src.modules.notes.schemas.noteBodySchema.error` (L27-L27) - Method
- `src/modules/observability/store.ts`
  - `src.modules.observability.store.useObservabilityRealtimeStore` (L16-L117) - Class
  - `src.modules.observability.store.useObservabilityRealtimeStore.defineStore('observability-realtime') callback` (L16-L117) - Function
- `src/modules/observability/types.ts`
  - `src.modules.observability.types.AdminKpiCard` (L33-L42) - Interface
  - `src.modules.observability.types.AdminAuditFilters` (L47-L68) - Interface
  - `src.modules.observability.types.RealtimeMetricsEntry` (L74-L91) - Interface
- `src/ui/composables/use-server-sort.ts`
  - `src.ui.composables.use-server-sort.useServerSort.sortBy.set` (L62-L62) - Method
  - `src.ui.composables.use-server-sort.useServerSort.choice.get` (L66-L66) - Method
  - `src.ui.composables.use-server-sort.useServerSort.choice.set` (L67-L67) - Method
