---
source: src/modules/users/tests/user-edit-view.spec.ts
source_sha256: a7dbd0d7f81edc9e340179071ae859ef68766154381ae7464b6d39efda4a9b6b
context_sha256: accad2779842dff10b38e38c71723b02cda8ada0216b3c169cc9c16f4478f1e5
generated_at: 2026-12-14T11:16:11.775906+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/users/tests/user-edit-view.spec.ts

## Purpose
Vitest suite that mounts the real admin `UserEdit` page against a real memory-history router and a mocked HTTP transport. It checks that the role is never part of the profile `PATCH`. A role change goes to its own endpoint only after the admin confirms, and a deactivation goes through a similar confirm gate. `UserAccessDialog` is stubbed here, and its own picker and confirm behaviour is tested in `user-access-dialog.spec.ts`.

## Key elements
- `wireModulesIntoCore()`: called at module load to register the modules with the core.
- `vi.mock('@/infrastructure/http')`: replaces the module with a bare `orvalMutator` mock.
- `router`: a memory-history router with `/:locale` mounting `collectModuleRoutes(enabledModules)` as children.
- `LOADED_USER` / `USER_WITH_CONTACT`: the fixture users. `LOADED_USER` is `u1`/`ada`, role `customer`, with `ALL_USER_ACTIONS`. `USER_WITH_CONTACT` adds phone, website and locale.
- `loadedUser`: a mutable variable that selects which record `GET` returns. It is reset in `beforeEach`.
- `mockTransport()`: makes `orvalMutator` answer every call through `parseOrvalFixture` with `loadedUser`. `DELETE` gets no body.
- `lastPatchBody()`: returns the body of the first recorded `PATCH` call, or `undefined` if there was none.
- `mountPage()`: mounts `UserEdit` with `props: { id: 'u1' }`, the router, vuetify and i18n plugins, and `UserAccessDialog` stubbed.
- `beforeEach`: sets up a fresh Pinia, clears mocks, and gives the session store `grantableRoles` of `customer`, `manager` and `admin`. It then loads the `en` locale and navigates to `/en/users/u1/edit`.
- Visible test cases:
  - An unrelated field change sends only `{ username: 'ada2' }`, with no role and no dialog.
  - `phone`, `website` and `locale` are omitted from the PATCH when the record has none set.
  - Clearing phone or website sends `null`.
  - Clearing locale sends `null`.
  - A role change opens the dialog with `skipPicker: true` and `chosenRole`, and sends nothing until confirmed. After `confirm`, a role-only save makes no PATCH and exactly one POST to `/users/u1/assign-role`.
  - A profile edit plus a cleared role, once confirmed with `{ role: null }`, produces `PATCH /users/u1` followed by `POST /users/u1/revoke-role`.
  - Canceling the confirm dialog sends nothing. The file shown cuts off during this test.

## Relationships
- `src/modules/users/views/UserEdit.vue`: the component under test.
- `src/modules/users/components/UserAccessDialog.vue`: stubbed. The tests find it to read its `target` and `options` props and to emit `confirm`.
- `src/infrastructure/http/index.ts`: its `orvalMutator` is mocked, and every request assertion reads that mock's calls.
- `tests/support/unit/wire-modules.ts`: provides `wireModulesIntoCore`.
- `tests/support/unit/mounted-vm.ts`: provides `emitOn` and `nextRenderTick`, used to drive `VSelect` and the dialog.
- `tests/support/unit/fixtures-users.ts`: provides `aUser`, `ALL_USER_ACTIONS`, `NO_USER_ACTIONS` and `userActionsOf`.
- `tests/support/unit/fixtures.ts`: provides `aProblem`.
- `tests/support/unit/orval-fixture-schema.ts`: provides `parseOrvalFixture`, which builds the mocked responses. It also provides `contractRequest`, which validates sent bodies against `@api/schemas` (`UpdateUserByIdBody`, `AssignUserRoleBody`).

## Notes
- `contractRequest` validates the PATCH body against a `strictObject` schema, so stray keys or empty strings fail. This guards against a bug that e2e caught: sending `''` for unset phone, website or locale returned a 422.
- A request is only compared against the baseline loaded record, so the PATCH contains only the changed fields.
- Tests emit `update:modelValue` directly on the `VSelect` found by `data-test`, because `setValue()` would need a real menu click.
- The tests are written as returned promise chains, with `flushPromises` between steps.
- The visible tests call `postsTo(...)`, which is not defined or imported in the shown part of the file. It is presumably defined further down.
- Several imports (`NO_USER_ACTIONS`, `userActionsOf`, `aProblem`, `useDialogStore`) are not used in the visible tests. They are presumably used in the rest of the file.
