---
type: concept
audience: [developer]
---

# Sitemap & Access Control

All routes are locale-prefixed (`/:locale/…`). A missing locale is injected automatically by the `localeChoice` guard using `VITE_APP_DEFAULT_LOCALE`.

## Route table

Every screen the enabled modules contribute, generated from their route records by
`tests/cross-cutting/sitemap-document.spec.ts`, which fails when this table drifts. Regenerate it with
`UPDATE_SITEMAP=1 npx vitest run tests/cross-cutting/sitemap-document.spec.ts`, then
`npx prettier --write docs/understand/sitemap.md`.

<!-- sitemap:start -->

| Module                                                                     | Path                                   | Route name                | Access   | Permission                   | View                                |
| -------------------------------------------------------------------------- | -------------------------------------- | ------------------------- | -------- | ---------------------------- | ----------------------------------- |
| [`account`](../modules/account.md)                                         | `login`                                | `Login`                   | `guest`  | —                            | `views/Login.vue`                   |
| [`account`](../modules/account.md)                                         | `signup`                               | `Signup`                  | `guest`  | —                            | `views/Signup.vue`                  |
| [`account`](../modules/account.md)                                         | `login/2fa`                            | `TwoFactorChallenge`      | `guest`  | —                            | `views/TwoFactorChallenge.vue`      |
| [`account`](../modules/account.md)                                         | `login/restore`                        | `AccountRestoreChallenge` | `guest`  | —                            | `views/AccountRestoreChallenge.vue` |
| [`account`](../modules/account.md)                                         | `password-reset`                       | `PasswordResetRequest`    | `guest`  | —                            | `views/PasswordResetRequest.vue`    |
| [`account`](../modules/account.md)                                         | `password-reset/confirm`               | `PasswordResetConfirm`    | `public` | —                            | `views/PasswordResetConfirm.vue`    |
| [`account`](../modules/account.md)                                         | `account-setup`                        | `AccountSetup`            | `public` | —                            | `views/PasswordResetConfirm.vue`    |
| [`account`](../modules/account.md)                                         | `account-restore`                      | `AccountRestore`          | `public` | —                            | `views/AccountRestore.vue`          |
| [`account`](../modules/account.md)                                         | `verify-email/confirm`                 | `VerifyEmailConfirm`      | `public` | —                            | `views/VerifyEmailConfirm.vue`      |
| [`account`](../modules/account.md)                                         | `email-change/confirm`                 | `EmailChangeConfirm`      | `public` | —                            | `views/EmailChangeConfirm.vue`      |
| [`account`](../modules/account.md)                                         | `email-change/undo`                    | `EmailChangeUndo`         | `public` | —                            | `views/EmailChangeUndo.vue`         |
| [`account`](../modules/account.md)                                         | `oauth/callback`                       | `OAuthCallback`           | `public` | —                            | `views/OAuthCallback.vue`           |
| [`account`](../modules/account.md)                                         | `account-export`                       | `AccountExportDownload`   | `auth`   | —                            | `views/AccountExportDownload.vue`   |
| [`account`](../modules/account.md)                                         | `profile`                              | `Profile`                 | `auth`   | —                            | `views/Profile.vue`                 |
| [`account`](../modules/account.md)                                         | `terms`                                | `StaticTerms`             | `public` | —                            | `views/TermsPage.vue`               |
| [`account`](../modules/account.md)                                         | `logout`                               | `Logout`                  | `public` | —                            | `—`                                 |
| [`api-keys`](../modules/api-keys.md)                                       | `api-keys`                             | `ApiKeysList`             | `auth`   | `read ApiKey`                | `views/ApiKeysList.vue`             |
| [`api-keys`](../modules/api-keys.md)                                       | `api-keys/create`                      | `ApiKeyCreate`            | `auth`   | `create ApiKey`              | `views/ApiKeyCreate.vue`            |
| [`cart`](../modules/cart.md)                                               | `cart`                                 | `Cart`                    | `open`   | —                            | `views/Cart.vue`                    |
| [`example`](./modules-adding-and-deleting.md#adding-and-deleting-a-domain) | `examples`                             | `ExamplesList`            | `auth`   | `read Example`               | `views/ExamplesList.vue`            |
| [`example`](./modules-adding-and-deleting.md#adding-and-deleting-a-domain) | `examples/create`                      | `ExampleCreate`           | `auth`   | `create Example`             | `views/ExampleCreate.vue`           |
| [`example`](./modules-adding-and-deleting.md#adding-and-deleting-a-domain) | `examples/published/:id`               | `ExamplePublished`        | `public` | —                            | `views/ExamplePublished.vue`        |
| [`example`](./modules-adding-and-deleting.md#adding-and-deleting-a-domain) | `examples/:id`                         | `ExampleTarget`           | `auth`   | `read Example`               | `views/ExampleTarget.vue`           |
| [`example`](./modules-adding-and-deleting.md#adding-and-deleting-a-domain) | `examples/:id/edit`                    | `ExampleEdit`             | `auth`   | `update Example`             | `views/ExampleEdit.vue`             |
| [`inventory`](../modules/inventory.md)                                     | `inventory`                            | `InventoryLedger`         | `auth`   | `read StockLevel`            | `views/InventoryLedger.vue`         |
| [`inventory`](../modules/inventory.md)                                     | `sales/preorders`                      | `PreordersBoard`          | `auth`   | `display Order`              | `views/PreordersBoard.vue`          |
| [`locales`](../modules/locales.md)                                         | `locales`                              | `LocalesList`             | `auth`   | `update Locale`              | `views/LocalesList.vue`             |
| [`locales`](../modules/locales.md)                                         | `locales/dictionary`                   | `LocalesDictionary`       | `auth`   | `update Locale`              | `views/LocalesDictionary.vue`       |
| [`locales`](../modules/locales.md)                                         | `locales/:tag`                         | `LocaleEntries`           | `auth`   | `update Locale`              | `views/LocaleEntries.vue`           |
| [`locales`](../modules/locales.md)                                         | `locales/translations/:entityType/:id` | `EntityTranslations`      | `auth`   | `read Translation`           | `views/EntityTranslations.vue`      |
| [`observability`](../modules/observability.md)                             | `admin`                                | `Admin`                   | `auth`   | `read ObservabilitySnapshot` | `views/Admin.vue`                   |
| [`observability`](../modules/observability.md)                             | `audit`                                | `AuditLog`                | `auth`   | `read AuditLog`              | `views/AuditLog.vue`                |
| [`observability`](../modules/observability.md)                             | `playground/realtime`                  | `RealtimePlayground`      | `auth`   | `read ObservabilitySnapshot` | `views/RealtimePlayground.vue`      |
| [`orders`](../modules/orders.md)                                           | `orders`                               | `OrdersList`              | `auth`   | —                            | `views/OrdersList.vue`              |
| [`orders`](../modules/orders.md)                                           | `sales/orders`                         | `SalesOrders`             | `auth`   | `display Order`              | `views/OrdersList.vue`              |
| [`orders`](../modules/orders.md)                                           | `sales/orders/new`                     | `OrderCreate`             | `auth`   | `create Order`               | `views/OrderCreate.vue`             |
| [`orders`](../modules/orders.md)                                           | `sales/held-accounts`                  | `HeldAccounts`            | `auth`   | `read PurchaseHold`          | `views/HeldAccounts.vue`            |
| [`orders`](../modules/orders.md)                                           | `orders/:id`                           | `OrderTarget`             | `auth`   | —                            | `views/OrderTarget.vue`             |
| [`orders`](../modules/orders.md)                                           | `orders/:id/edit`                      | `OrderEdit`               | `auth`   | `update Order`               | `views/OrderEdit.vue`               |
| [`payments`](../modules/payments.md)                                       | `sales/payments`                       | `PaymentsList`            | `auth`   | `display Payment`            | `views/PaymentsList.vue`            |
| [`products`](../modules/products.md)                                       | `products`                             | `ProductsList`            | `public` | —                            | `views/ProductsList.vue`            |
| [`products`](../modules/products.md)                                       | `products/create`                      | `ProductCreate`           | `auth`   | `create Product`             | `views/ProductCreate.vue`           |
| [`products`](../modules/products.md)                                       | `products/:id`                         | `ProductTarget`           | `public` | —                            | `views/ProductTarget.vue`           |
| [`products`](../modules/products.md)                                       | `products/:id/edit`                    | `ProductEdit`             | `auth`   | `update Product`             | `views/ProductEdit.vue`             |
| [`returns`](../modules/returns.md)                                         | `returns`                              | `ReturnsList`             | `auth`   | —                            | `views/ReturnsList.vue`             |
| [`returns`](../modules/returns.md)                                         | `sales/returns`                        | `SalesReturns`            | `auth`   | `read Return`                | `views/ReturnsList.vue`             |
| [`returns`](../modules/returns.md)                                         | `returns/:id`                          | `ReturnTarget`            | `auth`   | —                            | `views/ReturnTarget.vue`            |
| [`site`](../modules/site.md)                                               | `privacy`                              | `StaticPrivacy`           | `public` | —                            | `views/PrivacyPage.vue`             |
| [`site`](../modules/site.md)                                               | `legal`                                | `StaticLegal`             | `public` | —                            | `views/LegalPage.vue`               |
| [`stats`](../modules/stats.md)                                             | `sales/stats`                          | `StatsDashboard`          | `auth`   | `read Stats`                 | `views/StatsDashboard.vue`          |
| [`stats`](../modules/stats.md)                                             | `sales/stats/products/:productId`      | `StatsProductSales`       | `auth`   | `read Stats`                 | `views/StatsProductSales.vue`       |
| [`stock-alerts`](../modules/stock-alerts.md)                               | `stock-alerts`                         | `StockAlerts`             | `auth`   | —                            | `views/StockAlerts.vue`             |
| [`tasks`](../modules/tasks.md)                                             | `contact`                              | `Contact`                 | `public` | —                            | `views/Contact.vue`                 |
| [`tasks`](../modules/tasks.md)                                             | `tasks`                                | `TaskInbox`               | `auth`   | `read Task`                  | `views/TaskInbox.vue`               |
| [`tasks`](../modules/tasks.md)                                             | `tasks/:id`                            | `TaskDetail`              | `auth`   | `read Task`                  | `views/TaskDetail.vue`              |
| [`users`](../modules/users.md)                                             | `users`                                | `UsersList`               | `auth`   | `read User`                  | `views/UsersList.vue`               |
| [`users`](../modules/users.md)                                             | `users/create`                         | `UserCreate`              | `auth`   | `create User`                | `views/UserCreate.vue`              |
| [`users`](../modules/users.md)                                             | `users/:id`                            | `UserTarget`              | `auth`   | `read User`                  | `views/UserTarget.vue`              |
| [`users`](../modules/users.md)                                             | `users/:id/edit`                       | `UserEdit`                | `auth`   | `update User`                | `views/UserEdit.vue`                |
| [`webhooks`](../modules/webhooks.md)                                       | `webhooks/subscriptions`               | `WebhooksList`            | `auth`   | `read WebhookSubscription`   | `views/WebhooksList.vue`            |
| [`webhooks`](../modules/webhooks.md)                                       | `webhooks/subscriptions/create`        | `WebhookCreate`           | `auth`   | `create WebhookSubscription` | `views/WebhookCreate.vue`           |
| [`webhooks`](../modules/webhooks.md)                                       | `webhooks/subscriptions/:id`           | `WebhookTarget`           | `auth`   | `read WebhookSubscription`   | `views/WebhookTarget.vue`           |
| [`webhooks`](../modules/webhooks.md)                                       | `webhooks/subscriptions/:id/edit`      | `WebhookEdit`             | `auth`   | `update WebhookSubscription` | `views/WebhookEdit.vue`             |
| [`webhooks`](../modules/webhooks.md)                                       | `webhooks/deliveries`                  | `WebhookDeliveries`       | `auth`   | `read WebhookSubscription`   | `views/WebhookDeliveries.vue`       |
| [`wishlist`](../modules/wishlist.md)                                       | `wishlist`                             | `Wishlist`                | `auth`   | —                            | `views/Wishlist.vue`                |

65 screens across 18 modules.

<!-- sitemap:end -->

Paths are relative to the localised root. **Access** is the route’s own `meta.access` — the STANDING it requires — and **Permission** is its
`meta.can`, the `[action, subject]` rule evaluated against the caller's own rules from
the `abilities` of `GET /account` — a staff screen asks the staff action (`display Order`), which a customer holding only
`read:Order` does not hold. Together they are the only place a screen's requirement is declared; a
menu entry inherits both rather than restating them. There is no `admin` level: a screen names the
permission it needs, because "administrator" could never say _of what_.

### Navigation sections

A navigation entry also says **where** it sits, with `section` — placement, never permission:

| Section   | Desktop (`lg` and up)                                                   | Phone drawer           |
| --------- | ----------------------------------------------------------------------- | ---------------------- |
| `main`    | Inline in the app bar, each entry its glyph and its label in full       | Under "Browse"         |
| `account` | The account menu (the signed-in visitor's icon), with logout at the end | Under "Your account"   |
| `admin`   | The staff menu, rendered only when at least one entry is reachable      | Under "Administration" |

An entry can also carry a **`group`**, the i18n key of a sub-heading inside its menu or drawer section. The heading is drawn once above the first entry of a run that shares it, so entries of one group should be adjacent by `order`. The admin menu's "Sales" group (orders, payments, statistics) is the case. Like `section`, it is presentation: it grants and hides nothing.

Every entry carries a lucide `icon`. Whether a section's chrome renders at all follows from the same `meta.access` rule as the entries: an anonymous visitor sees neither menu, and a drawer heading appears only above something visible.

An entry in a menu section can also be **`pinned`**: it is lifted out of its menu and rendered as its own button beside the account menu, on every width, wearing its `badge` count and the short live text its `detail` accessor returns. The cart is the canonical case — a shop's cart is never behind a dropdown — and it shows "3 items, €59.97" right on the bar. The drawer still lists a pinned entry under its section.

An entry can also wear a **staff badge**: the count of open work behind its screen. Five of them (orders, payments, returns, preorders, inventory) come from one read, `GET /shop-tasks/summary`, written into `@/kernel/work-counts` by `shop-tasks` and read by each owning module's `badge` accessor; the Tasks, Users and Webhooks badges each read their own list. Every one re-reads on the same triggers (see [`shop-tasks`](../modules/shop-tasks.md#the-nav-badges)).

The phone drawer opens from the **right**, under the hamburger that sits last in the bar. On a phone the `main` section lives only in the drawer; the account and administration menus, the pinned buttons, sign-in and the footer's prose-page links stay on the bar and below the page at every width, so every entry is reachable without the drawer except the `main` ones.

### The platform's own routes

These come from `src/app/router/`, not from a module, which is why they are not in the table above.
They exist whether or not any domain is enabled.

| Route                              | Route name      | Access                 |
| ---------------------------------- | --------------- | ---------------------- |
| `/:locale/`                        | `Home`          | public                 |
| `/:locale/error/:status/:message?` | `Error`         | public                 |
| `/:locale/about` · `/faq`          | `StaticAbout` … | public                 |
| `/:locale/:catchAll(.*)`           | —               | redirect → `Error 404` |

## Navigation flow

Order is the router's, not this diagram's convenience: `beforeEach` (session, then access) runs
**before** `beforeResolve` (locale), so an unauthorised visitor is redirected before any dictionary
is fetched.

```mermaid
%%{init: {'flowchart': {'nodeSpacing': 70, 'rankSpacing': 90}}}%%
flowchart TD
    Nav([Navigation]) --> Restore[tryRestoreAuth: token, then viewer]
    Restore --> Guard{meta.access?}

    Guard -->|absent — public| Locale

    Guard -->|guest| GuestCheck{Logged in?}
    GuestCheck -- yes --> GuestHome[Redirect → Home]
    GuestCheck -- no --> Locale

    Guard -->|auth| AuthCheck{Logged in?}
    AuthCheck -- no --> AuthLogin[Redirect → /login?continue=…]
    AuthCheck -- yes --> Locale

    Guard -->|"can: [action, subject]"| RuleCheck{"Holds the rule?"}
    RuleCheck -- no --> RuleHome[Redirect → Home]
    RuleCheck -- yes --> Locale

    Locale{Locale loaded?} -- no --> Inject[localeChoice: load or inject default]
    Inject --> View[Render view]
    Locale -- yes --> View

    classDef entry fill:#f0fdf4,stroke:#16a34a,color:#111827;
    classDef decision fill:#fef3c7,stroke:#d97706,color:#111827;
    classDef guard fill:#ede9fe,stroke:#7c3aed,color:#111827;
    classDef success fill:#dcfce7,stroke:#16a34a,color:#111827;
    classDef redirect fill:#fee2e2,stroke:#dc2626,color:#111827;

    class Nav entry;
    class Guard,GuestCheck,AuthCheck,AdminCheck,Locale decision;
    class Restore,Inject guard;
    class View success;
    class GuestHome,AdminHome,AuthLogin redirect;
```

## Where guards live

| Guard                | File                                | Registered on         | Effect                                                                                                                                                                          |
| -------------------- | ----------------------------------- | --------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `tryRestoreAuth`     | `src/app/guards/authentications.ts` | `beforeEach` (first)  | Silently restores the access token from the refresh endpoint, then the viewer, then the rules that go with them, so `isAuth` and `can()` are settled before anything reads them |
| `enforceRouteAccess` | `src/app/guards/authentications.ts` | `beforeEach` (second) | Applies `canAccess` to `meta.access`; redirects and notifies the visitor when it refuses                                                                                        |
| `localeChoice`       | `src/app/guards/locale-choice.ts`   | `beforeResolve`       | Loads and activates the `:locale` dictionary; redirects with the default locale injected when the param is missing or unsupported                                               |

`canAccess` (`src/kernel/route-access.ts`) is not a guard — it is the shared predicate
`enforceRouteAccess`, `AppNavigation` and the History link (`kernel/history-link.ts`) call.

### What a guard can reach

A module does not register a data-loading guard: a detail or edit view loads its own record with the
store's `watch*` call and renders its placeholder until the record arrives (`example/views/ExampleEdit.vue`).
Why: a `beforeEnter` runs before the router's `beforeResolve`, so what a guard can use is narrow.

- A Pinia store: yes, anywhere.
- Translations: not yet. The locale dictionary loads in `beforeResolve`, after every `beforeEnter`, so `t()` in a guard returns the raw key.
- Injected variables: never. A guard has no component scope.
- A returned value: Vue Router reads ANY return as a navigation instruction, so a guard that only observes returns nothing.

## Auth persistence

`tryRestoreAuth` runs in `router.beforeEach` on **every** navigation, not just guarded ones.
This ensures that public pages (e.g. `ProductsList`) still render the correct staff controls after a hard page reload, without requiring a separate protected route guard.

## Related pages

- [Request Flow](./request-flow.md)
- [Security](./security.md)
- [State & Routing](./state-and-routing.md)
