---
source: src/modules/account/tests/profile-page.spec.ts
source_sha256: c129074e1a944b132ccecd5ffff2aaa9b71d10487c997fc37c31da0986483130
context_sha256: d3c89884ad2a25b4ea838d7ebb7981d0993490588f4120ccc32e0540eaee1137
generated_at: 2026-12-14T10:26:53.675868+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/account/tests/profile-page.spec.ts

## Purpose
Vitest spec that mounts the real `Profile.vue` page to test the record-edit form it owns directly: what an ordinary save sends over `PATCH /account` and, deliberately, what it omits. Sibling panels (`ProfileAvatar`, `ProfileSessions`, etc.) are stubbed because each fetches its own data and has its own test file.

## Key elements
- **`guard`** (`vi.hoisted`) and the mocked `src/ui/composables/use-leave-guard.ts`: captures the `isDirty` ref the page passes to `useLeaveGuard`. `markSaved` is a no-op.
- **`router`**: a memory-history router built from `collectModuleRoutes(enabledModules)` under `/:locale`, so child panels can resolve links.
- **`USER`**: representative `GET /account` record (`ada`, customer, `analyticsConsent: false`).
- **`responses`**: per-test map of `"METHOD /url"` to response body. It is reset in `beforeEach`. The mocked `orvalMutator` looks up its response here and passes it through `parseOrvalFixture`. `PATCH /account` echoes this map's value, not the request body.
- **`lastAccountPatch()`**: the most recent `PATCH /account` call's raw config, taken before axios serialization.
- **`callsTo(method, url)`**: filters `orvalMutator` calls for one endpoint.
- **`calledCancelPendingEmail()`**: true if `DELETE /account/email-change` was called.
- **`mountProfile(contributions)`**: mounts `Profile` with the router, vuetify and i18n plugins. It provides `SLOTS_KEY` with a `profile-sections` slot and stubs all nine sibling panels.
- **`beforeEach`**: creates a fresh Pinia, clears mocks, seeds `responses`, loads the `en` locale, then navigates to `/en/profile`.
- **`describe('the GDPR analytics-consent switch')`**:
  - Flipping the switch sends `analyticsConsent: true`, validated against `schemas.UpdateAccountBody`.
  - An untouched switch leaves `analyticsConsent` out of the serialized PATCH body.
  - Flipping the switch back to the loaded value leaves the submit button disabled (not dirty).
- **`describe('the email field, and a pending change')`**:
  - An ordinary save omits `email` from the PATCH body.
  - A change request goes to `POST /account/email-change`, validated against `schemas.RequestEmailChangeBody`, with no PATCH.
  - A 409 `EMAIL_ALREADY_USED` problem is shown inline in `[data-test=pending-email-error]`.
  - The pending-email notice is hidden when no change is parked.
  - It shows the parked address when one is, and resend calls only `POST /account/email-change/resend`.
  - A further test covers the resend button locking and counting down `resendAfter` under fake timers. The visible excerpt ends mid-test.

## Relationships
- **`src/modules/account/views/Profile.vue`**: the component under test.
- **`src/infrastructure/http/index.ts`**: its `orvalMutator` is replaced with a mock. Tests assert on its call log.
- **`tests/support/unit/wire-modules.ts`**: `wireModulesIntoCore()` is called at module load to register the modules.
- **`tests/support/unit/orval-fixture-schema.ts`**: `parseOrvalFixture` shapes mocked responses. `contractRequest` validates request bodies against the generated `@api/schemas`.
- **`tests/support/unit/fixtures.ts`**: `aProblem` builds the rejected 409 error.
- **`tests/support/unit/account-view.ts`**: `accountView` builds the `GET /account` and `POST /account/email-change` responses.
- **`tests/support/stub.ts`**: `asStub` is imported, but no use is visible in the excerpt.

## Notes
- Absence is asserted with `JSON.stringify(patch.data)` rather than `in`. The store always builds the key as `undefined`, and only serialization drops it. This mirrors the "leave alone" PATCH semantics.
- Tests are written as promise chains that return `flushPromises()`, not `async/await`.
- Imports `useSessionStore`, `SessionViewer`, `useNotificationsStore` and `loadLocale`. Only `loadLocale` is visibly used in the excerpt.
- The resend test comment says a cancel or a fresh request would mail the old address again, so the test requires resend to hit only its own endpoint.
