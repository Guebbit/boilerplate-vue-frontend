---
tags:
  - 2brain
  - 2brain/module
  - project/boilerplate-vue-frontend
type: module
module: src/modules/account/
files: 18
updated: 2026-12-29T06:23:43.287307+00:00
---

# src/modules/account/

## Purpose

The `account` module covers a visitor's own account in the frontend: login, signup, profile, password reset and account deletion. It also holds the supporting logic for two-factor authentication, session renewal, sign-out, and saved preferences (language and analytics consent). It plugs into the app through a manifest that the kernel registry splices in by name.

## Key parts

- **Module wiring**
  - `module.ts` is the manifest (`satisfies AppModule`). It declares routes, the nav entry, response schemas, locale loaders, UI slot contributions, the session credential and dev-only checklist blocks.
  - `routes.ts` is the route table. Each entry has `meta.access` (`guest`, `auth` or public) and a `meta.title` i18n key, and all views are lazy-loaded.
  - `response-schemas.ts` selects the `account` operations from the generated route table. The HTTP layer uses these rows to validate response envelopes.
  - `browser-storage.yaml` declares what the module stores in the visitor's browser. `npm run regenerate` joins these rows with the shell's.
  - `index.ts` is the public barrel. Siblings import from it rather than from internals, and unused exports are allowed on purpose.
- **Forms**
  - `schemas.ts` holds Zod schemas for login, signup and password reset. Error messages are i18n thunks. Length bounds come from the generated `@api/schemas` constants.
- **Composables (`composables/`)**
  - `use-countdown.ts` is a "seconds left" ticker driven by a server-supplied deadline. It serves the login challenge, enrollment codes and the resend cooldown.
  - `use-method-label.ts` turns a two-factor method's wire name into display copy. It uses a `two-factor.method-<name>` locale key if one exists, and otherwise returns the raw name.
  - `use-password-strength.ts` computes a local, advisory zxcvbn score with no network calls.
  - `use-password-breach-check.ts` is a debounced wrapper around `POST /account/password/check`. It is advisory only, and the server still enforces the real check.
  - `use-post-login-redirect.ts` decides where a visitor goes once a session exists. The plain login form and the 2FA challenge share it.
- **Session and auth flows**
  - `session-refresh.ts` is the credential's `onUnauthorized` handler. On a 401 it renews the token and replays the request once. On a 403 it also re-reads the account's abilities.
  - `two-factor-off.ts` is a stateless check for the "2FA stop" refusal after too many wrong codes. The reauth dialog and the challenge view share it.
  - `unfinished-sign-out.ts` handles a sign-out the server did not confirm. It shows a retry dialog before navigating Home.
  - `email-verification.ts` is a set of stateless helpers for the resend flow. They wrap the resend call and classify the cooldown (429) and "already verified" errors.
- **Saved preferences**
  - `locale-preference.ts` saves a signed-in visitor's language to their account. It is best-effort, fire-and-forget and silent on failure, and it does nothing for guests.
  - `consent-preference.ts` saves the analytics consent answer for signed-in people. It lives outside the profile store so it can run on any page.
- **Domain**
  - `domain/permission-list.ts` turns the session's CASL-style ability rules into a grouped, sorted, read-only list for the profile card. It is informational only.

## How it connects

- **`stores/`, `components/`, `views/`** are the module's own subdirectories. The route table lazy-loads the views. The barrel exports stores, composables and components. The stores hold the state that the stateless helpers here deliberately avoid. `session-refresh.ts` leaves the actual token refresh to the credential store.
- **`src/infrastructure/utils/`** and **the repository root** are listed as dependencies. The evidence here doesn't show which files are involved. The root link plausibly covers generated contract code (`@api/schemas`), the `openapi.yaml`-derived route table and `shared/rules/browser-storage.yaml`.
- **`src/modules/users/`** and **`src/modules/observability/`** are in the dependency graph. The provided file descriptions don't say how they are used, so check the imports before relying on a specific relationship.

## Where to start

- `module.ts`: it shows everything the module contributes to the app in one place.
- `index.ts`: it lists what other modules are allowed to import, which defines the module's public surface.

## Connected modules
```mermaid
flowchart LR
    m_src_modules_account["src/modules/account/"]
    m_src_infrastructure_utils["src/infrastructure/utils/<br/>23 files"]
    m_src_modules_account_components["src/modules/account/components/<br/>21 files"]
    m_src_modules_account_stores["src/modules/account/stores/<br/>9 files"]
    m_src_modules_account_views["src/modules/account/views/<br/>14 files"]
    m_src_modules_observability["src/modules/observability/<br/>20 files"]
    m_src_modules_users["src/modules/users/<br/>15 files"]
    m_src_modules_account --- m_src_infrastructure_utils
    m_src_modules_account --- m_src_modules_account_components
    m_src_modules_account --- m_src_modules_account_stores
    m_src_modules_account --- m_src_modules_account_views
    m_src_modules_account --- m_src_modules_observability
    m_src_modules_account --- m_src_modules_users
    style m_src_modules_account stroke-width:3px
```

[[boilerplate-vue-frontend_ROOT|/ (repository root)]] · [[boilerplate-vue-frontend_src_infrastructure_utils|src/infrastructure/utils/]] · [[boilerplate-vue-frontend_src_modules_account_components|src/modules/account/components/]] · [[boilerplate-vue-frontend_src_modules_account_stores|src/modules/account/stores/]] · [[boilerplate-vue-frontend_src_modules_account_views|src/modules/account/views/]] · [[boilerplate-vue-frontend_src_modules_observability|src/modules/observability/]] · [[boilerplate-vue-frontend_src_modules_users|src/modules/users/]]

