---
source: src/infrastructure/session.ts
source_sha256: 786fa79c2db95b1bf59f8c270b55c77ecd5db70137e54cc151a6fc85c8aac87d
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-29T05:08:43.559324+00:00
model: claude-code:claude-sonnet-5-5
---

# src/infrastructure/session.ts

## Purpose
Pinia store for the viewer that gates the app. It holds a minimal projection of who is signed in and the two CASL abilities (tenant and platform) that every screen is gated on. It does not prove a session itself. A module declares how a session is proven (token, cookie, refresh, idle, sign-out) as its `session` credential, and registers that credential here. With none registered, the app is a guest everywhere.

## Key elements
- **`SessionCredential`** (interface): what a sign-in-owning module declares as `AppModule.session`. Members:
  - `authorize(headers)`: puts the credential on outgoing request headers.
  - `hasSession()`: whether a session is held.
  - `restore()`: rehydrates the session and loads its owner. The route guard calls it on every navigation, so it must be cheap once the session is known.
  - `onUnauthorized(error, body)`: receives failures the step-up flow did not take. It may refresh and replay, end the session, or reject.
  - `noteActivity()`: records that this tab made a request counted as the person acting.
  - `persistLocale?(locale)`: optional; saves the visitor's language on their account.
- **`registerSessionCredential(credential?)`**: sets the single credential in a module-level `shallowRef`. It is called once at boot, before the interceptors are installed. Specs register their own.
- **`sessionCredential()`**: returns the registered credential, or `undefined`.
- **`PackedAbilities`** (interface): the shape an abilities answer publishes. Fields are `tenant` and `platform` packed-rule lists, `grantableRoles`, and `secondFactorRequired`.
- **`SessionViewer`** (interface): the minimal projection of the signed-in visitor. Fields are `id`, `email`, and optional `role`, `imageUrl`, `thumbnailUrl` and `verified`.
- **`PermissionAction`, `PermissionSubject`, `ActionOn`**: type re-exports from `@api/permission-vocabulary`. `manage` is deliberately absent.
- **`useSessionStore`**: the Pinia store (id `session`). The visible part defines:
  - `viewer`: a ref holding the `SessionViewer`.
  - `hasSession`: a computed that delegates to the registered credential and is `false` with none.
  - `isAuth`: a computed that is true only when `hasSession` is true and a viewer is present.
  - `expiredSignal`: a counter bumped only when a session dies on its own, not on explicit sign-out.
  - `unconfirmedEnd`: a flag for a sign-out the server did not confirm.
  - `isEnding`: a flag set while a session has ended and a fresh page is on its way.
  - `abilitiesSignal`: a counter bumped when new rules land on a live session.
  - `tenantAbility`: a `shallowRef` holding a CASL ability, which starts empty.
  - A platform-scope ability is also declared, but the visible content cuts off at its declaration.
- Internal: `unpackAbilityRules` unpacks packed CASL rules with `unpackRules`, using one named cast.

## Relationships
The graph lists no neighbors. Imports and references visible in the file:
- `@api/permission-vocabulary` supplies the action and subject types.
- `@casl/ability` and `@casl/ability/extra` supply ability creation and rule unpacking.
- `@/infrastructure/http/types.ts` supplies the Axios error body types used by `onUnauthorized`.
- The code comments name `LayoutDefault.vue`, which watches `expiredSignal`, `isEnding` and `abilitiesSignal`.
- The comments name `app/router/fresh-page.ts`, which writes `isEnding`.
- The comments say the composition root registers the credential at boot, the request interceptor calls `authorize`, and the route guard calls `restore`.

## Notes
- `isAuth` needs both a session and a viewer. A restored but unidentified session is not treated as authenticated.
- Abilities decide only what to render. The server re-evaluates every request. An empty ability, before the fetch lands or after it fails, is the least-privileged answer.
- Abilities use `shallowRef` because Vue's deep proxy cannot read CASL's frozen compiled-rules array. Each ability is replaced wholesale, never mutated.
- `SessionCredential` lives here, not in the kernel, because interceptors and step-up are infrastructure and may not import the kernel.
- `SessionViewer.role` decides nothing. Guards and menus ask `can`.
- `verified` is optional so other modules' test doubles stay simple. A missing value reads as unverified, which is the fail-safe direction.
- The file references `docs/understand/security.md` and `docs/understand/layers.md` for background.
