---
source: src/modules/users/views/UserTarget.vue
source_sha256: 2345dd96b1627f49a01bd6b3215abc6b791bf4542df791e3fa3c1f0ded969b9a
context_sha256: 93e8396344780f5a7e9ca46773fa6a91528de84de3dbe7b4fdb19b0b4f3051f1
generated_at: 2026-12-29T06:11:35.295433+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/users/views/UserTarget.vue

## Purpose
Read-only user detail page. It loads one user by the route `id` and shows the user's identity, role, status and timestamps. It also offers a "Manage access" shortcut that opens `UserAccessDialog`, so staff can change a user's role or active status without opening the full edit form. Controls are driven by the row's server-supplied `actions`. There is deliberately no staff control for a user's password or second factor.

## Key elements
- **Named component block**: a plain `<script>` exports `name: 'UserTargetPage'`. This gives devtools and `<KeepAlive>` a stable name, because `<script setup>` can't declare one.
- **`id` prop**: optional route user id, passed to `watchUser(() => id, { onError: onMissingRecord })`. The result supplies `data` (`currentUser`), `error` and `refetch`.
- **`loadFailed`**: true only when the account never loaded and an error is present. A later failed read leaves the user already on screen.
- **`retryLoad`**: calls `userWatch.refetch()`. It is wired to the layout's `@retry`.
- **`auditLogTo` / `personalTokensTo`**: links built with `linkIfRouted` to the `AuditLog` route (`target` query) and the `PersonalTokensAll` route (`owner` query). Each is `undefined` when the route doesn't exist in the build, which hides the corresponding button.
- **`useUserSummary(...)`**: provides `heroTitle`, `heroDescription`, `userRole` and `userStatus`, using the title key `user-target-page.page-title`.
- **`handleManageAccess`**: does nothing if no user is loaded. Otherwise it awaits `requestAccessChange({ id, name, role, active, actions })`. If the dialog is confirmed, it clears the inline error and calls `applyAccessChange(id, result)`. On success it shows a toast (`success-access-update`). On failure it calls `reportAccessError`.
- **`useUserAccessDialog()`**: supplies the dialog's open state, target, options and `request`/`confirm`/`cancel`.
- **`useBlockingError()`**: supplies `accessError`, `reportAccessError` and `clearAccessError`. A failed access change is shown inline, not as a toast.
- **`usePageGone()`**: when the page has already been left, the error toast names the action using `error-access`.
- **`analyticsConsentText`**: shows the consent answer, with the date when `analyticsConsentAt` exists. It is `undefined` when the user has never answered, which hides the tile.
- **`asideFields`**: `DetailFieldRow[]` with created-at and updated-at, formatted with `formatDateTime`.
- **Template**: `ItemDetailLayout` (accent `secondary`, `failed`, `retry`) with these slots:
  - A hero slot containing `ItemDetailHero`.
  - A stats slot with `CardMaterialStat` tiles for email, role and active status.
  - A `CardDetail` of `ItemDetailField`s for id, username, email, role chip, status chip and updated-at, plus a verified field. The verified field renders only when `updatedAt` is present.
  - The template is cut off in the source I was given, so I can't describe the rest of it.

## Relationships
- `../store` (`useUsersStore`): provides `watchUser` for loading and `applyAccessChange` for writing role/active changes.
- `../composables/use-user-access-dialog.ts`: dialog state and the promise-based `request()` flow.
- `../composables/use-user-summary.ts`: hero text and role/status labels.
- `../components/UserAccessDialog.vue`: imported here as the access-change dialog.
- `@/infrastructure/session.ts` (`useSessionStore`): the session is used for the `meta.can` rule that gates the "History" button (`read:AuditLog`).
- `src/infrastructure/utils/logger.ts` is listed as a graph neighbor, but the visible portion of the file doesn't use it.
- Tests: `tests/user-target-view.spec.ts` and `tests/user-view.spec.ts` are related spec files.
- Shared helpers: `use-missing-record`, `use-blocking-error` and `use-page-gone` from `@/infrastructure/utils`.
- Shared UI pieces: `ItemDetailLayout`, `ItemDetailHero`, `CardDetail`, `CardMaterialStat`, `ItemDetailField`, `InlineErrorAlert` and `RecordAsideCard`.
- Toasts come from `useNotificationsStore` in `@guebbit/vue-toolkit`.

## Notes
- Edit and access buttons are gated by the row's `actions` (the server's per-caller answer). Only "History" uses the session's `can` check.
- The `admin` module isn't a declared `dependsOn` of this module, so the history link is guarded with `hasRoute`-style logic (`linkIfRouted`) rather than assumed.
- A 404 or 403 on the routed record goes to the Error page through `useMissingRecord`, not to a page left on placeholders.
- The user is read by id, not through the store's selection, because a failed read drops the selection.
- `analyticsConsentAt` also changes on a refusal, so it is shown as the date of the answer, not as "agreed on".
- A user from the list is a partial row with no `updatedAt`. The verified field is hidden in that case so a verified user doesn't briefly show "Not verified".
- `useI18n()` is held as `i18n` and `te` is read from it inside an arrow, never destructured, to avoid an unbound method.
