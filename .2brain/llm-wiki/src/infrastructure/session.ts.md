---
source: src/infrastructure/session.ts
source_sha256: 276237b4a0c5ddfff78a6b398a8c99353e2e24336659b18fb82c444b8ff9487a
context_sha256: 96796b21dfb2efa9cbf76092c1647e1ea8b42903b13fd469d758a8928232b6ff
generated_at: 2026-12-14T10:00:45.844809+00:00
model: claude-code:claude-sonnet-5-5
---

# src/infrastructure/session.ts

## Purpose
Pinia store holding the minimal "who is signed in" projection for the app shell, plus the two CASL abilities (tenant and platform) that screens are gated on. It also defines the `SessionCredential` contract that a module implements to prove a session. How a session is proven (token, cookie, refresh, idle, sign-out) lives in that module, not here. With no credential registered, the app is a guest everywhere.

## Key elements
- **`SessionCredential`** (interface): what a sign-in module declares as `AppModule.session`. Members:
  - `authorize(headers)`: puts the credential on outgoing request headers.
  - `hasSession()`: whether a session is held.
  - `restore()`: rehydrates the session and loads the viewer. The route guard calls it on every navigation, so it must be cheap once the session is known.
  - `onUnauthorized(error, body)`: handles a 401 (refresh and replay, end the session, or reject), and also a 403 that may mean the rules changed.
  - `noteActivity()`: records that this tab made a request the server counts as the person acting.
  - `persistLocale?(locale)`: optional. Saves the visitor's language to their account.
- **`registerSessionCredential(credential?)`**: sets the single module-level `shallowRef` credential. It is called once at boot by the composition root, before the interceptors are installed. Specs register their own.
- **`sessionCredential()`**: returns the registered credential, or `undefined`.
- **`PackedAbilities`** (interface): the shape of an abilities answer. It has `tenant` and `platform` packed rule lists, `grantableRoles`, and `secondFactorRequired`.
- **`SessionViewer`** (interface): `{ id, email, role?, imageUrl?, thumbnailUrl?, verified? }`. It is deliberately smaller than the domain `User`, which lives in `src/modules/account`.
- **`useSessionStore`** (Pinia setup store, id `session`). Visible state:
  - `viewer`
  - `hasSession` (computed from the registered credential, `false` if none)
  - `isAuth` (`hasSession && Boolean(viewer)`)
  - `expiredSignal` (bumped only when a session dies on its own, not on explicit sign-out)
  - `abilitiesSignal` (bumped when new rules land on a live session)
  - `tenantAbility` and `platformAbility` (`shallowRef` CASL `MongoAbility`, empty by default)
  - the grantable-roles state, which starts after `platformAbility`. The rest of the store is beyond what this page covers.
- **Re-exported types**: `ActionOn`, `PermissionAction`, `PermissionSubject` from `@api/permission-vocabulary`.
- **`unpackAbilityRules`** (module-private): casts the loose `unknown[][]` packed rules to CASL's `PackRule` and calls `unpackRules`.

## Relationships
- Documented in `docs/reference/src-infrastructure.md`, the reference page for this layer.

## Notes
- `isAuth` requires both a session and a viewer. A restored but not-yet-identified session must not read as authenticated.
- The abilities are for rendering only and have no authority. The server re-evaluates every request. An empty ability is the least-privileged answer, so a slow or failed fetch greys things out rather than opening them.
- Abilities are `shallowRef` because Vue's deep proxy throws on CASL's frozen rule arrays. They are replaced wholesale rather than mutated.
- `manage` is intentionally absent from `PermissionAction`, so asking for it always answers no.
- `verified` is optional so test doubles need not set it. A missing value reads as unverified, which is the fail-safe direction.
- `registeredCredential` is a `shallowRef`, so `hasSession` reacts to a later registration.
- The `SessionCredential` interface is declared here rather than in the kernel because the interceptors and step-up are infrastructure, which may not import the kernel.
- Per the file's comments, `LayoutDefault.vue` watches `expiredSignal` (toast and redirect to login) and `abilitiesSignal` (re-check the current page). Route guards read `viewer.role`, and `AppVerificationBanner` reads `viewer.verified`.
- Security background is in `docs/understand/security.md`, and the layer split is in `docs/understand/layers.md`.
