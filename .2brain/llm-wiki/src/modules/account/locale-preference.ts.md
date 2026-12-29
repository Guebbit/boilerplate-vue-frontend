---
source: src/modules/account/locale-preference.ts
source_sha256: d4362c37befa2bbb1f683d203580fe37cd1502a4100fb7d3682631d00528deb0
context_sha256: edb2a3f3b64034d7b3ce268dfa7b87bca0bf3970a98e9b3837e07ace95214ae5
generated_at: 2026-12-29T05:58:08.465861+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/account/locale-preference.ts

## Purpose
Saves a signed-in visitor's chosen language to their account, so the preference outlives the tab. It is best-effort and fire-and-forget. Guests are a no-op, since their locale lives only in the URL (`/:locale/...`). Write failures are silent.

## Key elements
- `persistLocalePreference(locale: string): Promise<void>` is the only export. Its steps:
  - Returns immediately if `session.isAuth` is false. The check lives here because it is a rule about the preference, and it avoids an anonymous `PATCH /account` that would get a 401.
  - Records the current `session.viewer?.id`.
  - Calls `forgetEtag('/account')`, then `apiUpdateAccount({ locale })`.
  - Never rejects. A failed write resolves to `undefined`.
  - After a successful write, it does nothing if the viewer has changed. Otherwise, if `useAccountProfileStore().profile` is loaded, it calls `fetchProfile(true)`. A failure of that re-read is logged with `warn('the profile was not read again', error)`.

## Relationships
- `stores/profile.ts`: `useAccountProfileStore` supplies `profile` and `fetchProfile(true)`. The profile is re-read after the save so a later read does not show the new locale as an unsaved change.
- `utils/logger.ts`: `warn` reports a failed profile re-read.
- `@api` (`updateAccount`), `infrastructure/session.ts` (`useSessionStore`) and `infrastructure/http/etag.ts` (`forgetEtag`) are used for the write, the auth and viewer checks, and clearing the cached ETag.
- `tests/locale-preference-etag.spec.ts` and `tests/profile-stale-record.spec.ts` are the specs for the ETag handling and the profile re-read.
- `module.ts` is a neighbor in the account module. The file content doesn't show how the two interact.

## Notes
- It sends no `If-Match`. The latest pick should win, and a stale tag would have the write refused silently. The cached ETag for `/account` is dropped before the write for the same reason.
- It uses `PATCH` with `{ locale }` alone. A `PUT` would clear every omitted field.
- Callers are expected not to await it.
- The viewer-id comparison stops the re-read from running if the session changed while the write was in flight.
