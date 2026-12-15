---
source: src/modules/users/schemas.ts
source_sha256: aa6c464c27f26c710711504f4143709a012e71116898898d0b1715479baf70eb
context_sha256: aefbd56ade870f9afd06c6e7204c60f8ba216896956c56370b613324782d912a
generated_at: 2026-12-14T11:13:06.857645+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/users/schemas.ts

## Purpose
Defines the Zod validation schemas for the user forms (create/edit). Error messages are i18n thunks (`error: () => translate(...)`), so they resolve at parse time instead of at schema-definition time. Length limits come from the generated API contract in `@api/schemas`.

## Key elements
- `usersPasswordSchema` (exported): a string with min and max length from the API contract (`signupBodyPasswordMin` and `signupBodyPasswordMax`). It has no composition rules.
- `usersSchema` (exported): a `z.object` for a whole user form.
  - `email` and `username` are required.
  - `id`, `imageUrl`, `role`, `active`, `createdAt` and `updatedAt` are nullish.
  - `phone` and `website` are optional strings.
  - `imageUrl` is `z.string().min(1).nullish()`.
- `usersEmailSchema` (internal): `z.email()` with a max of `createUserBodyEmailMax`.
- `usersUsernameSchema` (internal): a string with a min of `signupBodyUsernameMin` and a max of `createUserBodyUsernameMax`.

## Relationships
- Imports `translate` from `@/i18n` for the error messages. It imports the length constants from `@api/schemas`.
- Consumers in the graph are `src/modules/users/index.ts` and the views `UserCreate.vue` and `UserEdit.vue`.
- Tests: `schemas.spec.ts` (behavior), `schemas.property.spec.ts` (property-based) and `schemas-i18n.spec.ts` (translated messages).

## Notes
- The password schema deliberately has no composition rules, following NIST SP 800-63B-4. Weak passwords are meant to be caught by the server's breached-password check, which the client mirrors as a non-blocking hint. That hint is not implemented in this file.
- `imageUrl`: `null` clears the image. `''` is rejected because the contract requires `minLength: 1`.
- The username minimum comes from the `signup` body constant, while the maximum and the email maximum come from the `createUser` body constants.
