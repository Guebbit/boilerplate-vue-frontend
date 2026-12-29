---
type: concept
audience: [developer]
group: generic
---

# account

::: tip At a glance
**Owns** — the visitor's own account: login (password, social, second factor), signup, profile,
password reset, scheduled deletion and its restore.
**Depends on** — [`users`](./users.md), and only for its field rules.
**Breaks if you change** — nothing outside this folder. The step-up prompt is this module's:
`infrastructure/http/step-up.ts` parks a `REAUTH_REQUIRED` 401 and waits for
`src/modules/account/components/ReauthDialog.vue`, which calls the reauth store's `reauth()`. Every flow behind the
backend's freshness gate — email change, account delete, session revoke, 2FA
management — is answered through that one prompt. The `terms-sections` slot is this module's too: every module that sells fills
it with `<li>` items, and where a tier has a cart it links to two of their ids (`terms-withdrawal`, `terms-delivery`), so rename neither.
:::

| Fact          | This module                                                                                                                                                                    |
| ------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Subdomain** | `generic` — A solved problem. Modelling effort here would be waste.                                                                                                            |
| **Stores**    | `credential` · `account-auth` · `account-profile` · `account-sessions` · `account-oauth-providers` · `account-oauth-links` · `account-two-factor` · `account-deletion-restore` |

## Its neighbourhood

