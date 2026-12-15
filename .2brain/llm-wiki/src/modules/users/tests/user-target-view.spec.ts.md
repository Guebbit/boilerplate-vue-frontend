---
source: src/modules/users/tests/user-target-view.spec.ts
source_sha256: b4f9ff294fae83df79374276077a22b2e4756a1a061d09fe5c2ab870a7829081
context_sha256: ac8cc01f8706b1d164a60fc167a7cd2f5f2861e612ac12158a48b2a0eaa473d2
generated_at: 2026-12-14T11:16:31.076623+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/users/tests/user-target-view.spec.ts

## Purpose
Vitest suite for the admin user-detail page (`UserTarget.vue`). It mounts the real page with a real memory-history router and checks three things. Controls are gated by the row's own `actions`. Staff get no control for a second factor. The "Manage access" shortcut sends the right requests when its dialog confirms or cancels. The suite also checks the account-state tiles staff see.

## Key elements
- `router`: a memory-history router built from `collectModuleRoutes(enabledModules)`, nested under `/:locale`.
- `queueGetResponses(...users)`: mocks `orvalMutator`. GET calls return the queued `User` fixtures in order, repeating the last one. Other methods answer with the first user, or `undefined` for DELETE. Every response goes through `parseOrvalFixture`.
- `mountPage()`: mounts `UserTarget` with `props: { id: 'u1' }`, the router, vuetify and i18n plugins, and `UserAccessDialog` stubbed.
- `signInHolding(tenant)`: signs in a fake admin viewer and sets the given tenant ability rules. The default is `['update', 'User']`.
- `beforeEach`: resets pinia and mocks, signs in, loads the `en` locale, and navigates to `/en/users/u1`.
- `describe('User (detail page)')`:
  - Edit and access buttons (`user-go-to-edit`, `user-manage-access`) are absent with `NO_USER_ACTIONS`.
  - Both buttons are present with `ALL_USER_ACTIONS`.
  - Both are present when only `update` and `assignRole` are allowed (the support-agent case).
  - `user-disable-two-factor` never exists, even when the account has a second factor.
  - Confirming the dialog with `{ role: 'manager', active: false }` sends no PATCH. It sends a POST to `/users/u1/assign-role` with body `{ role: 'manager' }`, checked against `schemas.AssignUserRoleBody`. It also sends a POST to `/users/u1/deactivate`.
  - Cancelling the dialog makes no PATCH.
- `describe('… the account state staff see')`:
  - It defines a `TILES` list (`user-verified`, `user-locale`, `user-erases-on`, `user-two-factor-since`, `user-terms`, `user-analytics-consent`) and a `shownTiles` helper.
  - The "full record" test asserts every tile renders and checks the values using `formatDateTime`, `formatDeadline` and i18n strings.
  - The visible content ends partway through this suite.

## Relationships
- `src/modules/users/views/UserTarget.vue`: the component under test.
- `src/modules/users/components/UserAccessDialog.vue`: stubbed. The test reads its `target` prop and emits `confirm`/`cancel` via `emitOn`. The file's header comment says the dialog's own picker/confirm behaviour is tested elsewhere.
- `src/infrastructure/http/index.ts`: its module is mocked so that `orvalMutator` is a spy that records the HTTP calls the page makes.
- `tests/support/unit/wire-modules.ts`: `wireModulesIntoCore()` is called at import time.
- `tests/support/unit/fake-session.ts`: `signInForTest` supplies the signed-in session.
- `tests/support/unit/fixtures-users.ts`: `aUser`, `ALL_USER_ACTIONS`, `NO_USER_ACTIONS` and `userActionsOf` build the user rows.
- `tests/support/unit/mounted-vm.ts`: `emitOn` emits events on the stubbed dialog.
- `tests/support/unit/orval-fixture-schema.ts`: `parseOrvalFixture` validates mocked responses, and `contractRequest` validates request bodies against the generated `@api/schemas`.
- `tests/unit/scripts/e2e/device-session.spec.ts`: a graph neighbor. Nothing visible in this file's content uses it.

## Notes
- Visibility of the Edit and access buttons is driven by the row's `actions` from the server. The viewer's own ability rules only supply the session setup.
- Role and active status are never sent in a PATCH. Each change has its own endpoint (`assign-role`, `deactivate`).
- Stubbing the dialog avoids `v-dialog` teleport and lazy-rendering problems in jsdom.
