---
source: src/infrastructure/session.ts
source_sha256: af3f8b237d0127bb8efd48b90440d4ec03ba90a760feadeb884dce35e371c128
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-29T05:53:14.823718+00:00
model: claude-code:claude-sonnet-5-5
---

# src/infrastructure/session.ts

## Purpose
Pinia store for the viewer that gates the app. It holds a minimal projection of who is signed in, plus the two CASL abilities (tenant and platform) that every screen is gated on. It does not decide what proves a session (token, cookie, refresh, idle, sign-out). A module declares that as its `session` credential, which is registered here. With no credential registered, the app is a guest everywhere.

## Key elements
- **`SessionCredential`** (interface): what a sign-in-owning module declares as `AppModule.session`. Members:
  - `authorize(headers)`: puts the credential on outgoing request headers.
  - `hasSession()`: whether a session is held.
  - `restore()`: rehydrates the session after a reload. The route guard calls it on every navigation, so it must be cheap once the session is known.
  - `onUnauthorized(error, body)`: handles failures the step-up flow did not take. It may refresh and replay, end the session, or reject.
  - `noteActivity()`: records activity from this tab.
  - `persistLocale?(locale)`: optional. Saves the visitor's language to their account.
- **`registerSessionCredential(credential?)`**: sets the single credential, held in a module-level `shallowRef`. It is called once at boot, before the interceptors are installed. Specs register their own.
- **`sessionCredential()`**: returns the registered credential, if any.
- **`PackedAbilities`** (interface): the ability payload shape. It has packed `tenant` and `platform` rule lists, `grantableRoles`, and `secondFactorRequired`.
- **`unpackAbilityRules`** (internal): unpacks one scope's packed rules into CASL raw rules. It uses a single named cast, because OpenAPI cannot express CASL's rule tuple.
- **`SessionAbility`** (internal type): a `MongoAbility` over `[PermissionAction, PermissionSubject]`.
- **Re-exported types**: `ActionOn`, `PermissionAction` and `PermissionSubject` from `@api/permission-vocabulary`. `manage` is deliberately absent.
- **`SessionViewer`** (interface): the minimal viewer projection. Fields are `id`, `email`, `role?`, `imageUrl?`, `thumbnailUrl?`, `verified?` and `unverifiedLockAt?`.
- **`useSessionStore`** (Pinia setup store `'session'`). The visible state is:
  - `viewer`: the signed-in `SessionViewer`, or undefined.
  - `hasSession`: computed from the registered credential's `hasSession()`. It is `false` with no credential.
  - `isAuth`: computed as `hasSession && Boolean(viewer)`.
  - `expiredSignal`: bumped only when a session dies on its own, not on an explicit sign-out.
  - `unconfirmedEnd`: set when the last sign-out was not confirmed by the server.
  - `isEnding`: set while a session has just ended and a fresh page is coming, or while a sign-out is under way or unfinished.
  - `abilitiesSignal`: bumped when the credential lands new rules on a live session.
  - The tenant and platform abilities, held in a `shallowRef`. The rest of the store is not visible in the provided content.

## Relationships
No dependency-graph neighbors are listed. From its imports and comments:
- It imports the permission vocabulary types from `@api/permission-vocabulary`, CASL (`@casl/ability`, `@casl/ability/extra`), and Vue, Pinia and Axios types.
- It imports the HTTP error body types from `@/infrastructure/http/types.ts`.
- `LayoutDefault.vue` watches `expiredSignal`, `isEnding` and `abilitiesSignal`.
- `app/router/fresh-page.ts` and the account module's `unfinished-sign-out.ts` write `isEnding`.
- The route guard calls `restore()`, and the request interceptor calls `authorize()`.
- The composition root registers the credential at boot.

## Notes
- **`isAuth` needs both a session and a viewer.** A restored but not yet identified session must not read as authenticated.
- **`SessionCredential` is declared here, not in the kernel.** Interceptors and step-up are infrastructure and may not import the kernel.
- **Abilities decide rendering only.** The server re-evaluates every request. An empty ability, before the fetch lands or after it fails, is the least-privileged answer.
- **The ability is held in a `shallowRef`.** Vue's deep proxy cannot return the frozen rules array unchanged, and reading it would throw.
- **`SessionViewer.role` decides nothing.** Guards and menus ask `can`.
- **`SessionViewer.verified` is optional on purpose.** This keeps other modules' test doubles simple, and a missing value reads as unverified.
- **`manage` is not a usable action.** Asking for it always answers no.
