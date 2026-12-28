---
type: concept
audience: [developer]
---

# State & Routing

This page covers the three libraries that manage reactive state, navigation, and localisation.

## Pinia (state management)

### Why it is here

Pinia is the official state management library for Vue 3. Stores hold reactive data and expose actions that call the generated API client. Views never call `contracts/rest.generated/index.ts` directly — they always go through a store or a module composable.

### Stores in this repo

| Store                  | File                                        | Owns                                                                                                                                                |
| ---------------------- | ------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| Session                | `src/infrastructure/session.ts`             | `isAuth`, the `viewer` projection, the caller's two abilities and `can()`; asks the registered credential whether a session is held                 |
| Credential             | `src/modules/account/stores/credential.ts`  | access token or cookie session, refresh, idle and lifetime clocks, logout / logout-all                                                              |
| Account auth           | `src/modules/account/stores/auth.ts`        | login, signup, password reset, logout / logout-everywhere                                                                                           |
| Account profile        | `src/modules/account/stores/profile.ts`     | the visitor's own editable `User` record, email verification, account deletion                                                                      |
| Account sessions       | `src/modules/account/stores/sessions.ts`    | the device-session list, scoped to `ProfileSessions.vue`                                                                                            |
| Observability          | `src/infrastructure/observability/store.ts` | Faro init, Umami init, `captureException()`, `trackUmamiEvent()` (behind `trackBrowsing`) — no identify; pageviews are Umami's own automatic script |
| Realtime observability | `src/modules/observability/store.ts`        | SSE connection state, live metrics stream                                                                                                           |
| Example                | `src/modules/notes/store.ts`                | the worked example of a domain store: search, read, create, edit, delete, a cover upload and a public read                                          |

Domain stores live inside `src/modules/<name>/store.ts` and follow the same pattern. They are
reached through the module's barrel (`@/modules/<name>`), never by their file path.

### Usage pattern

```ts
// Always call useXYZStore() inside functions, not at top level
// Avoids circular dependency issues
const doSomething = () => {
    const authStore = useAccountAuthStore();
    authStore.login({ email, password });
};
```

A ref that holds what a signed-in read answered takes `useResetOnViewerChange`; a toolkit resource
needs nothing, because the app empties the whole query cache when the person changes. A session
that ends loads a new page, but the reset is still what covers a sign-in in another tab, and a
page that could not be loaded ([When the person changes](./security.md#when-the-person-changes)).

### External references

- [Pinia introduction](https://pinia.vuejs.org/introduction.html)
- [Pinia with Vue 3 Composition API](https://pinia.vuejs.org/core-concepts/)

---

## Vue Router

### Why it is here

Vue Router maps URL paths to view components in a SPA. Each module declares its own `routes.ts` and contributes it through the registry; `src/app/router/index.ts` splices them in without naming a single domain.

### Locale prefix

Every route is nested under `/:locale`:

```
/:locale/               → Home
/:locale/products       → ProductsList
/:locale/admin          → Admin (needs `['read', 'ObservabilitySnapshot']`)
```

If the locale segment is absent, the `localeChoice` guard injects the default locale (`VITE_APP_DEFAULT_LOCALE`) and redirects.

### Router lifecycle

```mermaid
%%{init: {'flowchart': {'nodeSpacing': 45, 'rankSpacing': 60}}}%%
flowchart LR
    Before["router.beforeEach\nkey cut, tryRestoreAuth"] --> Access["router.beforeEach\nenforceRouteAccess"]
    Access --> BeforeResolve["router.beforeResolve\nlocaleChoice"]
    BeforeResolve --> View["Render view"]
    View --> After["router.afterEach\ntitle, a11y announcement, focus"]

    classDef hook fill:#dbeafe,stroke:#2563eb,color:#111827;
    classDef view fill:#ddd6fe,stroke:#7c3aed,color:#111827;
    class Before,Access,BeforeResolve,After hook;
    class View view;
```

### Error routing

| Situation                              | Outcome                                                                                                                  |
| -------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| Unknown path                           | Redirect to `Error` with `status=404`                                                                                    |
| Anonymous visitor on a protected route | `Login` with `?continue=<path>`; `Home` without it in a build with no `Login` route (access guard, `signInLocation`)     |
| Signed in but not permitted            | `Home` with a "forbidden" message, no `continue` (access guard)                                                          |
| Navigation error carrying `status` 401 | `Login` with `?continue=<path>`; `Home` without it in a build with no `Login` route (`router.onError`, `signInLocation`) |
| Navigation error carrying `status` 403 | `Error` with `status=403`                                                                                                |
| Other 4xx navigation error             | `Error` with that status; the exception is captured for Grafana Faro                                                     |
| No status, or 5xx                      | `Error` with `status=500`; the exception is captured for Grafana Faro                                                    |

### External references

- [Vue Router guide](https://router.vuejs.org/guide/)
- [Navigation guards](https://router.vuejs.org/guide/advanced/navigation-guards.html)

---

## Vue I18n

### Why it is here

Vue I18n externalises all user-facing strings into locale message files. Switching language is a single reactive update; no strings are hard-coded in components.

### Locale flow

1. URL contains `/:locale` segment (e.g. `/en/notes`).
2. The `localeChoice` guard validates the locale against `supportedLanguages` — the bundled dictionaries, plus whatever `GET /locales` added at boot, minus a bundled language the shop has switched off.
3. If invalid or absent, the default locale from `VITE_APP_DEFAULT_LOCALE` is injected.
4. Vue I18n's active locale is set to match; translations are loaded lazily.

### Message files

Shared copy lives centrally; every domain ships its own and they are deep-merged into the active
locale at boot (merged at boot, not at build, so each dictionary stays a lazy chunk).

```
src/locales/                      ← shared: generic, navigation shell, error and home pages
├── en.json    ← default
└── it.json

src/modules/<name>/locales/       ← one domain's pages, forms and its own navigation.label-*
├── en.json
└── it.json
```

A module declares its dictionaries in `module.ts` (`locales: { en: () => import(…) }`);
`src/main.ts` hands them to `registerLocaleContributors` because `src/i18n/index.ts` may not import
`@/modules`. Deleting a domain removes its copy with it, rather than leaving orphan keys in a file
nobody dares prune.

### External references

- [Vue I18n guide](https://vue-i18n.intlify.dev/guide/)

## Related pages

- [Security](./security.md)
- [Sitemap & Access Control](./sitemap.md)
- [Request Flow](./request-flow.md)
