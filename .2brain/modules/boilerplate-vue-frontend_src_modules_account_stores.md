---
tags:
  - 2brain
  - 2brain/module
  - project/boilerplate-vue-frontend
type: module
module: src/modules/account/stores/
files: 9
updated: 2026-12-29T06:24:03.712274+00:00
---

# src/modules/account/stores/

## Purpose

This module holds the Pinia stores for the account feature. Together they cover the visitor's session lifecycle (login, signup, password reset, logout), the proof that a session is valid, the visitor's editable profile, and the security surfaces around them: two-factor authentication, step-up re-authentication, device sessions, OAuth connections and account-deletion recovery.

## Key parts

- **Session and credentials**
  - `auth.ts` (`useAccountAuthStore`, id `account-auth`) owns the session lifecycle: login, signup, password reset and logout. It wraps the generated API calls in the toolkit's `useStructureRestApi` (`fetchAny`) and coordinates the credential and profile stores.
  - `credential.ts` (`credential`) holds what proves a session. In `jwt` mode that is an in-memory access token. In `cookie` mode it is a client-side flag over the HttpOnly cookie.
  - `credential.ts` also owns the refresh, idle and lifetime clocks, the cross-tab broadcast, and the ways a session can end.
- **Profile**
  - `profile.ts` (`useAccountProfileStore`, id `account-profile`) holds the signed-in visitor's own editable `Account` record. It handles fetch, update, password, email, deletion and export actions, built on `useStructureRestApi` and its shared `selectedIdentifier`/`fetchTarget`/`updateTarget` primitives.
- **Security flows**
  - `two-factor.ts` (`useAccountTwoFactorStore`) covers 2FA methods, the enrollment flow (setup, confirm, backup codes) and the login-time challenge (send, submit). It keeps the server-driven resend cooldown in one place, shared by the login challenge and the enrollment panel.
  - `reauth.ts` backs the step-up re-authentication prompt. It holds the dialog's loading state and its single write, and it renews the session through the credential store.
  - `deletion-restore.ts` holds the offer shown when a sign-in succeeds but the account is in its deletion grace period. The server issues a challenge instead of a session. The visitor can restore the account and sign in, or leave it to be erased.
- **Devices and OAuth**
  - `sessions.ts` (`account-sessions`) lists the visitor's device sessions and lets them end one at a time.
  - `oauth-links.ts` manages the visitor's connected sign-in providers: list, connect and disconnect.
  - `oauth-providers.ts` holds the deployment's enabled provider list, fetched once and cached, plus pure helpers for rendering login buttons.
  - `sessions.ts` and `oauth-links.ts` both keep their data in a plain `ref`, because neither has a detail page and both are read whole.

## How it connects

- **`src/modules/account/`**: `module.ts` hands the credential store to the shell as the single `session` credential through `registerSessionCredential`. The viewer, abilities and `isAuth` stay in `infrastructure/session.ts`, outside this directory. The `reauth` prompt is rendered by the shell in the `app-dialogs` slot.
- **`src/modules/account/components/` and `views/`**: these are the account module's UI layers, and they are listed as connected to this module in the dependency graph. The stores hold the state and actions behind them. This page does not say which component uses which store.
- **`src/infrastructure/utils/`**: it is listed as a dependency, but the evidence here does not show which utilities the stores use. The stores build on the toolkit's `useStructureRestApi`.
- **Between stores**: `auth.ts` coordinates the credential and profile stores, and `reauth.ts` delegates session renewal to the credential store.

## Where to start

- `auth.ts`: it is the entry point for the session lifecycle and shows how login, signup and logout tie the other stores together.
- `credential.ts`: it defines what a session is (token or cookie flag) and when it ends, which the other stores rely on.

