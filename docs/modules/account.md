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
management — is answered through that one prompt.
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
clocks, cross-tab sign-out and every way a session ends. A sign-out in another tab also makes the page on screen be checked again: a private page goes to Login, a public one stays. An answer asked for by one person is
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
terms page shows who runs the site by rendering the `operator-identity` slot, which [`site`](./site.md) declares and fills.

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

The profile page owns a `profile-sections` slot, and panels other modules contribute fill it (`orders` puts the buyer's purchase-hold notice there):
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

| Case                          | What happens                                                                                                                          |
| ----------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| Signed in, profile loaded     | The account's own `analyticsConsent` rules, over the guest cookie; the banner stays hidden while the account holds an answer          |
| Signed in, banner or link     | Its buttons write the account (`PATCH /account`), never the guest cookie                                                              |
| Footer "Privacy choices" link | Reopens the banner for any visitor, so withdrawing is as easy as agreeing (GDPR Art. 7(3)); signed in, its answer goes to the account |

The page that owns the banner and the cookie is [Umami](../operate/umami.md).

Backend pairing: this module reads `users` for the account of record; the backend keeps that a separate domain.

## Two session modes

The backend keeps people signed in one of two ways, chosen per deployment by `NODE_SESSION_MODE`. The SPA has no switch of its own: the `account` module's credential store (`useCredentialStore().loadSessionMode()`) reads `GET /config` once per tab and every code path adapts. The shell knows none of this: it asks the one `session` credential the module declares (`AppModule.session`), and with no such module the app is a guest everywhere. `src/infrastructure/config.ts` makes that one request and shares it with the OAuth buttons and the human check, which read their own members of the same answer. `GET /shop` is the `shop` module's own call, so the core reads nothing the removable shop owns.

| Mode            | What the SPA holds                                     | On a `401`                                       | After a reload                                                       |
| --------------- | ------------------------------------------------------ | ------------------------------------------------ | -------------------------------------------------------------------- |
| `jwt` (default) | an access token in memory, a rotating refresh cookie   | `POST /account/refresh`, then replay the request | `isAuth` hint cookie, then a refresh, then `GET /account`            |
| `cookie`        | nothing readable: one `__Host-session` HttpOnly cookie | the session is over; no refresh (it is a 404)    | `isAuth` hint cookie, then `GET /account` (a `401` ends the session) |

Both modes get the same `isAuth` hint cookie from the backend (it sets it beside the session cookie, with the same lifetime) and write the same `rememberMe` marker, and both use `__Host-session` as the credential cookie. The core store's `hasSession` answers "is a session held" in either mode, by asking the credential; `isAuth` adds "and the viewer is known". Login-shaped responses (login, 2FA, step-up, password change) all go through the credential store's `adoptSession()`, so no caller asks which mode is on. The sessions list shows when each sign-in began and, in `cookie` mode, a device label such as "Firefox on Linux".

```mermaid
flowchart TD
    Boot[App boot] --> Cfg["GET /config"]
    Cfg --> Mode{mode}
    Mode -- jwt --> J["token in memory\nrefresh cookie rotates"]
    Mode -- cookie --> C["HttpOnly cookie only\nno token, no refresh"]
    J --> J401{"401?"}
    J401 -- yes --> Refresh["POST /account/refresh\nthen replay once"]
    C --> C401{"401?"}
    C401 -- yes --> End["session ends\nthe route guard decides"]

    classDef step fill:#dbeafe,stroke:#2563eb,color:#111827;
    classDef decision fill:#fef3c7,stroke:#d97706,color:#111827;
    classDef error fill:#fee2e2,stroke:#dc2626,color:#111827;
    class Boot,Cfg,J,C,Refresh step;
    class Mode,J401,C401 decision;
    class End error;
```

The rest of this page describes the `jwt` flow in detail; `cookie` mode drops the token and the refresh step. `jwt` suits a client that cannot rely on cookies; `cookie` keeps the token away from JavaScript entirely.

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

`VerifyEmailConfirm`, `EmailChangeConfirm`, `EmailChangeUndo` and `AccountRestore` render `components/LinkTokenConfirmCard.vue`; `PasswordResetConfirm` is its own form (three fields, a cross-field rule, field-level server errors). It also serves `account-setup`, the link in the mail staff trigger when they create an account, in `setup` mode: there it always shows the unticked Terms box (`components/TermsAcceptanceCheckbox.vue`, shared with `Signup`). On `password-reset/confirm` the box appears only once the API answers 422 naming `termsAccepted`, an account that never accepted. The tick is the holder's own and is sent only while the box is shown.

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
  `x-no-refresh`, listed as `noRefresh: true` in `contracts/rest.generated/routes.ts` (login and its 2FA steps,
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
  codes still show and a retry mints no second set. The failure is a toast.

### Step-up re-authentication

The backend gates its most dangerous routes behind **freshness**, not just authentication: a valid
token that was issued too long ago answers `401 REAUTH_REQUIRED`. That is a 401 the refresh flow
must not touch — the refresh cookie is perfectly valid, so refreshing succeeds, the request
replays, and answers `REAUTH_REQUIRED` again with nothing left to try. (In `cookie` mode there is no
refresh at all: a plain 401 ends the session. See [Security](#two-session-modes).)

So the step-up interceptor is layered _outside_ the refresh one and reads the error **code** before
the refresh branch can ever run.

A prompt belongs to the person who was signed in when it opened: when the viewer changes or leaves,
the prompt closes and every parked request gets its own 401 back. A challenge that arrives after its
asker left (the request was stamped `_askedBy` when it was sent) parks nothing, so the next person's
password can never replay it.

```mermaid
flowchart TD
    R["response error"] --> S{"401 with<br/>REAUTH_REQUIRED?"}
    S -->|no| REF["the credential's onUnauthorized<br/>(refresh-and-retry, unchanged)"]
    S -->|yes| P["park the request"]
    P --> SF["requestFreshSession()<br/>single-flight"]
    SF --> D["ReauthDialog.vue<br/>one prompt, N parked requests"]
    D -->|password or mailed code proven| RA["reauth store reauth()<br/>adopts the re-minted session"]
    RA --> RP["replay the request once<br/>(_dontRetry)"]
    D -->|canceled, or the person left| REJ["normalized rejection"]

    classDef gate fill:#fef3c7,stroke:#d97706,color:#111827;
    classDef ok fill:#ccfbf1,stroke:#0f766e,color:#111827;
    class S gate;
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
`src/modules/account/email-verification.ts`. The
store holding the dialog's open/closed state lives in
`infrastructure/http/` rather than `ui/` — the interceptor reads it directly, and the
infrastructure tier may not import `ui`. See [Layers](../understand/layers.md) for the rule.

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
- [State & Routing](../understand/state-and-routing.md) — how a guard reads the session
