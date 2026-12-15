---
source: src/modules/account/tests/two-factor-view.spec.ts
generated_at: 2026-12-14T10:31:38.161887+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/account/tests/two-factor-view.spec.ts

## Purpose
Component-level test suite that mounts the real `ProfileTwoFactor.vue` (and its `TwoFactorEnroll.vue` child) to verify the "never park a secret in a store" rule. The TOTP secret and one-time backup codes must render from a component-local ref fed by the setup/confirm/regenerate call's own response, not from `useAccountTwoFactorStore()` (which `two-factor-store.spec.ts` pins as holding neither field).

## Key elements
- **`wireModulesIntoCore()`**: called at module load to wire the modules into core before mounting.
- **Mocks**:
  - `src/ui/dialog.ts` (imported as `@/ui/dialog.ts`): `useDialogStore().confirm` always resolves `true`, so re-enroll/regenerate confirmations pass without mounting `DialogHost.vue`.
  - `copySpy`, `saveSpy`, `guardSpy` (via `vi.hoisted`): replace `useCopyToClipboard`, `saveDownload` and `useLeaveGuard` (the latter needs a router the suite doesn't mount).
  - `@/infrastructure/http`: `orvalMutator` is replaced by a function that looks up a canned answer in `responses` by `"METHOD /url"`. A value with a `__reject` key rejects with that plain object; anything else resolves through `parseOrvalFixture`.
- **`responses`**: per-test map of canned responses, set before each action.
- **`ARMED_TOTP`**: a method fixture with an `enrolledAt`, as `GET /account/2fa`'s `methods` requires.
- **`mountPanel(status)`**: creates a fresh Pinia, seeds `GET /account/2fa` and `GET /account` (via `accountView`), and mounts `ProfileTwoFactor` with the Vuetify and i18n plugins, attached to `document.body`.
- **`beforeEach`**: empties `document.body` and loads the `en` locale.
- **Test groups**:
  - *The TOTP secret*: the secret from the setup response shows up in the DOM; confirming the first factor reveals backup codes from the confirm response, and they are discarded after the "saved" checkbox and Continue.
  - *Regenerating backup codes*: the fresh codes from `POST /account/2fa/backup-codes` render after the code prompt.
  - *Replacing an armed method*: the button reads "Replace…" rather than "Add"; a canceled replace leaves the app listed as armed; the third test (an armed email method with `delivers: true`) is about not offering Replace on email. It is cut off in the visible content.

## Relationships
- `src/modules/account/components/ProfileTwoFactor.vue`: the component under test.
- `src/infrastructure/http/index.ts`: its `orvalMutator` export is mocked so no real HTTP occurs.
- `tests/support/unit/wire-modules.ts`: provides `wireModulesIntoCore`.
- `tests/support/unit/account-view.ts`: provides `accountView`, which builds the `GET /account` payload.
- `tests/support/unit/orval-fixture-schema.ts`: provides `parseOrvalFixture`, which validates canned responses against the generated API schema.
- `tests/support/unit/fixtures.ts`: imports `aProblem`.

## Notes
- Assertions read from `document.body`, not the wrapper, because Vuetify's `v-dialog` teleports its content there. The same approach is used in `webhook-create-view.spec.ts`.
- Tests are written as chained promises (`flushPromises().then(...)`) and return the promise.
- Tests locate elements through `data-test` attributes.
- A `submitPromptCode(...)` helper is called in the canceled-replace test. It is not defined in the visible portion of the file.
- The dialog-confirm mock follows the pattern in `user-target-view.spec.ts`.
