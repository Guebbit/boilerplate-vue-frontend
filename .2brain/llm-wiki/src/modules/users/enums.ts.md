---
source: src/modules/users/enums.ts
source_sha256: a22e820b6698871d16a2f5b5d23131ed4c2fa9e2aad0cdd95fcf188b8654781e
context_sha256: be719de1f6c0c65a06a0a0208dc8c4d808430c0074971114eee8dcb6718d6c87
generated_at: 2026-12-14T11:12:27.854149+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/users/enums.ts

## Purpose
Re-exports two runtime enum constants from the generated API (`@api`) for the users module. `.vue` files may not import `@api` directly, so templates that branch on these enums get them through this file and the module barrel instead.

## Key elements
- `DeletedFilter`: enum re-exported from `@api`.
- `UserSortItem`: enum re-exported from `@api`. These are the server-side sort tokens that define which columns the users table may sort by.

## Relationships
- `src/modules/users/index.ts`: the barrel publishes these enums, so sibling code reads them from `@/modules/users`.
- `src/modules/users/views/UsersList.vue`: a consumer of these enums. It is a `.vue` file and cannot import `@api` itself. The file's doc comment says the enums are for templates to branch on, and the view is the likely user. I can't confirm from this file alone which enums it uses.

## Notes
- This is a pure re-export with no logic. The enums themselves are defined in the generated API, so changes belong there.
- Enums are re-exported one at a time by name, so a new enum has to be added to this export list explicitly.
