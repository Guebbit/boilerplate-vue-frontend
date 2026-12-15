---
tags:
  - 2brain
  - 2brain/arch
  - project/target-repo
type: architecture
component: Router_Post_Mount_Navigation_Runtime
---

```mermaid
graph LR
    Router_Core_Navigation_Guard_Pipeline["Router Core & Navigation Guard Pipeline"]
    Post_Mount_Bootstrap_Session_Reactive_Wiring["Post-Mount Bootstrap & Session-Reactive Wiring"]
    Route_Access_Rules_Module_Schema_Contracts["Route Access Rules & Module Schema Contracts"]
    Router_Core_Navigation_Guard_Pipeline -- "Navigation error handler dispatches exceptions to the observability capture contract" --> Route_Access_Rules_Module_Schema_Contracts
    Post_Mount_Bootstrap_Session_Reactive_Wiring -- "Composition root installs router plugin and gates readiness" --> Router_Core_Navigation_Guard_Pipeline
```

## Details

The Vue Router instance and its surrounding navigation runtime. Owns the locale-prefixed route table (shell routes plus module-contributed routes merged via the kernel registry), the navigation guards (locale-choice, authentication, route-access enforcement), the afterEach pipeline that sets the document title, fires the accessibility announcer, and manages focus transfer. Contains the anchor-scrolling logic, the error-message mapping that translates raw API error strings into user-facing i18n keys, and the post-mount callbacks in main.ts that wire the session-watched locale refresh and analytics consent sync.

### Router Core & Navigation Guard Pipeline
The heart of the subsystem. Owns the createRouter instance with its locale-prefixed route table (shell routes + moduleRoutes merged from the kernel registry + catch-all 404), the scrollBehavior function (history restore, anchor offset, reduced-motion), the beforeEach guard (silent auth restore → enforceRouteAccess), the beforeResolve locale-choice guard, the afterEach pipeline (document title, announceRouteChange, requestMainFocus), and the onError handler (stale-deploy recovery, 401 → sign-in redirect, 403/5xx → Error page with isKnownErrorMessage filtering). Also owns the anchor-wait primitive (waitForAnchor via MutationObserver) and the accessibility announcer (announceRouteChange, requestMainFocus, consumeMainFocus).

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
- `src/ui/composables/use-server-sort.ts`
  - `src.ui.composables.use-server-sort.useServerSort.sortBy.set` (L62-L62) - Method
  - `src.ui.composables.use-server-sort.useServerSort.choice.get` (L66-L66) - Method
  - `src.ui.composables.use-server-sort.useServerSort.choice.set` (L67-L67) - Method

### Post-Mount Bootstrap & Session-Reactive Wiring
The composition-root side of the navigation runtime. Owns the bootstrapApp promise chain in main.ts that sequences Pinia activation → remote-locale merge → createApp → plugin installation → app.mount('#app') → router.isReady(). After mount, it registers the session-watched locale refresh (watch(useSessionStore().isAuth, () => mergeRemoteLocales())), the analytics consent sync (useAnalyticsConsentStore().syncTracker()), and the viewer-change query invalidation (forgetQueriesOnViewerChange(router)). The account stores (profile, oauth-providers) and the use-countdown composable are the domain-side state that the router's auth guard and post-mount watchers read: tryRestoreAuth in beforeEach depends on the session store that profile.ts writes to, and the OAuth callback route (/oauth/callback) redirects into the account module's login flow.

**Related Classes/Methods**: _None_

**Source Files:**

- `src/modules/account/composables/use-countdown.ts`
  - `src.modules.account.composables.use-countdown.useCountdownAnnouncement.watch() callback.threshold` (L140-L140) - Class
  - `src.modules.account.composables.use-countdown.useCountdownAnnouncement.watch() callback.threshold.ANNOUNCEMENT_THRESHOLDS.find() callback` (L140-L140) - Function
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

### Route Access Rules & Module Schema Contracts
The data layer that the router's access guard and the module route table consume. Owns the permission-rule vocabulary (PermissionLine, PermissionRule in permission-list.ts) that enforceRouteAccess evaluates against the session's abilities, the Zod validation schemas that module routes' views use to validate form input and API responses (noteTitleSchema, noteBodySchema, signupPasswordConfirmSchema), and the observability type contracts (AdminAuditFilters, AdminKpiCard, RealtimeMetricsEntry) that the onError handler's captureException call and the post-mount analytics sync depend on. This group is the contract surface of the navigation runtime: the router enforces rules defined here, and the post-mount callbacks read state shaped by these types.

**Related Classes/Methods**:

- `src.modules.account.domain.permission-list.PermissionRule`:11-20
- `src.modules.notes.schemas.noteTitleSchema`:15-18
- `src.modules.observability.types.RealtimeMetricsEntry`:74-91
- `src.modules.observability.store.useObservabilityRealtimeStore`:16-117

**Source Files:**

- `src/modules/account/composables/use-countdown.ts`
  - `src.modules.account.composables.use-countdown.secondsLeft` (L65-L73) - Class
  - `src.modules.account.composables.use-countdown.useCountdownAnnouncement` (L120-L150) - Class
  - `src.modules.account.composables.use-countdown.useCountdownAnnouncement.watch() callback` (L139-L145) - Function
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
