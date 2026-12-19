---
source: src/modules/account/stores/profile.ts
source_sha256: e25b373a4a1cebf0c18cfce16f0088520d8449d86f681bdf90a6ef1d74be83d8
context_sha256: 4fc8b83037e1cefe781d1df4f2120269f89ab60662d4a613c77486ba13b0276d
generated_at: 2026-12-19T06:13:08.049367+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/account/stores/profile.ts

## Purpose
Pinia store (`useAccountProfileStore`, id `account-profile`) for the visitor's own editable account record. It wraps the toolkit's `useStructureRestApi` and funnels every operation on that record through the shared `selectedIdentifier`, `fetchTarget` and `updateTarget` primitives. Those operations are fetch/update, avatar upload and removal, password change, email verification and change, account deletion and data export. It is separate from the session store. The session store holds only the minimal viewer projection, and this store holds the whole `Account`.

## Key elements
- **`useAccountProfileStore`**: the only export, defined in Composition API form.
- **`profile`**: the toolkit's `selectedRecord`, renamed. Only one record is ever held.
- **`resetAll`**: resets the cached record and clears the account's analytics-consent choice with `setAccountChoice(undefined)`.
- **`publishViewer(user, answer?)`**: copies `id`, `email`, `role`, `imageUrl` and `verified` (derived from `verifiedAt`) into the session store through `session.setViewer`. When `answer` is given, it also passes `abilities` and calls `credential.applyActivity(activity)`.
- **`fetchProfile(forced?, known?)`**:
  - Loads `GET /account`, or adopts an `AccountView` that a sign-in already returned.
  - Strips `abilities` and `activity` from the cached payload, because a `PUT` must never send them back.
  - Sets `selectedIdentifier`.
  - Applies the account's analytics consent to the Umami and Faro trackers.
  - Calls `publishViewer`.
  - Drops a late answer if the signed-in viewer changed while the request was in flight.
  - Afterwards calls `syncGuestAnalyticsConsent`.
- **`guestConsentSyncSettled`**: a ref set before the sync's own `PATCH`, so a later fetch can't retry it.
- **`refetchProfile`, `withFreshProfile`, `refetchProfileIfSignedIn`**: helpers that force a reload after a write. The last one is a no-op when signed out.
- **`updateLoadingKey`**: picks the loading/mutation bucket `['avatar-upload']`, `['avatar-remove']` or `['save']`.
- **`ProfileWrite` type and `optimisticPatch`**: the shape of a profile write, which allows `null` to clear `imageUrl`, `locale`, `phone` and `website`. `optimisticPatch` builds the local cache patch from the sent fields, minus any that carry `null`.

The rest of the file is not covered here. It imports the API functions for update, multipart update, email change, password change, deletion, restore and export, plus `omitNulls` and `uploadThenClear`.

## Relationships
- **`src/modules/account/stores/credential.ts`**: `useCredentialStore` receives the idle-clock activity from profile answers through `applyActivity`, and also handles the session's end.
- **`src/modules/account/stores/auth.ts`**: named in the file as the owner of establishing and ending a session, which this store deliberately does not do. A sign-in can pass its `AccountView` into `fetchProfile` to avoid a second request.
- The Profile* components, `index.ts` and the tests are neighbors in the graph. This part of the file shows no direct interaction with them.

## Notes
- `fetchProfile` calls `syncGuestAnalyticsConsent` outside the `fetchTarget` callback on purpose. That function may call `updateProfile`, which calls `fetchProfile` again, and nesting the two would re-enter `fetchTarget`'s own loading state.
- Write wrappers refetch the profile because an `/account` sub-action drops the stored ETag, and the following consent `PATCH` would otherwise go out without `If-Match`.
- Removing the avatar sends `imageUrl: null`, because the contract's `minLength: 1` rejects `''`.
- The device-session list and the address book are intentionally not in this store.
