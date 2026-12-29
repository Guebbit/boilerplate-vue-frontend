---
source: src/modules/users/schemas.ts
source_sha256: 45053cbdb675f11c5ab5a8dfaf47ed4513b7fa09bf3dda1fdda223b212845553
context_sha256: aefbd56ade870f9afd06c6e7204c60f8ba216896956c56370b613324782d912a
generated_at: 2026-12-29T06:10:30.189906+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/users/schemas.ts

## Purpose
Defines the Zod validation schemas for the user forms (create and edit). Error messages are thunks (`error: () => translate(...)`), so they resolve through i18n at parse time. Changing the locale therefore takes effect without rebuilding the schemas. Length bounds and the website pattern come from the generated API contract (`@api/schemas`).

## Key elements
- `usersSchema` (exported): Zod object for a whole user form.
  - `email` and `username` are required.
  - `id`, `imageUrl`, `role`, `active`, `createdAt` and `updatedAt` are `nullish`.
  - `phone` and `website` are optional.
  - `imageUrl` is `z.string().min(1).nullish()`. `null` clears the image, and `''` is not accepted.
- `usersPasswordSchema` (exported): string with min and max length taken from the contract (`signupBodyPasswordMin` and `signupBodyPasswordMax`). It has no composition rules.
- `usersEmailSchema` (internal): `z.email()` plus a max length (`createUserBodyEmailMax`).
- `usersUsernameSchema` (internal): string with min length (`signupBodyUsernameMin`) and max length (`createUserBodyUsernameMax`). A non-string input reports the `username-min` message.
- `usersWebsiteSchema` (internal): string that must be `''` or a valid URL matching `updateAccountBodyWebsiteRegExp` (http or https). It uses a single `refine` and reports `users-form.website-invalid`.

## Relationships
- Imports `translate` from `@/i18n` for all error messages. The message keys are in the `users-form.*` namespace.
- Imports length limits and the website regexp from `@api/schemas`, so the form rules follow the API contract.
- Neighbors:
  - `UserCreate.vue` and `UserEdit.vue` are the form views in the same module. By module convention they are the consumers of these schemas. The import itself is not visible in this file.
  - `index.ts` is the module entry. Whether it re-exports these schemas is not visible here.
  - `schemas.spec.ts`, `schemas.property.spec.ts` and `schemas-i18n.spec.ts` are the tests. They cover the schemas' behavior, property-based cases and translated messages.

## Notes
- The password schema deliberately has no composition rules (NIST SP 800-63B-4). Weak passwords are rejected by the server's breached-password check, which the client mirrors only as a non-blocking hint. That hint is not implemented in this file.
- Website uses a `refine` rather than a union so that errors come from `translate` and not from Zod's default English messages.
- An empty-string `website` is valid (a cleared field). `imageUrl` follows different rules: `null` clears it and `''` is rejected.