## Files
- `src/modules/account/browser-storage.yaml` — Declares what the account module stores in a visitor's browser (cookies and similar). Its rows are joined with the shell's rows by `npm run regenerate`. The format is described in `shared/rules/browser-storage.yaml`.
- `src/modules/account/composables/use-countdown.ts` — Provides a ticking "seconds left" primitive for the account module. A `setInterval` refreshes a `now` ref only while a deadline is set. The countdown is derived from a server-supplied deadline, not a client-guessed duration. It serves the login challenge, an enrollment's delivered code, and the store-owned resend cooldown. These differ only in where the deadline comes from.
- `src/modules/account/composables/use-method-label.ts` — Turns a two-factor method's wire name (e.g. `'email'`, `'totp'`) into display copy without branching on which method it is. If a locale key `two-factor.method-<name>` exists, its translation is used. Otherwise the raw wire string is returned, so a method added later (e.g. `sms`) stays readable with no code change here.
- `src/modules/account/composables/use-password-breach-check.ts` — A Vue composable that wraps the `POST /account/password/check` endpoint with debouncing, so a candidate password can be checked against known breaches as the user types. The result is advisory only and never gates submission. The four password-SET paths still enforce the real check server-side.
- `src/modules/account/composables/use-password-strength.ts` — Vue composable that computes a local, advisory password strength score (zxcvbn, 0–4) reactively as a password changes. It makes no network calls and is deliberately separate from `use-password-breach-check.ts`, so a page using only one doesn't pay for the other (this file never touches the network; the breach check never loads zxcvbn's dictionaries).
- `src/modules/account/composables/use-post-login-redirect.ts` — A composable that decides where a visitor goes once a session exists. It's shared by the login steps (the plain form and the 2FA challenge), so each doesn't re-derive the destination. Where it applies, it picks a locale-aware `Home` target based on the saved profile's language preference.
- `src/modules/account/consent-preference.ts` — Saves a signed-in person's answer to the analytics ("statistics") consent banner to their account. This includes answers given after the footer's "Privacy choices" link reopens the banner. It lives outside the profile store because that store only exists once a page has asked for the profile, and a press must be saved on any page.
- `src/modules/account/domain/permission-list.ts` — Pure helper that turns the session's CASL-style ability rules into a grouped, sorted, read-only list: one line per subject, with its allowed actions. It exists so the profile card can simply loop over the result. The list is informational only. The server re-checks every write.
- `src/modules/account/email-verification.ts` — Small set of stateless helper functions for the email-verification resend flow. They wrap the resend API call and classify the two errors a verification-mail send can be rejected with: the resend cooldown (429) and "already verified". The module doc states that nothing here holds state, so nothing here is a store.
- `src/modules/account/index.ts` — Public barrel for the `account` module. It lists everything a sibling module may import: stores, composables, components and a few helper modules. Siblings import from here, not from the module's internals. The file's header says unused exports are allowed on purpose, because a missing export makes the next author copy the logic.
- `src/modules/account/locale-preference.ts` — Saves a signed-in visitor's chosen language to their account, so the preference outlives the tab. It is best-effort and fire-and-forget. Guests are a no-op, since their locale lives only in the URL (`/:locale/...`). Write failures are silent.
- `src/modules/account/module.ts` — Module manifest for `account`: a plain object (`satisfies AppModule`) that the kernel registry splices in by name. It declares the routes, nav entry, response schemas, locale loaders, UI slot contributions, session credential and dev-only checklist blocks that make up "having the account module enabled". The module covers the visitor's own account: login, signup, profile, password reset and account deletion.
- `src/modules/account/response-schemas.ts` — Declares the response-schema rows for the `account` backend module. It selects every operation that the generated route table (from `openapi.yaml`'s `x-module` stamps) attributes to `account`. The HTTP layer uses these rows to validate response envelopes.
- `src/modules/account/routes.ts` — The account module's route table: a single default-exported array of `RouteRecordRaw` that the kernel splices into the app router. Each entry pairs a path with the `meta.access` requirement read by the route guard (`guest`, `auth`, or omitted for public) and a `meta.title` i18n key. All views are lazy-loaded.
- `src/modules/account/schemas.ts` — Defines Zod validation schemas for the account forms (login, signup, password reset). Error messages are i18n thunks resolved at parse time. Every length bound comes from the generated contract constants in `@api/schemas`, so a contract change reaches these forms through `npm run gen:api` alone.
- `src/modules/account/session-refresh.ts` — Implements the account's `SessionCredential.onUnauthorized` handler. It receives every failure that step-up did not handle. On a 401 it renews the token and replays the original request once. On a 403 it also re-reads the account's rules (abilities). Anything it does not replay is rejected. It decides *when* to refresh and what to do with the result. The refresh itself belongs to the credential store.
- `src/modules/account/two-factor-off.ts` — Provides a single, stateless check for the "2FA stop" condition. This is the refusal the API returns after too many wrong codes in a row. When it happens, the authenticator app and emailed codes are switched off until a backup code works or an email undo leaves no app on. The reauth dialog and the challenge view share this check, so the logic lives in one place.
- `src/modules/account/unfinished-sign-out.ts` — Handles a sign-out that the server did not confirm. It shows the layout loader while the server is asked, hides the current page when the sign-out is unconfirmed, and opens a dialog that offers to retry. The dialog is shown before navigating Home, because the Home route may not be loaded yet when there is no network.

---
[[boilerplate-vue-frontend_INDEX|← boilerplate-vue-frontend index]]
