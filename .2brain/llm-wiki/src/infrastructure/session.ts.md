---
source: src/infrastructure/session.ts
source_sha256: 276237b4a0c5ddfff78a6b398a8c99353e2e24336659b18fb82c444b8ff9487a
context_sha256: 96796b21dfb2efa9cbf76092c1647e1ea8b42903b13fd469d758a8928232b6ff
generated_at: 2026-12-24T23:30:44.665851+00:00
model: claude-code:claude-sonnet-5-5
---

# src/infrastructure/session.ts

## Purpose
Pinia store that gates the app. It holds a minimal projection of the signed-in viewer and the two CASL abilities (tenant and platform) that screens are gated on. It does not decide what proves a session. A module declares that as its `session` credential, which is registered here. With no credential registered, the app is a guest everywhere.

## Key elements
- **`SessionCredential`** (interface): what a sign-in-owning module declares as `AppModule.session`.
  - `authorize(headers)` puts the credential on outgoing request headers.
  - `hasSession()` reports whether a session is held.
  - `restore()` rehydrates the session and loads its owner. The route guard calls it on every navigation, so it must be cheap once the session is known.
  - `onUnauthorized(error, body)` handles 401s, and 403s that may mean the rules changed.
  - `noteActivity()` records that this tab made a request the server counts as the person acting.
  - `persistLocale?(locale)` is optional and saves the visitor's language on their account.
- **`registerSessionCredential(credential?)`**: sets the single credential, held in a module-level `shallowRef`. The composition root calls it once at boot, before the interceptors are installed. Specs register their own.
- **`sessionCredential()`**: returns the registered credential, or `undefined`.
- **`PackedAbilities`** (interface): the shape of an abilities answer. It has `tenant` and `platform` packed-rule lists, `grantableRoles`, and `secondFactorRequired`.
- **`SessionViewer`** (interface): `{ id, email, role?, imageUrl?, thumbnailUrl?, verified? }`. It is deliberately smaller than the domain `User` in `src/modules/account`.
- **`PermissionAction`, `PermissionSubject`, `ActionOn`**: types re-exported from `@api/permission-vocabulary`.
- **`useSessionStore`** (Pinia setup store, id `session`). The visible state is:
  - `viewer`: the current `SessionViewer`, or unset.
  - `hasSession`: computed from the registered credential's `hasSession()`. It is `false` when none is registered.
  - `isAuth`: `hasSession && Boolean(viewer)`.
  - `expiredSignal`: a counter bumped only when the session dies on its own, not on explicit sign-out.
  - `abilitiesSignal`: a counter bumped when the credential lands new rules on a live session.
  - `tenantAbility` and `platformAbility`: `shallowRef`s holding CASL `MongoAbility` objects, each starting empty.
  - The store continues beyond the visible portion of the file.
- **`unpackAbilityRules`** (internal): casts the loose `unknown[][]` packed rules to CASL's `PackRule` tuple and runs `unpackRules` on them.

## Relationships
- **`docs/reference/src-infrastructure.md`**: the reference page for this infrastructure layer.

## Notes
- `isAuth` needs both a session and a viewer. A restored but not yet identified session must not read as authenticated.
- Abilities decide only what to render. The server re-evaluates every request. An empty ability, before the fetch lands or after it fails, is the least-privileged answer.
- The abilities are `shallowRef`s because Vue's deep proxy breaks on CASL's frozen rules array. They are replaced wholesale, never mutated.
- `manage` is deliberately absent from `PermissionAction`. No key declares it, so asking for it always answers no.
- `verified` is optional so test doubles need not set it. A missing value reads as unverified, which is the fail-safe direction.
- `role` is absent for plain customers. `customer` and `unverified` are computed server-side.
- `SessionCredential` is declared here rather than in the kernel because interceptors and step-up are infrastructure, which may not import the kernel.
- For background, see `docs/understand/security.md` and `docs/understand/layers.md`.