The context map is drawn once, in [the whole map](./start.md#the-whole-map).

- → `users` **published-language** — Validates every form against `usersSchema`/`usersPasswordSchema` — shared field rules, not a shared store.

## The story

Many screens, several stores, and the widest API surface of any module here — which makes it a
misleadingly ordinary-looking domain. Five things about it are worth knowing before you edit it.

**The credential is in here, and the shell asks for it through one declaration.** The credential
(an access token in `jwt` mode, a held-cookie flag in `cookie` mode: the backend's `NODE_SESSION_MODE`,
read from `GET /config`) lives in `stores/credential.ts`, with the refresh, the idle and lifetime
clocks, cross-tab sign-out and every way a session ends. Each end this module starts goes on to
[a fresh page](../understand/security.md#end-of-a-session); a sign-out in another tab does too, a private page by way of Login. A sign-out the server did not confirm loads none
(`unconfirmedEnd`, set before the session is cleared): [it says so](#unfinished-sign-out), and revoking the session the tab is using signs out before it says so. An answer asked for by one person is
dropped when another (or nobody) is signed in by the time it lands: a profile or abilities read
stores nothing, a re-proof or password change is refused (`REAUTH_VIEWER_CHANGED`) before its token
is adopted, and the viewer id decides it, since a cross-tab `login` swaps the person with no epoch
bump. `module.ts` hands the shell the `session` credential
(`AppModule.session`): the request interceptor, the step-up and the route guard ask it
through `sessionCredential()`, and a build without this module is a guest everywhere. Who the visitor
IS (`viewer`, the rules, `isAuth`) stays in `infrastructure/session`, because the router guards read
it before any domain code runs. The 401 answer is `session-refresh.ts`, and a request remembers
who asked it: once another person is there its 401 is final (no prompt, refresh, replay or
sign-out); the language write is
`locale-preference.ts`. A profile save answered after its person left does nothing: no toast, no change of language.

**It also owns what the shell used to show for it.** The terms page (`views/TermsPage.vue`, the
`StaticTerms` route) and its sign-up checkbox share the Terms version; the idle prompt
(`components/IdleSessionDialog.vue`) and its `idle-session` words; and the session and OAuth rows of the privacy
page's cookie table (`components/AccountStorageRows.vue`, filling [`site`](./site.md)'s `privacy-storage` slot), plus its item in the privacy page's red box (`components/AccountPrivacyItem.vue`, the `privacy-sections` slot): what the operator must write about an account's deletion. The
terms page shows who runs the site by rendering the `operator-identity` slot, which [`site`](./site.md) declares and fills. It owns the `terms-sections` slot: the list in the terms page's red box, where each module that sells adds the terms of sale it needs written (`<li>` items: a `LegalChecklistItem` each, or a larger item with nested content). With no contribution the page shows the box alone, as on a build without a shop.

**One domain, one store per lifecycle.** They split by lifecycle, not by screen: `account-auth` establishes and
ends a session (over `credential`, the token and its clocks), `account-profile` owns the editable record once one exists, and `account-sessions`,
`account-oauth-links`, `account-two-factor` and `account-deletion-restore` each own a panel's own
slice, and `account-oauth-providers` holds the deployment's provider list — a public fact, not the visitor's.
The three panels' stores (`account-sessions`, `account-oauth-links`, `account-two-factor`) empty when the person changes, and a read answered out of order or for someone who left never overwrites a newer one.
A store that outlives its panel would be a cache nobody invalidates.

**Connecting a provider is a signed-in step.** A sign-in with a provider whose email matches an
account links nothing (`/oauth/callback?error=account_exists`): the owner signs in the usual way and
presses _Connect_ in the profile's connected-accounts panel. That calls
`POST /account/oauth/links/{provider}` (a fresh session), navigates to the consent URL it answers,
and the callback lands on `OAuthCallback` with `?linked=<provider>`: a toast, then back to where the
visitor was. No session is minted for it.

**The data export is a link, not a download.** The profile card reads the export's status on
load (`fetchAccountExport`: building, ready until a date, failed, or none; polled while it builds).
Its button asks (`requestAccountExport`, `202`); the API builds the file in the background and mails
a link to `account-export`. That page reads the status first and offers the one button (`downloadAccountExport`, which saves
the file as JSON) only when it is ready. A button rather than a download on arrival, so a mail
scanner that prefetches the link triggers nothing. The request and the download need a fresh
session, which the step-up interceptor asks for in place; the status read does not. The
export's request and status shapes are in the contract (`openapi.yaml`, the `/account/export` paths).

**The one dependency is validation, not screens.** Every form here validates against
`usersSchema`/`usersPasswordSchema` from the [`users`](./users.md) barrel, so _what makes a valid
username_ is answered once — for the person editing their own record and for the admin editing
someone else's. A build with `account` but not `users` would validate nothing.

::: tip That edge is `published-language`, and the backend's equivalent is not
On the server, `account → users` is `shared-kernel`: both modules write the same User record. Here
the same pair shares only the validation vocabulary, and the server remains the single writer.

**The divergence is the finding.** Two context maps over one product, disagreeing about an edge
because the two sides genuinely have different relationships to the same data.
:::

The profile page owns a `profile-sections` slot, and panels other modules contribute fill it (on a tier that has them, `orders` puts the buyer's purchase-hold notice there):
`addresses` puts the address book there, so a build without that module simply
has no address section and this module never names it.

Two cards on that page are read-only, from what the server published, with no authority:
`ProfileAbout` (role, when the account was created and verified, the Terms accepted, the statistics
answer and its date) reads the loaded profile, and `ProfilePermissions` lists the session's rules
one line per subject, the actions after it, "your own only" where every rule of that action holds
for the person's own rows. A subject's name is the owning module's `permission-subject.<Subject>`;
one nobody worded shows as the contract spells it. The server re-checks every action.

A third card, "who opened my data", fills the same slot from [`observability`](./observability.md#the-story):
this module does not know it exists.

## Analytics consent when signed in

| Case                                      | What happens                                                                                                                 |
| ----------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| Signed in                                 | The account's own `analyticsConsent` rules, over the guest cookie                                                            |
| Sign-in, reload, outside sign-in          | The answer is read with the account; the banner does not ask until it is back                                                |
| Sign-in in another tab                    | The answer is read with the account; a question already open stays until then                                                |
| The account holds no answer               | A browser no applies and nothing is asked. Otherwise the banner asks, for the account. A guest's answer is never copied      |
| Signed in, banner or link                 | Its buttons write the account (`PATCH /account`), never the guest cookie. A save that fails is said, and the banner is back  |
| Account no, browser still yes             | Said by the profile's switch and by the banner. "Say no here too" is the one signed-in press that writes this browser        |
| Logout, deletion, a session that runs out | The guest cookie's answer applies again                                                                                      |
| Footer "Privacy choices" link             | Reopens the banner for any visitor, so withdrawing is as easy as agreeing (GDPR Art. 7(3)); signed in, it writes the account |

The page that owns the banner and the cookie is [Umami](../operate/umami.md).

Backend pairing: this module reads `users` for the account of record; the backend keeps that a separate domain.

## Two session modes

The backend keeps people signed in one of two ways, chosen per deployment by `NODE_SESSION_MODE`. The SPA has no switch of its own: the `account` module's credential store (`useCredentialStore().loadSessionMode()`) reads `GET /config` once per tab and every code path adapts. The shell knows none of this: it asks the one `session` credential the module declares (`AppModule.session`), and with no such module the app is a guest everywhere. `src/infrastructure/config.ts` makes that one request and shares it with the OAuth buttons and the human check, which read their own members of the same answer. `GET /shop` is the `shop` module's own call, so the core reads nothing the removable shop owns.

| Mode            | What the SPA holds                                     | On a `401`                                       | After a reload                                                              |
| --------------- | ------------------------------------------------------ | ------------------------------------------------ | --------------------------------------------------------------------------- |
| `jwt` (default) | an access token in memory, a rotating refresh cookie   | `POST /account/refresh`, then replay the request | `__Host-isAuth` hint cookie, then a refresh, then `GET /account`            |
| `cookie`        | nothing readable: one `__Host-session` HttpOnly cookie | the session is over; no refresh (it is a 404)    | `__Host-isAuth` hint cookie, then `GET /account` (a `401` ends the session) |

Both modes get the same `__Host-isAuth` hint cookie from the backend (it sets it beside the session cookie, with the same lifetime) and write the same `rememberMe` marker, and both use `__Host-session` as the credential cookie. The core store's `hasSession` answers "is a session held" in either mode, by asking the credential; `isAuth` adds "and the viewer is known". Login-shaped responses (login, 2FA, step-up, password change) all go through the credential store's `adoptSession()`, so no caller asks which mode is on. The sessions list shows when each sign-in began and, in `cookie` mode, a device label such as "Firefox on Linux".

```mermaid
flowchart TD
    Boot[App boot] --> Cfg["GET /config"]
    Cfg --> Mode{mode}
    Mode -- jwt --> J["token in memory\nrefresh cookie rotates"]
    Mode -- cookie --> C["HttpOnly cookie only\nno token, no refresh"]
    J --> J401{"401?"}
    J401 -- yes --> Refresh["POST /account/refresh\nthen replay once"]
    C --> C401{"401?"}
    C401 -- yes --> End["session ends\nfresh page, the route guard decides"]

    classDef step fill:#dbeafe,stroke:#2563eb,color:#111827;
    classDef decision fill:#fef3c7,stroke:#d97706,color:#111827;
    classDef error fill:#fee2e2,stroke:#dc2626,color:#111827;
    class Boot,Cfg,J,C,Refresh step;
    class Mode,J401,C401 decision;
    class End error;
```

The rest of this page describes the `jwt` flow in detail; `cookie` mode drops the token and the refresh step. `jwt` suits a client that cannot rely on cookies; `cookie` keeps the token away from JavaScript entirely.

## Auth token model in `jwt` mode (what the FE sees)

The backend uses a **split-token model** (a short-lived access token plus a long-lived refresh token). What
the FE sees: a short-lived access token in the login response body, sent on every protected call as
`Authorization: Bearer <token>`; and a refresh token in an `HttpOnly` cookie the browser sends
automatically on `POST /account/refresh`, which the FE never reads. That keeps the refresh token out
of JavaScript (no `localStorage`, no `document.cookie`).

## Login → auth → refresh flow (`jwt` mode)

```mermaid
%%{init: {'flowchart': {'nodeSpacing': 60, 'rankSpacing': 80}}}%%
flowchart TD
    A[POST /account/login] --> B[Access token\nin response body]
    A --> C[Refresh token\nHttpOnly cookie\nset by backend]
    B --> D[Held in memory only\nnever localStorage]
    D --> E[Protected API call\nAuthorization Bearer]
    E --> F{401?}
    F -- no --> G[Success]
    F -- yes --> H[POST /account/refresh\nbrowser sends cookie]
    H --> I{Valid?}
    I -- yes --> J[New access token]
    J --> E
    I -- no --> K[Session ends: fresh page,\nthe route guard decides]

    classDef entry fill:#f0fdf4,stroke:#16a34a,color:#111827;
    classDef token fill:#dcfce7,stroke:#16a34a,color:#111827;
    classDef store fill:#fef3c7,stroke:#d97706,color:#111827;
    classDef transport fill:#dbeafe,stroke:#2563eb,color:#111827;
    classDef decision fill:#fef3c7,stroke:#d97706,color:#111827;
    classDef success fill:#dcfce7,stroke:#16a34a,color:#111827;
    classDef error fill:#fee2e2,stroke:#dc2626,color:#111827;

    class A entry;
    class B,C token;
    class D store;
    class E,H transport;
    class F,I decision;
    class G,J success;
    class K error;
```

### A session that ended under a public page

The backend refuses a stale bearer with `401` on a public page too (a search, a public listing), so that
a signed-in editor who only browses is seen as active and refreshed, not silently served as a
guest. The SPA has two ways a session really ends on such a request, and both fall back to a guest
by themselves:

```mermaid
flowchart TD
    R["request with a bearer"] --> F{"401?"}
    F -- "SESSION_IDLE" --> I["signalIdle: idle notice"]
    F -- "other" --> S{"sent token still the session's?"}
    S -- "a newer token exists (late 401)" --> N{"the same person's?"}
    N -- "yes" --> Again
    N -- "another person's" --> Fin["its own 401, final"]
    S -- "no session left (late 401)" --> G
    S -- "yes, or none was sent and none is held yet" --> RF["POST /account/refresh"]
    RF -- "token" --> Again["replay with the new token"]
    RF -- "refused for good" --> X["signalExpired: expired notice"]
    RF -- "network or 5xx" --> Keep["session kept, error shown"]
    I --> G["replay once without Authorization"]
    X --> G
```

- The replay deletes `Authorization` from the copied request (clearing the session does not), and
  runs once (`_refreshed`): a private route's second `401` is its answer, and nothing loops.
- A request that carried no token is never replayed as a guest: being a guest was not what it was refused for.
- A late `401` (the request left under a token the shared refresh has since replaced or ended) does
  not refresh again: it is replayed with the newer token (unless that token is another person's: then it is final), or as a guest when no session is left. A
  request that sent no token is resent with the token held now, if there is one; with none yet it
  joins the shared refresh, so a call made before the session restore finished is rescued.
- The notice is the credential store's own, one per ending (the refresh is single-flight), and is
  not repeated per request. A refresh that failed in passing keeps the session and replays nothing.
- A session that ended this way takes its page with it: [a fresh page](../understand/security.md#end-of-a-session)
  loads once the replay and the other running calls have settled, or after 2 s.

### A staff session has a lifetime cap, and the idle prompt warns about it

The server ends a staff session after its idle timeout, and also after a maximum length that
activity cannot extend. `src/modules/account/components/IdleSessionDialog.vue` counts both down from the server's own seconds (not
the browser clock) and opens two minutes before whichever ends first:

- **Idle:** "Stay signed in" is a touch and keeps the session. The request itself moves this
  client's clock on, so when the server never confirms it the old end is put back, in every open
  tab, and the prompt opens again and says so. An end that a server answer or another tab set
  meanwhile stands, and an old end already past is not put back: that would sign the person out
  with no question. A lost touch is not followed by the re-read of other lost writes: those reads
  would move the clock.
- **Lifetime cap:** there is no "stay signed in". The dialog says to save the work and sign in
  again, and can be closed (`I'll save my work`) so the work can be saved. When the cap runs out
  the session ends as an expiry.

The server enforces both limits either way; the dialog is the courtesy.

### A sign-out the server did not confirm {#unfinished-sign-out}

A person who pressed "Sign out" may walk away at once, so the page leaves the screen whether or not
the server answers. When it does not (no network, a 5xx, no answer in time), the session may still
be alive and only the server can delete its cookie: a window says so and offers to try again.
`src/modules/account/unfinished-sign-out.ts` is that flow.

```mermaid
flowchart TD
    A["Sign out: menu, /logout, idle prompt"] --> B["page off the screen, loader on"]
    B --> C{"did the server confirm?"}
    C -- yes --> D["a fresh page, as at every session end"]
    C -- no --> E["window: try again, or home page"]
    E -- "try again, loader on" --> F{"did the server confirm?"}
    F -- yes --> G["load the home page"]
    F -- no --> E
    E -- "home page, Escape, Back" --> H["home page, in this page"]
    E -- "somebody signs in" --> I["their own fresh page, on the home page"]
```

- The window comes before the way to Home: without network, Home may never have loaded. A direct
  visit to `/logout` has no page yet, so it goes Home first.
- One window at a time, however many presses failed.
- A new try calls the API alone: local state is already clear.
- Once somebody else is signed in (another tab), no new try is sent, since it would sign them out:
  the way Home loads [their own fresh page](../understand/security.md#end-of-a-session).
- **"Log out everywhere"** keeps its page while the server is asked: it may ask for the password
  first. A closed password question changes nothing. Any other failure opens the window, and a new
  try ends this device's session only; the window says how to end the others.

## Where token logic lives

| Concern                                                | File                                                                                                                                                                                                                                                                                                                            |
| ------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Token or cookie session, refresh, idle clock, sign-out | `src/modules/account/stores/credential.ts` — the mode, the token or cookie session, the idle and lifetime clocks, cross-tab sync                                                                                                                                                                                                |
| A sign-out on screen                                   | `src/modules/account/unfinished-sign-out.ts` — the loader while the server is asked, and the window when it did not confirm ([above](#unfinished-sign-out))                                                                                                                                                                     |
| Who is signed in                                       | `src/infrastructure/session.ts` — a `{ id, email, role, … }` projection, the caller's own rules, `isAuth`, and the `SessionCredential` a module registers                                                                                                                                                                       |
| What account hands the shell                           | `src/modules/account/module.ts` — the `session` credential: `authorize`, `restore`, `onUnauthorized`, `noteActivity`, `persistLocale`                                                                                                                                                                                           |
| The visitor's own account record                       | `src/modules/account/stores/profile.ts`                                                                                                                                                                                                                                                                                         |
| Attaching Bearer token to requests                     | `src/infrastructure/http/interceptors.ts` (request interceptor) → the credential's `authorize`                                                                                                                                                                                                                                  |
| Handling `401` responses                               | `src/modules/account/session-refresh.ts` → the credential's `onUnauthorized` (refresh and replay in `jwt` mode, end the session in `cookie` mode; a replay as a guest once the session ended); a request remembers who asked it, and once another person is there its 401 is final (no prompt, refresh, replay or sign-out)     |
| Restoring auth on page reload                          | `src/app/guards/authentications.ts` → `tryRestoreAuth` → the credential's `restore`, on every navigation                                                                                                                                                                                                                        |
| Route guards                                           | `src/app/guards/authentications.ts` → `enforceRouteAccess`, which asks `canAccess` (`src/kernel/route-access.ts`)                                                                                                                                                                                                               |
| The next person starts empty                           | `src/app/forget-viewer-queries.ts` (the query cache and held `ETag`s), `src/app/layouts/LayoutDefault.vue` (the page remount, open questions), `useResetOnViewerChange` (a store's own refs) — see [When the person changes](../understand/security.md#when-the-person-changes), `src/app/router/fresh-page.ts` (a session end) |

## The two ability scopes

the `abilities` of `GET /account` answers **two** rule lists, and the store keeps them as two abilities:

| Ability           | What it covers                                            | Who has any                                         |
| ----------------- | --------------------------------------------------------- | --------------------------------------------------- |
| `tenantAbility`   | this tenant — users, locales, webhooks, credentials       | everyone, down to the `guest` role a stranger holds |
| `platformAbility` | the installation — health, metrics, the operational audit | a platform operator, and nobody else                |

They are never merged. A tenant rule can never satisfy a platform key and the reverse is equally
impossible, so `session.can(action, subject)` asks each in turn: a subject is declared in exactly
one scope, so at most one of them can answer yes. That is what lets the observability dashboard be
gated on `['read', 'ObservabilitySnapshot']` like any other screen, instead of on a tenant key that
merely correlated with it.

::: warning The client's copy has no authority
It decides what to RENDER, never what is allowed. Every request is re-evaluated server-side. An
empty ability — before the fetch lands, or after it fails — is the least-privileged answer, so a
slow network greys things out rather than opening them.
:::

## Cookies and consent

- **`__Host-isAuth` is the backend's.** It sets the cookie beside the session cookie with the same lifetime; the frontend only reads it (to decide whether a restore is worth trying) and clears it on sign-out, as an expired `Secure` write: a browser refuses any other delete of a `__Host-` cookie. A dead session is different: in `cookie` mode the backend clears its session cookie alone, and the hint stays until the frontend next gets a `401` (a request in an open tab, or the restore after a reload), which reports the session expired and removes it.
- **`sameSite=lax`** (set by the backend) reduces cross-site cookie sending in common CSRF scenarios.
- **"Remember me (uses a cookie)"**: the checkbox is the visitor's own request for the persistent session, which is why the cookie it sets is exempt from consent (WP29 Opinion 04/2012).

The legal points on this page are [engineering notes](../understand/browser-storage.md#the-legal-points): a legal expert must
confirm them.

## Attack defences this module owns

The family-by-family view is [Web attack defences](../understand/web-attack-defences.md). The access token lives in
a Pinia ref, in memory only, and is attached explicitly per request; it is never in a cookie, never
in `localStorage`. The only credential the browser sends automatically is the refresh cookie, and that
one is `HttpOnly` — set by the backend, unreadable from here by construction. That is `jwt` mode, which
the rows below describe; in `cookie` mode there is no token, and the browser sends the `HttpOnly`
session cookie itself.

| Attack                                               | Control                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             | Where                                                                                                                                                                                                                                                                            |
| ---------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Sensitive data in client storage                     | the access token is a Pinia `ref`, never written to `localStorage`/`sessionStorage`/a JS-readable cookie — a stolen bundle or a `localStorage`-reading extension gets nothing live                                                                                                                                                                                                                                                                                                                                                                                  | `modules/account/stores/credential.ts#accessToken`                                                                                                                                                                                                                               |
| Session hijacking / sidejacking (partial)            | the one long-lived credential (`HttpOnly` refresh cookie) never reaches JS at all, on this side or an attacker's                                                                                                                                                                                                                                                                                                                                                                                                                                                    | `modules/account/stores/credential.ts`, `boilerplate-node-backend/src/modules/account/session/jwt.ts`                                                                                                                                                                            |
| Insecure "keep me logged in"                         | `__Host-isAuth`/`rememberMe` are hints, not credentials — a forged `__Host-isAuth=true` cookie makes `tryRestoreAuth` attempt a refresh that the real `HttpOnly` cookie (or its absence) still decides                                                                                                                                                                                                                                                                                                                                                              | `modules/account/stores/credential.ts#setAccessToken`, `modules/account/stores/credential.ts#restore` (called by `app/guards/authentications.ts#tryRestoreAuth`)                                                                                                                 |
| Predictable session tokens / remember-me token flaws | this app mints nothing — both tokens are the backend's; the frontend's own `rememberMe` marker is only a marker, never a token's shape                                                                                                                                                                                                                                                                                                                                                                                                                              | `modules/account/stores/credential.ts`                                                                                                                                                                                                                                           |
| Cross-site request forgery — **shared**              | `jwt` mode: every state-changing call but refresh and logout carries its credential as an explicit `Authorization: Bearer` header this app attaches in code, and the refresh cookie authenticates only refresh, logout, the SSE stream and the provider-connect callback. `cookie` mode: the browser attaches the session cookie on its own. Either way the backend refuses a cookie-authenticated write that names a foreign `Origin`, with `SameSite=Lax` besides; the provider-connect callback is guarded by its `state` cookie and one-time link token instead | `infrastructure/http/interceptors.ts#onRequest`, `boilerplate-node-backend/src/modules/account/session/jwt.ts`                                                                                                                                                                   |
| Login CSRF on the OAuth callback — **shared**        | this app's only role is a top-level navigation to a URL this app hard-codes (`${apiBaseURL}/account/oauth/:provider}`); the `state` cookie that defeats login CSRF is minted and checked entirely server-side                                                                                                                                                                                                                                                                                                                                                       | `modules/account/stores/oauth-providers.ts#oauthStartUrl`, `boilerplate-node-backend/src/modules/account/oauth/state.ts`                                                                                                                                                         |
| Cookie flag omissions — **shared**                   | the `rememberMe` cookie the account credential store writes itself (the backend sets `__Host-isAuth`) carries `SameSite=Lax`, plus `Secure` whenever `location.protocol` is `https:` — checked at write time rather than hard-coded, since a `Secure` cookie is silently dropped by the browser on plain HTTP and that would break the local dev server                                                                                                                                                                                                             | `modules/account/stores/credential.ts#applyRememberChoice`                                                                                                                                                                                                                       |
| Open redirect                                        | the login/sign-up/OAuth `?continue=` target is checked, then pushed as a string, never `location.href` — vue-router resolves it against ITS OWN route table, so a value like `https://evil.example` cannot become a cross-origin navigation, only a route miss                                                                                                                                                                                                                                                                                                      | `app/router/navigation.ts#loginContinueTo`/`signUpContinueTo`, `modules/account/composables/use-post-login-redirect.ts`, `modules/account/views/OAuthCallback.vue`, `infrastructure/utils/same-origin-path.ts#isSameOriginPath` (the same-origin check both sign-in flows share) |
| OAuth — `redirect_uri` manipulation (partial)        | the button never accepts or forwards a redirect target — it always points at this app's own hard-coded `${apiBaseURL}/account/oauth/:provider`, so there is no client-supplied URL for a callback to honour in the first place                                                                                                                                                                                                                                                                                                                                      | `modules/account/stores/oauth-providers.ts#oauthStartUrl`                                                                                                                                                                                                                        |
| HTML injection via an error/status parameter         | the OAuth callback's `?error=` is matched against a closed set of known codes before it is used to look up a translation key; an unrecognised value falls back to a generic message rather than being rendered                                                                                                                                                                                                                                                                                                                                                      | `modules/account/views/OAuthCallback.vue#KNOWN_ERROR_CODES`                                                                                                                                                                                                                      |
| Autocomplete on sensitive fields                     | password fields use `autocomplete="new-password"`/`"current-password"` (never left unset, never `off`) and every OTP input uses `autocomplete="one-time-code"`, so a browser or password manager fills the right box instead of guessing                                                                                                                                                                                                                                                                                                                            | `modules/account/components/ProfilePasswordChange.vue`, `Signup.vue`, `PasswordResetConfirm.vue`, `TwoFactorChallenge.vue`, `TwoFactorEnroll.vue`, `ProfileTwoFactor.vue`                                                                                                        |

## The `/account` re-read rule

A write that changes the user record is followed by a plain `GET /account`, so the held `ETag` is fresh
([Request flow](../understand/request-flow-strategies.md) says why a write forgets its tag). **Re-read
`GET /account` after every write that changes the user record**: an email change (request, cancel,
resend, confirm), the password, the export request, the avatar, every two-factor write (setup,
confirm, remove, disable, backup codes) and an OAuth unlink.

Writes that do not change it (the idle touch, `POST /account/password/check`, the verification resend,
sessions revoke, logout-all) still drop the tag and are not re-read: the next profile save goes out
unconditional, which is accepted because the profile page reads on mount. The profile picture panel
reloads `/account` and leaves the details form's typing alone. The details form keeps words typed
while its save travels, and locks Save until "reload latest" when a field of it changed on the server
under unsaved words ([Forms and late answers](../understand/request-flow-strategies.md#forms-and-late-answers)).
The person's own answer on the statistics banner is no such change: the form takes it.
The header's language switch saves the pick by itself: a held profile is read again after it, and the form takes the
picked language as it takes the banner's answer. Words typed before that read lands still show the warning, until
"Reload latest" is pressed or the typed words are undone. A profile save that got no answer, or a 412, 502 or 504, may
have been done: the profile is read again, and a stored save is told as saved.
A request for a new address that got no answer, or was refused as already waiting or too soon,
reads the account again too.

Which `/account` calls belong to the credential store (the session, the refresh, the idle touch) and
which to the profile store (the record itself) is the table under "Where token logic lives".

## Terms

The words this module uses, as it means them.

| Term                 | What it means here                                                                                                                                                                                                        |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Profile**          | The visitor’s own editable record. The same row `users` administers, seen from the inside.                                                                                                                                |
| **Session**          | Whether someone is signed in. Who it is (`viewer`, `isAuth`) is `infrastructure/session`'s — the router guards read it before any domain code runs; what proves it (the token or cookie) is `account`'s credential store. |
| **Account deletion** | A two-step exit: a request, then a confirm. Never one click.                                                                                                                                                              |

## State

State, getters and actions are exactly what the setup function of each store returns: `src/modules/account/stores/`.

## Screens

Paths, route names, access and permission per screen: `src/modules/account/routes.ts`; every module's together are in the generated [sitemap](../understand/sitemap.md).

`VerifyEmailConfirm`, `EmailChangeConfirm`, `EmailChangeUndo` and `AccountRestore` render `components/LinkTokenConfirmCard.vue`; `PasswordResetConfirm` is its own form (three fields, a cross-field rule, field-level server errors). `EmailChangeConfirm` then goes to Login, since the server ended every session, or to Home for somebody else who is signed in that browser: they are touched before the spend, so their token is still good for the quiet `GET /account` after it. The undo page announces what following the link takes away (the password and the Google or GitHub sign-ins) and, once done, that a link to choose a new password was mailed. `PasswordResetConfirm` also serves `account-setup`, the link in the mail staff trigger when they create an account, in `setup` mode: there it always shows the unticked Terms box (`components/TermsAcceptanceCheckbox.vue`, shared with `Signup`); its links open in a new tab, so the form is not lost. On `password-reset/confirm` the box appears only once the API answers 422 naming `termsAccepted`, an account that never accepted. The tick is the holder's own and is sent only while the box is shown. A dead password link (a 422 naming no field) puts "Forgot password?" under the error: trying again never works. A newer link pasted over an open page replaces the code and clears its error; a refusal of the older code that lands later is dropped.

Who leaves while a sign-in, a sign-up, a mailed-link step or "Log out everywhere" travels stays where they are, and a second step or a restore offer is then not opened. One exception: somebody who was just signed in is still moved off a page for guests only. Rule 4 of [Forms and late answers](../understand/request-flow-strategies.md#forms-and-late-answers). The mailed-link pages ask the route whether the person left, because an answer that ends the session takes the page off by itself.

## Wiring

#### Endpoints called

Method, path pattern, response schema and owning module of every operation: `contracts/rest.generated/routes.ts` (rows with `module: "account"`). Auth is in the backend contract.

#### Navigation entries

Entries are declared in `src/modules/account/module.ts`.

#### Analytics events

None. Both logout routes are real requests the API answers, so `user_logged_out` is emitted there —
counting the logout that succeeded rather than the one that was attempted. See
[Observability](../operate/observability.md#event-taxonomy).

## Files

The folder is `src/modules/account/`; each file's own `@module` header says what it is.

## Working on it

```bash
# this module's vitest suites
npm run test:unit -- account

# this module's cypress suites
npm run test:e2e -- --spec 'src/modules/account/tests/e2e/*.cy.ts'

# after the backend changes an endpoint this module calls
npm run regenerate
```

## Deeper in

Two flows here are not readable from any one file, because both are split across the http tier and
this module on purpose.

### The login challenge

An account with a second factor armed does not get a session from `POST /account/login`. It gets a
**challenge**: a short-lived signed claim check meaning _"someone passed the password step for
account X, moments ago"_. It is not a code and nothing is mailed to obtain it — the _code_ is the
separate secret, and where it comes from is what a **method** decides. `totp` derives it from a
shared secret and the clock, so there is nothing to deliver; `email` mints six digits and mails
them.

`login()` therefore resolves with a discriminated `LoginOutcome` (`session` | `mfa`) rather than
leaving the caller to infer which happened from whichever fields are present.

```mermaid
sequenceDiagram
    actor U as Visitor
    participant L as Login.vue
    participant A as stores/auth
    participant T as stores/two-factor
    participant C as TwoFactorChallenge.vue
    participant API as API

    U->>L: email + password
    L->>A: login()
    A->>API: POST /account/login
    API-->>A: MfaChallenge { challenge, expiresAt, methods }
    A-->>L: { kind: 'mfa', ... }
    L->>T: beginLoginChallenge(outcome, remember)
    L->>C: push TwoFactorChallenge
    opt method delivers a code
        C->>T: sendLoginCode(method)
        T->>API: POST /account/login/2fa/send
        API-->>T: { sentTo, resendAfter, expiresAt }
    end
    U->>C: code, or a backup code
    C->>T: submitLoginCode(code)
    T->>API: POST /account/login/2fa
    API-->>T: { token }
    T->>T: adopt session + fetch profile
    C->>C: redirectAfterLogin()
```

An account in the grace of its own deletion takes a third branch at the same two places (the password
step, and the second step once the code passed): no session, a `DeletionPending` claim check instead.
`stores/deletion-restore.ts` holds it, `views/AccountRestoreChallenge.vue` offers "Restore my account"
or "Leave it deleted", and `POST /account/login/restore` redeems it. The `purgeAt` it prints is the moment, in the reader's own zone with its name (`formatDeadline`): a day alone can read later than the real end. An OAuth sign-in lands on
`?deletionPending=1&purgeAt&expiresAt` and the claim check stays in a cookie the backend reads.

Three rules fall out of that shape and are easy to break:

- **`remember` has to be carried by hand.** An `MfaChallenge` response has nowhere to hold the
  login form's "remember me" choice, so `beginLoginChallenge` takes it as a second argument and
  `submitLoginCode` applies it. Nothing else remembers it across the two steps.
- **The credential-taking doors are excluded from refresh-and-retry** — the operations the contract marks
  `x-no-refresh`, listed as `NO_REFRESH_ROUTES` in `contracts/rest.generated/route-hints.ts` (login and its 2FA steps,
  restore, signup, password reset). A
  wrong or expired code answers 401 like any other business outcome. Without the exclusion, a
  visitor still holding a valid refresh cookie from an earlier session gets a silent
  refresh-and-replay instead of "wrong code".
- **Every countdown comes from the server.** The challenge's `expiresAt`, a delivered code's own,
  and the resend cooldown's `resendAfter` all tick through `composables/use-countdown.ts` — so does the
  profile page's pending-email Resend button, which also counts down a 429's `retryAfter`. A
  client-invented duration can disagree with the rate limiter; a server-sent one cannot.

Nothing in the UI branches on a method by name. `delivers` says which half of the enrollment
dialog to render, `enrollable` says whether to offer an "Add" button, and an unrecognised method
string falls back to itself as its own label — so a method a deployment adds later needs no code
change here.

### Setting up a method, and keeping the backup codes

The profile panel (`ProfileTwoFactor.vue`) starts an enrolment, `TwoFactorEnroll.vue` confirms it.

- **Replace.** An armed authenticator app offers "Replace": the new secret waits beside the working
  one, which keeps signing in until the confirm swaps them, so cancelling loses nothing. An armed
  email has no Replace (its code goes to the same address either way), only remove. A pending email
  code is resent through `POST /account/2fa/methods/email/send`, with the server's own cooldown.
- **The codes screen.** Backup codes are shown once, from a component-local ref and never the
  store. The screen offers Copy and a Download (a text file built in the browser), and leaving the
  page before the "I saved them" box is ticked asks first, in its own words: the codes are never
  shown again (`useLeaveGuard` takes optional wording for exactly this).
- **A refresh that fails never undoes a write.** After a confirm, regenerate, remove or disable the
  store re-reads the status; if that read fails, the write's own answer still resolves, so the
  codes still show and a retry mints no second set. The failure is a toast. A confirm and a
  regenerate do not wait for that read at all: their codes show as soon as the server says yes.
- **Both windows wait for the answer.** The enrolment window (its first request, "Send again" and the
  code check) and the code question keep Cancel disabled, and Enter does nothing, until the server
  answers: see [windows that send](../understand/request-flow-strategies.md#windows-that-send).

### Step-up re-authentication

The backend gates its most dangerous routes behind **freshness**, not just authentication: a valid
token that was issued too long ago answers `401 REAUTH_REQUIRED`. That is a 401 the refresh flow
must not touch — the refresh cookie is perfectly valid, so refreshing succeeds, the request
replays, and answers `REAUTH_REQUIRED` again with nothing left to try. (In `cookie` mode there is no
refresh at all: a plain 401 ends the session. See [Security](#two-session-modes).)

So the step-up interceptor is layered _outside_ the refresh one and reads the error **code** before
the refresh branch can ever run.

A prompt belongs to the person who was signed in when it opened, and to the page that asked: when
the viewer changes or leaves, or the person moves to another page (even to come back), the prompt
closes and every parked request gets its own 401 back. A challenge that arrives after either has gone
(the request was stamped `_askedBy` and `_askedFrom` when it was sent) parks nothing, so the next
person's password can never replay it, and nothing is sent again. A person who only changed page is
told once that the step was not done. Another language, filter or anchor is the same page. A
sign-out waits for a refresh in flight before it is sent, so it is stamped with the page of the press.

```mermaid
flowchart TD
    R["response error"] --> S{"401 with<br/>REAUTH_REQUIRED?"}
    S -->|no| REF["the credential's onUnauthorized<br/>(refresh-and-retry, unchanged)"]
    S -->|yes| G{"asker or page<br/>gone?"}
    G -->|yes| REJ
    G -->|no| P["park the request"]
    P --> SF["requestFreshSession()<br/>single-flight"]
    SF --> D["ReauthDialog.vue<br/>one prompt, N parked requests"]
    D -->|password or mailed code proven| RA["reauth store reauth()<br/>adopts the re-minted session"]
    RA --> RP["replay the request once<br/>(_steppedUp)"]
    D -->|canceled, or the person or the page left| REJ["normalized rejection"]

    classDef gate fill:#fef3c7,stroke:#d97706,color:#111827;
    classDef ok fill:#ccfbf1,stroke:#0f766e,color:#111827;
    class S,G gate;
    class RP,RA ok;
```

**Which proof the dialog asks for is the server's answer, not the client's guess.** On open it calls
`GET /account/reauth` (`reauthMethods()` in `src/modules/account/stores/reauth.ts`) and shows the first method listed:

- `password` — the password field.
- `email` — an account with no password (it signed up through a provider): a "send code" button
  (`sendReauthCode()`, locked for the server's own `resendAfter`, or a 429's `retryAfter`) and a
  field for the mailed code. The body sent is tagged, `{ method: 'email', code }`.
- empty — no password and no way to mail: a dead end told as one, not a form nobody can pass.

For an account with a second factor armed, the identity routes (email, password, delete) answer the
same `401 REAUTH_REQUIRED` with `details.methods: ['otp']`. The interceptor hands that list to the
prompt (`requiredMethods`), and the dialog adds a second-factor code field beside the first proof;
both go in one `reauth()` call, `{ method: 'password', password, otp }`. The field appears only when
the server asked for it, never from a guess about the profile.

That field has two helpers. A switch types a **backup code** instead of an app code (a text input
rather than the number pad), and an account whose armed factor mails its code gets an **"Email me a
code"** button: it proves the password alone first (every time, resend included), then mails the
code and focuses the field. The password stays typed for the final Confirm. A prompt canceled, or a
person who left, before the password proof answered sends no mail; a `429` greys the button for the
server's `retryAfter`. The button needs the status read (`GET /account/2fa`) and is hidden while
`factorsOff` is `true`, since an emailed code would not work then. An account with no password has
no such button: the dialog says so and points to a backup code, or a fresh sign-in.

Too many wrong codes end in two different `429`s, told apart by `details.policy`: `mfa-challenge`
(this login's own guess budget: sign in again) and the account's wrong-code lock (wait the
`retryAfter` in whole minutes, rounded up, then sign in again). A `422 TWO_FACTOR_FACTORS_OFF` is
the stop after 100 wrong codes in a row: the page keeps its form and switches it to a backup code.

A wrong answer is a 422 and the dialog says "code" or "password" by the method on show (with a code
field on show it shows the server's own sentence, which says which proof was wrong); it stays
open either way. The
proofs an account with no password can give are named by `GET /account/reauth` in the contract
(`openapi.yaml`).

Both this and the token refresh de-duplicate through the same `infrastructure/http/single-flight.ts`
helper: several requests failing in the same tick must join one attempt, never start one each. For
the dialog that is the difference between one prompt and five stacked on top of each other.

The shell's banners and dialogs are this module's too, and the shell never imports it: `account`
contributes `AppVerificationBanner.vue` and `AppStaffEnrollmentBanner.vue` to the `app-banners`
slot and `ReauthDialog.vue` and `IdleSessionDialog.vue` to `app-dialogs` (`module.ts`, all lazy),
and `LayoutDefault.vue` renders whatever arrived. The "resend verification" banner reads the
session viewer's `verified` flag and calls `resendEmailVerification()` from
`src/modules/account/email-verification.ts`. With `unverifiedLockAt` on the account it names the
address and the moment the account is locked, in the reader's own zone (`formatDeadline`); without
it, it only says that an account left unverified can be locked. It names the account's own address,
also while a new one waits, because its Resend mails that one. The banner looks again when the
person comes back to the tab, with a read that does not count as them acting, and after a Resend
answered "already verified". A "Verify" that got no answer, or a refusal, reads the account before
it is believed. The store holding the dialog's open/closed state lives in `infrastructure/http/`
rather than `ui/` — the interceptor reads it directly, and the infrastructure tier may not import
`ui`. See [Layers](../understand/layers.md) for the rule.

## Libraries

`@zxcvbn-ts/core` (plus `@zxcvbn-ts/language-common` and `@zxcvbn-ts/language-en`) drives
`components/PasswordStrengthMeter.vue`'s local strength bar — the maintained TypeScript fork of the
original `zxcvbn`, which is unmaintained since 2022. English dictionary only, since this is
advisory feedback rather than an enforced rule; the actual gate stays `usersPasswordSchema` plus
the server's own breach check. See `composables/use-password-strength.ts`.

## Related pages

- [`users`](./users.md) — where the field rules come from
- [Security](../understand/security.md) — the token, the guards, and what the client never stores
- [Sitemap & Access Control](../understand/sitemap.md) — the guest-only and auth-only routes
- [Domain Layer](../understand/domain-layer.md) — why `shared-kernel` does not appear on this map
- [OWASP JWT Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/JSON_Web_Token_for_Java_Cheat_Sheet.html)
- [State & Routing](../understand/state-and-routing.md) — how a guard reads the session
