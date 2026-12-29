---
source: src/modules/users/composables/use-user-summary.ts
source_sha256: 3f2a619bd0897ccc8ca002bb8b22a455275035886eb936c0841521470e26b729
context_sha256: 6fc97ba1ac8a8a620e09a8216740fbfa8c15af37c6944c70b62cdeee395b0950
generated_at: 2026-12-29T06:10:22.774535+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/users/composables/use-user-summary.ts

## Purpose
Provides the four read-only labels that both user pages (`UserTarget.vue` and `UserEdit.vue`) show about the routed user: hero heading, hero subheading, role chip and status chip. They are pure `computed`s over an already-loaded user. Each page keeps its own store read, and only the wording lives here.

## Key elements
- `useUserSummary(user, id, fallbackTitleKey)`: the composable's only export. It takes:
  - `user`: a `Ref<User | undefined>`, which is `undefined` while loading.
  - `id`: a getter for the route id. A getter is used so a destructured prop stays reactive.
  - `fallbackTitleKey`: the translation key of the page's own title.
- It returns `{ heroTitle, heroDescription, userRole, userStatus }`:
  - `heroTitle`: the username, else the route id (while loading), else the translated fallback page title.
  - `heroDescription`: the email, passed through `formatText` so unknown values show the empty-value glyph.
  - `userRole`: the role's own name via `formatText`. It is not translated.
  - `userStatus`: the localized enabled/disabled label via `formatFlag`, or the empty-value glyph while the user is unknown. For a user with `deletedAt` set, it shows "deleted" if `active` is true, and "deleted · disabled" otherwise.

## Relationships
- `src/modules/users/views/UserTarget.vue` and `src/modules/users/views/UserEdit.vue` are the two consumers. Each passes its own loaded user, route id and fallback title key.
- It uses `useI18n` from `vue-i18n` for `t`.
- It uses `formatText` and `formatFlag` from `@/infrastructure/utils/formatters.ts` for empty-value handling.
- It uses the `User` type from `@types`.
- `src/modules/users/index.ts` is a graph neighbor. Nothing in this file shows how the two relate.

## Notes
- The role is deliberately left untranslated. Roles are data in shared files that a fork may change, and only the rules define what each role may do.
- Deleted accounts need their own branch because `active` alone cannot distinguish "enabled" from "deleted".
- The combined "deleted · disabled" string is built by hand, with an `eslint-disable` for `no-restricted-syntax`. The comment there says it is two status labels side by side, not a sentence.
