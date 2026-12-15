---
source: src/modules/users/views/UserTarget.vue
source_sha256: be64603dc7b69001e6ad635e2010e43cdaa74dadd3b0a42435406ff075eadb90
context_sha256: 93e8396344780f5a7e9ca46773fa6a91528de84de3dbe7b4fdb19b0b4f3051f1
generated_at: 2026-12-14T11:17:57.709935+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/users/views/UserTarget.vue

## Purpose
Read-only user detail page. It loads one user by route `id` and shows the user's identity fields, role, status and timestamps. It also offers a "Manage access" shortcut that opens `UserAccessDialog`, so role and active status can be changed without the full edit form. Controls are driven by the row's server-provided `actions` for the current caller. There is deliberately no staff control for a password or second factor.

## Key elements
- **Named script block**: `export default { name: 'UserTargetPage' }` gives the SFC a stable name, because `<script setup>` cannot declare one.
- **`id` prop** (optional string): the route user id. `watchUser(() => id, { onError: onMissingRecord })` selects and refetches the user whenever it changes.
- **`currentUser`**: from `storeToRefs(useUsersStore())`. It is the user being displayed.
- **`useUserSummary(currentUser, () => id, 'user-target-page.page-title')`**: supplies `heroTitle`, `heroDescription`, `userRole` and `userStatus`.
- **`onMissingRecord`** (`useMissingRecord()`): on a 404 or 403 for the routed record, it shows the Error page instead of leaving placeholders.
- **`auditLogTo`**: a computed link to the `AuditLog` route, with `target` set to the current user id. It is built with `linkIfRouted`, so it is `undefined` when the build has no `admin` module, and the history button is then hidden. The history button is also gated by `session.can('read', 'AuditLog')`.
- **`useUserAccessDialog()`**: provides the dialog's open state, target, options, `request`, `confirm` and `cancel`.
- **`handleManageAccess`**: calls `requestAccessChange` with the current user's id, name, role, active and actions. If the dialog is accepted, it clears the inline error and calls `applyAccessChange(target.id, result)`. On success it toasts `user-target-page.success-access-update`. On failure it calls `reportAccessError`.
- **`useBlockingError()`**: `accessError`, `reportAccessError` and `clearAccessError`. A failed access change is shown inline, not as a toast.
- **`analyticsConsentText`**: a computed answer (yes/no), with the date appended when `analyticsConsentAt` exists. It is `undefined` if the user has never answered, which hides the tile.
- **`asideFields`**: `DetailFieldRow[]` with created-at and updated-at, formatted with `formatDateTime`, for the aside summary card.
- **Template**: wraps everything in `#user-target` inside `ItemDetailLayout` (accent `secondary`).
  - `#hero` slot: `ItemDetailHero`.
  - `#stats` slot: `CardMaterialStat` tiles for email, role and active status.
  - Main `CardDetail` with `ItemDetailField` rows: id, username, email, role chip, status chip, updated-at, then conditional rows.
  - Conditional rows (each has a `data-test` attribute): verified (`user-verified`), locale (`user-locale`, via `languageLabel`), erases-on (`user-erases-on`, via `formatDeadline` on `purgeAt`), and a row that starts with `twoFactorEnabledAt`.

## Relationships
- `src/modules/users/store.ts`: `useUsersStore` provides `watchUser`, `currentUser` and `applyAccessChange`.
- `src/modules/users/composables/use-user-summary.ts`: supplies the hero and chip labels.
- `src/modules/users/composables/use-user-access-dialog.ts`: promise-based dialog state that `handleManageAccess` awaits.
- `src/modules/users/components/UserAccessDialog.vue`: the confirmation dialog for role and active changes. The page binds it to the composable's state.
- `src/infrastructure/utils/logger.ts`: listed as a graph neighbor. No use of it is visible in the shown portion of the file.
- `src/modules/users/tests/user-target-view.spec.ts` and `user-view.spec.ts`: tests that cover this view.
- The file also uses the session store, `useNotificationsStore` from `@guebbit/vue-toolkit`, `vue-router`, `vue-i18n`, and shared `@/ui` components (`ItemDetailLayout`, `CardDetail`, `ItemDetailField` and others).

## Notes
- The session's `can` check gates only the History button. Edit and access buttons are gated by the row's `actions`, so a button the backend would answer with 403 is not shown.
- `verifiedAt` is only rendered when `updatedAt` is present. The list's partial row has no `updatedAt`, and without the guard a verified user would briefly show "Not verified".
- `analyticsConsentAt` also changes on a refusal, so it is the date of the answer, not an "agreed on" date.
- `te` is called inside an arrow (`i18n.te(key)`) rather than destructured, because it is an unbound method.
- `handleManageAccess` is a no-op when no user is loaded. The comments say it sends only changed fields, since an unchanged `role` must never reach the role endpoint. That filtering is described in `UserAccessDialog.vue`.
