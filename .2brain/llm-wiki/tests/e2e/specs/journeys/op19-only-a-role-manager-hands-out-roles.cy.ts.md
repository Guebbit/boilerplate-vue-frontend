---
source: tests/e2e/specs/journeys/op19-only-a-role-manager-hands-out-roles.cy.ts
source_sha256: 18113adaaae79fa48b6ac2d04d66a4c7c2f8ab6b76ac1fc516338d3cc1483c7e
context_sha256: 09dc940c7d7b5244ee7c1f4f61dfb7c6b1209dd234a34015eb9bf3531c2539fe
generated_at: 2026-12-14T11:52:22.861065+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/e2e/specs/journeys/op19-only-a-role-manager-hands-out-roles.cy.ts

## Purpose
Cypress end-to-end journey "OP19" covering the rule that only a role manager (the administrator, who holds `assign:Role`) can grant or revoke staff roles, and that staff accounts can be changed only by a role manager. It requires the `account`, `users` and `webhooks` modules. The target account is the seeded `unverified` customer, and the grant is checked in the audit trail.

## Key elements
- `UserLike`, `AuditRowLike`: minimal local types for the user and audit-row fields the tests read.
- `grantRole(userId, role)`: visits the user page, opens the access dialog, picks a role, confirms, and waits for the `assign-role` POST, whatever its answer.
- `roleIs(userId, role)`: asserts through the API, as admin, that the user's role equals `role`. Use `undefined` for a plain customer.
- `roleRefusedByHand(userId, role, as)`: logs in a device as the given role, POSTs `/users/:id/assign-role`, expects `403`, then checks the account is still a customer.
- `noRoleOffered(userId, role)`: the moderator's view. The access dialog opens with its role picker disabled (`v-input--disabled`), then the dialog is cancelled and a hand-made request is refused.
- `noDoorOffered(userId, role, as)`: the support view. The edit door is present, `user-manage-access` is absent, and a hand-made request is refused.
- Tests, in `describe('OP19 · Nobody hands out more than they hold')`:
  1. The moderator and support are refused. The admin promotes `unverified` to manager. Until an authenticator app is enrolled, the promoted user sees `staff-enrollment-banner` and no `admin-menu`. After enrolment, the manager menu includes `/en/webhooks/subscriptions` but not `/en/users`. An `access.role.assigned` audit row with `actorRole` `admin` is awaited.
  2. A moderator cannot demote an administrator. No edit or access doors are shown, `revoke-role` returns `403`, and the admin role is unchanged.
  3. Only a role manager changes a staff account:
     - Support's `PATCH` on a manager and on the operator gets `403` `ROLE_MANAGEMENT_REQUIRED`, and the manager's phone is unchanged.
     - The moderator's `deactivate` on the manager gets the same refusal, and the manager stays active.
     - The moderator can create a customer, with no role field offered.
     - The admin can edit the manager's phone.
     - Audit rows with `security.forbidden`, `reason: role_protected` and actor roles `support` and `moderator` are awaited.

## Relationships
- `tests/support/e2e/steps.ts`: provides `adminMenuLinks`, `eventually` (polls the audit list until a predicate holds) and `refusedWith` (asserts a status and error code for a device request).
- `tests/support/e2e/harness.ts`: provides `loginDevice` and `requestAsDevice`, used to make direct API calls as a seeded role, bypassing the UI.
- `tests/support/e2e/security-steps.ts`: provides `enrolAuthenticatorApp`, used to arm the promoted manager.
- `tests/support/scenario-description.ts`: provides the `E2ERole` type for the `as` parameters.

## Notes
- Custom Cypress commands such as `cy.restore`, `cy.loginAs`, `cy.switchUser`, `cy.accountInRole`, `cy.apiAs`, `cy.pickOption` and `cy.step` are used but defined elsewhere.
- `beforeEach` visits `/en`, restores the seeded state with `cy.restore()`, then visits `/en` again.
- The audit assertions poll through `eventually`, so they tolerate audit rows that are written late.
- The third test is not separated from the second by a blank line. This is cosmetic.
