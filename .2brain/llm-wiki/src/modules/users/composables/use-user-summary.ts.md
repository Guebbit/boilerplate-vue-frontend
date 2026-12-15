---
source: src/modules/users/composables/use-user-summary.ts
generated_at: 2026-12-14T11:12:24.166957+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/users/composables/use-user-summary.ts

## Purpose
Provides the four read-only labels that both user pages (`UserTarget.vue` and `UserEdit.vue`) show about the routed user: hero heading, hero subheading, role chip and status chip. Each page keeps its own store read, and only the wording logic lives here so it is defined once.

## Key elements
- `useUserSummary(user, id, fallbackTitleKey)`: composable that returns `{ heroTitle, heroDescription, userRole, userStatus }`, all `computed` refs.
  - `user`: `Ref<User | undefined>`, which is `undefined` while the user loads.
  - `id`: getter for the route id. It is a getter so a destructured prop stays reactive.
  - `fallbackTitleKey`: translation key of the page's own title, used as the heading's last resort.
- `heroTitle`: the username, then the route id (while loading), then `t(fallbackTitleKey)`.
- `heroDescription`: the user's email via `formatText`, which gives the empty-value glyph when unknown.
- `userRole`: the user's role via `formatText`, shown untranslated.
- `userStatus`: `formatFlag(user.active, t('generic.enabled'), t('generic.disabled'))`, localized, or the empty-value glyph while unknown.

## Relationships
- `src/modules/users/views/UserTarget.vue` and `src/modules/users/views/UserEdit.vue`: the two pages this composable is written for. They pass in their loaded user, the route id and their own title key.
- `src/modules/users/index.ts`: listed as a graph neighbor of this file. The file's content shows no interaction with it.

## Notes
- Role names are deliberately not translated. Roles are data a deployment may add to, and only the rules define what each one may do.
- The composable takes no store input. Callers supply the user ref.
- External dependencies: `useI18n` from `vue-i18n`, the `User` type from `@types`, and `formatFlag` / `formatText` from `@/infrastructure/utils/formatters.ts`.
