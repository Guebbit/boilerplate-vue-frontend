---
source: src/infrastructure/session.ts
source_sha256: 276237b4a0c5ddfff78a6b398a8c99353e2e24336659b18fb82c444b8ff9487a
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-19T06:09:24.477863+00:00
model: claude-code:claude-sonnet-5-5
---

# src/infrastructure/session.ts

## Purpose
Pinia store for the viewer that gates the app. It holds a minimal projection of who is signed in and the two CASL abilities (tenant and platform) that screens are gated on. It also defines the `SessionCredential` contract a module implements to prove a session. The proof itself (token, cookie, refresh, idle, sign-out) lives in that module, not here. With no credential registered, the app is a guest everywhere.

## Key elements
- **`SessionCredential`** (interface): what a sign-in module declares as `AppModule.session`.
  - `authorize(headers)` puts the credential on outgoing request headers.
  - `hasSession()` reports whether a session is held.
  - `restore()` rehydrates the session and loads its owner. The route guard calls it on every navigation, so it must be cheap once the session is known.
  - `onUnauthorized(error, body)` handles a 401 or a possibly rules-changed 403 by refreshing and replaying, ending the session, or rejecting.
  - `noteActivity()` records that this tab made a request the server counts as the person acting.
  - `persistLocale?(locale)` is optional and never rejects.
- **`registerSessionCredential(credential?)`**: stores the one credential in a module-level `shallowRef`. The composition root calls it once at boot, before the interceptors are installed.
- **`sessionCredential()`**: returns the registered credential, if any.
- **`PackedAbilities`** (interface): the shape of an abilities answer. It has packed `tenant` and `platform` rule lists, `grantableRoles` and `secondFactorRequired`.
- **`unpackAbilityRules`** (internal): unpacks packed rules into CASL rule objects. It is a single named cast to `PackRule<...>`, because OpenAPI cannot express CASL's rule tuple.
- **`SessionViewer`** (interface): the minimal projection `{ id, email, role?, imageUrl?, thumbnailUrl?, verified? }`.
- **Re-exported types**: `ActionOn`, `PermissionAction` and `PermissionSubject`, from `@api/permission-vocabulary`.
- **`useSessionStore`** (Pinia setup store, id `session`):
  - `viewer` is a ref of the signed-in visitor.
  - `hasSession` is computed from the registered credential and is `false` when none is registered.
  - `isAuth` is `hasSession && Boolean(viewer)`.
  - `expiredSignal` is bumped only when the session dies on its own, never on explicit sign-out. A layout component watches it to show a toast and redirect to login.
  - `abilitiesSignal` is bumped when new rules land on a live session. A layout component watches it to re-check the current page.
  - `tenantAbility` and `platformAbility` are `shallowRef` CASL `MongoAbility` instances, starting empty.
  - The store also holds the grantable tenant roles from the `abilities` answer. The rest of the file is not visible here.

## Relationships
No dependency-graph neighbors are listed. From its imports and comments:
- It imports CASL (`@casl/ability`, `@casl/ability/extra`), Vue, Pinia, and the Axios error type.
- It imports the permission vocabulary types from `@api/permission-vocabulary`.
- Per its comments, request interceptors and the step-up flow call the registered credential, and the route guard calls `restore()`.
- Per its comments, route guards read `role`, and `AppVerificationBanner` reads `verified` from the viewer.
- Per its comments, the domain `User` lives in `src/modules/account`. This file holds only the minimal projection.

## Notes
- `isAuth` requires both a session and a viewer. A restored but not yet identified session must not read as authenticated.
- The abilities only decide what to render. The server re-evaluates every request. An empty ability, before the fetch lands or after it fails, is the least-privileged answer.
- Abilities use `shallowRef` because Vue's deep proxy breaks CASL's frozen rules array. Abilities are replaced wholesale, never mutated.
- The credential type lives here, not in the kernel, because interceptors and step-up are infrastructure and may not import the kernel.
- `manage` is deliberately absent from `PermissionAction`. Asking for it always answers no.
- `verified` is optional so test doubles need not set it. A missing value reads as unverified, which is the fail-safe direction.
- See `docs/understand/security.md` and `docs/understand/layers.md`.
