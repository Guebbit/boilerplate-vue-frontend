---
source: src/infrastructure/session.ts
source_sha256: 276237b4a0c5ddfff78a6b398a8c99353e2e24336659b18fb82c444b8ff9487a
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T08:12:44.630856+00:00
model: claude-code:claude-sonnet-5-5
---

# src/infrastructure/session.ts

## Purpose
Pinia store for the viewer that gates the app. It holds a minimal projection of who is signed in and two CASL abilities (tenant and platform) that every screen is gated on. It does not decide what proves a session (token, cookie, refresh, idle, sign-out). A module declares that as its `session` credential, which is registered here. With no credential registered, the app is a guest everywhere.

## Key elements
- **`SessionCredential`** (interface): what a module owning sign-in declares as `AppModule.session`.
  - `authorize(headers)` puts the credential on outgoing request headers.
  - `hasSession()` reports whether a session is held.
  - `restore()` rehydrates the session and loads the viewer. The route guard calls it on every navigation, so it must be cheap once the session is known.
  - `onUnauthorized(error, body)` handles a 401 (or a 403 that may mean the rules changed): refresh and replay, end the session, or reject.
  - `noteActivity()` records that this tab made a request that counts as the person acting.
  - `persistLocale?(locale)` is optional and saves the visitor's language on their account.
- **`registerSessionCredential(credential?)`**: sets the single credential. It is called once at boot by the composition root, before the interceptors are installed. Specs register their own.
- **`sessionCredential()`**: returns the registered credential, or `undefined`.
- **`PackedAbilities`** (interface): the ability answer shape, with packed `tenant` and `platform` rules, `grantableRoles` and `secondFactorRequired`.
- **`SessionViewer`** (interface): `{ id, email, role?, imageUrl?, thumbnailUrl?, verified? }`. It is deliberately smaller than the domain `User` in `src/modules/account`.
- **`ActionOn`, `PermissionAction`, `PermissionSubject`**: re-exported from `@api/permission-vocabulary`. `manage` is deliberately absent.
- **`useSessionStore`** (Pinia setup store, id `'session'`):
  - `viewer`: ref holding the `SessionViewer`.
  - `hasSession`: computed, delegating to the registered credential and `false` if there is none.
  - `isAuth`: computed, `hasSession && Boolean(viewer)`.
  - `expiredSignal`: counter bumped only when the session dies on its own, never on explicit sign-out.
  - `abilitiesSignal`: counter bumped when new rules land on a live session.
  - `tenantAbility` and `platformAbility`: `shallowRef`s of CASL `MongoAbility`, starting empty.
  - The file continues past this point with further store members (for example the grantable roles), which are not described here.
- Internal: `registeredCredential` is a `shallowRef`, so `hasSession` reacts to a later registration. `unpackAbilityRules` unpacks packed rules via CASL's `unpackRules`.

## Relationships
- The dependency graph lists no neighbors for this file.
- It imports the external packages `@casl/ability`, `@casl/ability/extra` and `axios`, plus the aliased modules `@api/permission-vocabulary` (action and subject types, which it also re-exports) and the HTTP types module (error body types used by `onUnauthorized`). None of these are graph neighbors.
- Per its own comments, it is consumed elsewhere in the app, though no such file is a graph neighbor: the request interceptor calls `authorize`, the route guard calls `restore`, and the composition root registers the credential.

## Notes
- `isAuth` requires both a session and a viewer. A restored but not yet identified session must not read as authenticated.
- Abilities decide only what to render. The server re-evaluates every request. An empty ability, before the fetch lands or after it fails, is the least-privileged answer.
- The abilities are `shallowRef`s because Vue's deep proxy throws when reading CASL's frozen compiled rules. They are replaced wholesale, never mutated.
- `unpackAbilityRules` contains the file's one deliberate cast. OpenAPI cannot express CASL's rule tuple, so the generated type is the loose `unknown[][]`.
- `SessionCredential` is declared here rather than in the kernel because infrastructure (interceptors, step-up) may not import the kernel.
- `SessionViewer.verified` is optional so that test doubles don't have to set it. A missing value reads as unverified, which is the fail-safe direction.
- See `docs/understand/security.md` and `docs/understand/layers.md` for background.
