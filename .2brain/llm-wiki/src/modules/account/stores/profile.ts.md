---
source: src/modules/account/stores/profile.ts
source_sha256: 06d7b011abf44ff281dfd017c7beb19e16bd7ccf4dc5edddb92e32d60af965d8
context_sha256: f4394faf3e5356705c730a09ac8bd8482b49f07c1a09a56eed2e5dff72608fc8
generated_at: 2026-12-29T05:59:40.954192+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/account/stores/profile.ts

## Purpose
Defines `useAccountProfileStore` (Pinia id `account-profile`), the store for the signed-in visitor's own editable `Account` record and every operation on it. It wraps the toolkit's `useStructureRestApi` and reuses its shared `selectedIdentifier`/`fetchTarget`/`updateTarget` primitives for the fetch, update, password, email, deletion and export actions. It is separate from the session store, which holds only the minimal viewer projection that the shell and route guards need.

## Key elements
- **`useAccountProfileStore`**: the exported Pinia setup store. It exposes `selectedRecord` renamed to `profile`, along with the loading state from `useStructureRestApi` (`loading`, `isLoading`).
- **`updateLoadingKey`** (module-private): picks the loading/mutation bucket for `updateProfile`. The buckets are `['avatar-upload']` when a file is given, `['avatar-remove']` when `imageUrl` is `null`, and `['save']` otherwise.
- **`publishViewer(user, answer?)`**: copies `id`, `email`, `role`, `imageUrl`, `verified` (derived from `verifiedAt`) and `unverifiedLockAt` into `session.setViewer`, along with `abilities`. When `answer` is present it also calls `credential.applyActivity`. A write's answer carries no lock date, so the lock date already held is kept.
- **`fetchProfile(forced?, known?, options?)`**: loads `GET /account`, or adopts an `AccountView` that a sign-in already returned. It does these things:
  - It drops a late answer if the signed-in viewer changed while the request was in flight.
  - It strips `abilities`, `activity` and `unverifiedLockAt` so the cached record stays a writable `Account`.
  - It sets `selectedIdentifier`.
  - It applies the account's analytics consent through `useAnalyticsConsentStore` (`setAccountChoice` and `syncTracker`).
  - It calls `publishViewer`.
- **`refetchProfile`**: forces a reload and discards the value.
- **`withFreshProfile(answer)`**: refetches, then passes the write's answer through. It exists because an `/account` sub-action drops the held ETag, so a following consent `PATCH` would otherwise go out without `If-Match`.
- **`refetchProfileIfSignedIn`**: refetches only when `session.isAuth`. Public email links may be followed by a visitor with no session.
- **`ProfileWrite`** (type) and **`optimisticPatch`**: the write payload type, which allows `null` to clear `locale`, `phone`, `website` and `imageUrl`. `optimisticPatch` removes those nulls (via `omitNulls`) before merging into the local cache.
- **`updateProfile`**: sends `PATCH /account`. A PATCH merges, so omitted fields stay as they are. It carries no `password`, role, account state or email. The visible file ends partway through this function's doc comment, so its body is not documented here.
- **API imports**: the file imports wrappers from `@api` for the account's get, update (including multipart), delete and restore, email change/verify/undo/resend/cancel, password change, and data export request/get/download. They are presumably used by the store's actions further down.

## Relationships
- **`@/infrastructure/session.ts`** (`useSessionStore`): this store writes the viewer, abilities and auth state through `setViewer` and reads `viewer` and `isAuth`.
- **`./credential.ts`** (`useCredentialStore`): receives the activity clock via `applyActivity`.
- **Account components** (`ProfileAbout`, `ProfileAvatar`, `ProfilePasswordChange`, `ProfileDeleteAccount`, `ProfileExportData`, `AppVerificationBanner`): these are neighbors in the graph and are presumably the UI consumers of this store's actions. The visible code does not show them.
- **`auth.ts`**: the doc comment says session establishment and ending live in `useAccountAuthStore`, not here. A sign-in can hand its `AccountView` to `fetchProfile` as `known`.
- **`sessions.ts` and the `addresses` module's store**: the doc comment names these as owners of the device-session list and the address book, so they are deliberately not part of this store.
- **`deletion-restore.ts`, `two-factor.ts`, `oauth-links.ts`, `consent-preference.ts`, `locale-preference.ts`, `use-post-login-redirect.ts` and `index.ts`**: these are graph neighbors. The visible portion shows no direct interaction.
- **`@/infrastructure/analytics-consent.ts`**: fetching the profile pushes the account's analytics consent choice into it.

## Notes
- Self-service updates use `PATCH /account`, not `PATCH /users/{id}`. The users routes sit behind the admin guard, and using them returned 403 for non-admins.
- Changing the email is a separate flow starting at `requestEmailChange`, not a field on `updateProfile`. Changing the password is `changePassword`, which proves the current password.
- `fetchProfile` runs again after a consent toggle in `updateProfile`. This is how withdrawing consent pauses the trackers.
- `imageUrl: null` means avatar removal, because the contract's `minLength: 1` refuses `''`.
- The store never sends the view-only members (`abilities`, `activity`, `unverifiedLockAt`) back in a write.
