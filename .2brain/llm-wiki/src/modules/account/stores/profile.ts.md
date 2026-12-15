---
source: src/modules/account/stores/profile.ts
generated_at: 2026-12-14T10:15:35.680850+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/account/stores/profile.ts

## Purpose
Pinia store (`useAccountProfileStore`, id `account-profile`) that owns the visitor's own full `Account` record and every operation on it: fetch/update, avatar upload and removal, live password change, email verification and email change, account deletion/restore, and data export. It is built on the toolkit's `useStructureRestApi`, so all actions reuse the shared `selectedIdentifier`/`fetchTarget`/`updateTarget` primitives instead of duplicating request and cache logic. It is deliberately separate from the session store, which holds only the minimal viewer projection.

## Key elements
- **`useAccountProfileStore`**: the exported store (Composition API form).
- **`useStructureRestApi` slice**: `selectedRecord` is renamed `profile`; also exposes `selectedIdentifier`, `loading`, `isLoading`, `fetchAny`, `fetchTarget`, `updateTarget`, and `resetAll` (aliased `resetRecord`).
- **`resetAll`**: wraps the toolkit reset and also clears the account's analytics-consent choice (`setAccountChoice(undefined)`), so the banner goes back to following the guest cookie.
- **`publishViewer(user, answer?)`**: pushes `id`, `email`, `role`, `imageUrl` and `verified` (derived from `verifiedAt`) into the session store via `setViewer`, along with `abilities`. If `answer` is given it also applies `activity` through `credential.applyActivity`.
- **`fetchProfile(forced?, known?)`**:
  - Calls `apiGetAccount`, or adopts an already-known `AccountView` from a sign-in so no extra `GET /account` is made.
  - Drops a late answer if the signed-in viewer changed since the request went out.
  - Strips `abilities` and `activity` from the cached record.
  - Sets `selectedIdentifier`.
  - Applies analytics consent to Umami and Faro through the observability store.
  - Calls `publishViewer`.
  - Afterwards runs `syncGuestAnalyticsConsent`, outside `fetchTarget`'s callback.
- **`guestConsentSyncSettled`**: ref that guards the one-time sync of a guest's cookie consent onto the account.
- **`refetchProfile`, `withFreshProfile`, `refetchProfileIfSignedIn`**: helpers for forced reloads after writes. The last one only runs when `session.isAuth`.
- **`updateLoadingKey`**: module-level helper choosing the loading/mutation bucket: `['avatar-upload']`, `['avatar-remove']` (when `imageUrl` is `null`), or `['save']`.
- **`ProfileWrite`** type and **`optimisticPatch`**: the shape of a profile write (it allows `null` for clearing `imageUrl`, `locale`, `phone`, `website`) and the local cache patch built from it, with `null` fields dropped.
- Many `@api` functions are imported for account, email, password, deletion and export operations. Their wrapper actions are not visible in the part of the file shown here.

## Relationships
- **`src/modules/account/stores/credential.ts`**: `useCredentialStore` receives the activity clock from profile answers via `applyActivity`; the store's comments also name it as owning the session's end.
- **`src/modules/account/stores/auth.ts`**: referenced in comments as the owner of establishing and ending a session, which this store does not do. A sign-in can hand its `AccountView` to `fetchProfile` as `known`.
- **Neighbor components and composables**: the Profile* components (About, Avatar, DeleteAccount, ExportData, PasswordChange) match this store's operations. The specs `auth-session.spec.ts`, `confirm-once.spec.ts` and `account-export-download-view.spec.ts` are neighbors. The visible code does not show how any of these interact with the store.

## Notes
- The store also writes the viewer and token state to the session store (`@/infrastructure/session.ts`) and updates the analytics-consent and observability stores on each fetch. These are infrastructure imports, not graph neighbors.
- Consent trackers are re-evaluated on every fetch, and the store refetches after a consent toggle. This is how a withdrawal becomes a pause.
- `guestConsentSyncSettled` is set before the sync's `PATCH /account`, so a slow or non-updating response cannot cause a retry loop.
- The consent sync runs after `fetchTarget` settles because `updateProfile` calls back into `fetchProfile`. Nesting it would re-enter the loading state.
- A `PUT` must never send `abilities` or `activity`, which is why they are stripped from the cached record.
- `/account` sub-actions drop the held ETag, so the refetch before a consent `PATCH` keeps it from going out without `If-Match`.
- `''` is refused for the picture field (`minLength: 1`), so avatar removal uses `null`.