## Connected modules
```mermaid
flowchart LR
    m_src_modules_account_stores["src/modules/account/stores/"]
    m_src_infrastructure_utils["src/infrastructure/utils/<br/>23 files"]
    m_src_modules_account["src/modules/account/<br/>18 files"]
    m_src_modules_account_components["src/modules/account/components/<br/>21 files"]
    m_src_modules_account_views["src/modules/account/views/<br/>14 files"]
    m_src_modules_account_stores --- m_src_infrastructure_utils
    m_src_modules_account_stores --- m_src_modules_account
    m_src_modules_account_stores --- m_src_modules_account_components
    m_src_modules_account_stores --- m_src_modules_account_views
    style m_src_modules_account_stores stroke-width:3px
```

[[boilerplate-vue-frontend_src_infrastructure_utils|src/infrastructure/utils/]] · [[boilerplate-vue-frontend_src_modules_account|src/modules/account/]] · [[boilerplate-vue-frontend_src_modules_account_components|src/modules/account/components/]] · [[boilerplate-vue-frontend_src_modules_account_views|src/modules/account/views/]]

## Files
- `src/modules/account/stores/auth.ts` — Pinia store (`useAccountAuthStore`, id `account-auth`) that owns the session lifecycle for the account module. It covers login, signup, password reset, and logging out. It wraps the generated API calls in the toolkit's `useStructureRestApi` (`fetchAny`) and coordinates the credential and profile stores. The editable profile record itself lives in `stores/profile.ts`.
- `src/modules/account/stores/credential.ts` — Pinia store (`credential`) that holds what *proves* a session: an in-memory access token in `jwt` mode, or a client-side flag over the HttpOnly cookie in `cookie` mode. It also owns the session's refresh, idle and lifetime clocks, the cross-tab broadcast, and the ways a session ends. `account/module.ts` hands it to the shell as the single `session` credential (`registerSessionCredential`). Who the visitor *is* (`viewer`, abilities, `isAuth`) stays in `infrastructure/session.ts`.
- `src/modules/account/stores/deletion-restore.ts` — Pinia store for the screen shown when a sign-in succeeds but the account is in its deletion grace period. Instead of a session, the server issues a claim check (challenge). This store holds that offer and lets the visitor either restore the account and sign in, or leave it to be erased.
- `src/modules/account/stores/oauth-links.ts` — Pinia store (Composition API) for the signed-in visitor's connected sign-in providers: listing them, starting a connection, and disconnecting one. It holds the links in a plain `ref` rather than a record structure, since a link has no detail page and is only read whole. It is distinct from `oauth-providers.ts`, which holds the deployment's public provider list.
- `src/modules/account/stores/oauth-providers.ts` — Pinia store (Composition API) holding the list of enabled OAuth providers, plus pure helpers for rendering login buttons. The list is a deployment-wide fact rather than per-visitor state, so it is fetched once and cached instead of refetched on every mount.
- `src/modules/account/stores/profile.ts` — Defines `useAccountProfileStore` (Pinia id `account-profile`), the store for the signed-in visitor's own editable `Account` record and every operation on it. It wraps the toolkit's `useStructureRestApi` and reuses its shared `selectedIdentifier`/`fetchTarget`/`updateTarget` primitives for the fetch, update, password, email, deletion and export actions. It is separate from the session store, which holds only the minimal viewer projection that the shell and route guards need.
- `src/modules/account/stores/reauth.ts` — Implements the "step-up re-proof" flow: the store and helper calls behind the re-authentication prompt. It holds the dialog's own loading state and its single write (re-proving identity), and renews the session by delegating to the credential store. The shell renders the prompt on every page via the `app-dialogs` slot.
- `src/modules/account/stores/sessions.ts` — Pinia store (`account-sessions`) holding the visitor's device-session list: who else is signed in, and a one-at-a-time "end this session" action. Sessions are kept in a plain ref rather than the toolkit's record structure, because a session has no detail page and the list is only ever read whole.
- `src/modules/account/stores/two-factor.ts` — Pinia store (`useAccountTwoFactorStore`, id `account-two-factor`) covering every 2FA surface in the account module: the account's armed and available methods, the enrollment flow (setup → confirm → backup codes), and the login-time challenge (send → submit). It also holds the server-driven resend cooldown in one place, because the login challenge and the enrollment panel both need it.

---
[[boilerplate-vue-frontend_INDEX|← boilerplate-vue-frontend index]]
