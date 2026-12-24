---
source: src/infrastructure/session.ts
source_sha256: 276237b4a0c5ddfff78a6b398a8c99353e2e24336659b18fb82c444b8ff9487a
context_sha256: ac837e0a5e30c74eaeb1e3669b21e189dca0489cdde23e35ae2ec99fa9ac005f
generated_at: 2026-12-24T23:19:24.876656+00:00
model: claude-code:claude-sonnet-5-5
---

# src/infrastructure/session.ts

## Purpose
Pinia store for the viewer that gates the app. It holds a minimal projection of who is signed in and the two CASL abilities (tenant and platform) that every screen is gated on. It does not decide what proves a session (token, cookie, refresh, idle, sign-out). A module declares that as its `session` credential, which is registered here. With no credential registered, the app is a guest everywhere.

## Key elements
- **`SessionCredential`** (interface): what a sign-in module declares to the shell as `AppModule.session`.
  - `authorize(headers)` adds the credential to outgoing request headers.
  - `hasSession()` reports whether a session is held.
  - `restore()` rehydrates the session and loads its owner. The route guard calls it on every navigation, so it must be cheap once the session is known.
  - `onUnauthorized(error, body)` handles a 401 or a 403 that may mean the rules changed. It refreshes and replays, ends the session, or rejects.
  - `noteActivity()` records that this tab made a request that counts as the person acting.
  - `persistLocale?(locale)` is optional. It saves the visitor's language to their account and never rejects.
- **`registerSessionCredential(credential?)`**: sets the single credential, held in a `shallowRef`. It is called once at boot, before the interceptors are installed. Specs register their own.
- **`sessionCredential()`**: returns the registered credential, or `undefined`.
- **`PackedAbilities`** (interface): the shape of an abilities answer. It has `tenant` and `platform` packed rules, `grantableRoles`, and `secondFactorRequired`.
- **`SessionViewer`** (interface): the minimal projection of the signed-in visitor. Its fields are `id`, `email`, optional `role`, `imageUrl`, `thumbnailUrl`, and `verified`.
- **`PermissionAction`, `PermissionSubject`, `ActionOn`**: type re-exports from `@api/permission-vocabulary`.
- **`useSessionStore`** (Pinia setup store, id `session`):
  - `viewer`: a ref holding the `SessionViewer`.
  - `hasSession`: computed from the registered credential, `false` when none is registered.
  - `isAuth`: `hasSession && Boolean(viewer)`.
  - `expiredSignal`: a counter bumped only when the session died on its own, not on explicit sign-out.
  - `abilitiesSignal`: a counter bumped when the credential lands new rules on a live session.
  - `tenantAbility` and `platformAbility`: `shallowRef`s of CASL `MongoAbility`, both initially empty.
  - The store continues past the visible portion of the file (for example, grantable-role state).
- **`unpackAbilityRules`** (internal): unpacks a scope's packed rules with CASL's `unpackRules`, using one deliberate cast to `PackRule`.

## Relationships
- `docs/understand/security.md` is referenced by the module doc as the place that explains what proves a session and how credentials are declared.
- `docs/understand/layers-decisions.md` is a graph neighbor. The code's doc comment points to a layers document for the split between `SessionViewer` and the domain `User` in `src/modules/account`.
- The code mentions these consumers:
  - the request interceptor, which calls `authorize`;
  - the route guard, which calls `restore`.
- The composition root registers the credential at boot.
- Account and other modules supply the credential and viewer data.

## Notes
- `isAuth` requires both a session and a viewer. A restored session that is not yet identified is not treated as authenticated.
- The credential interface lives here rather than in the kernel because interceptors and step-up are infrastructure, which may not import the kernel.
- The abilities only decide what to render. The server re-evaluates every request. An empty ability, before the fetch lands or after it fails, is the least-privileged answer.
- The abilities are `shallowRef`s because Vue's deep proxy breaks on CASL's frozen rule arrays. They are replaced wholesale and never mutated.
- `manage` is deliberately absent from `PermissionAction`, so asking for it always answers no.
- `SessionViewer.role` is read by the route guards to decide what is rendered. It is not authority.
- `verified` is optional so test doubles don't need it. A missing value reads as unverified, which fails safe.
