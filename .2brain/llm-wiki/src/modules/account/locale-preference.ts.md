---
source: src/modules/account/locale-preference.ts
generated_at: 2026-12-14T10:12:46.265244+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/account/locale-preference.ts

## Purpose
Saves a signed-in visitor's chosen language to their account. It is best-effort and fire-and-forget: a guest is a no-op, and a failed write is silent. A guest's choice lives only in the URL (`/:locale/...`), so the account record is the one place a preference outlives the tab.

## Key elements
- `persistLocalePreference(locale: string): Promise<void>` is the only export.
  - If `useSessionStore().isAuth` is true, it calls `updateAccount({ locale })` (imported from `@api` as `apiUpdateAccount`). Both success and failure resolve to `undefined`.
  - Otherwise it returns `Promise.resolve()` without making a request.
  - The promise never rejects.

## Relationships
- Neighbor `src/modules/account/module.ts` is in the same module. This file does not show how the two interact.
- Outside the graph neighbors, it imports `updateAccount` from `@api` for the account write. It also imports `useSessionStore` from `@/infrastructure/session.ts` and reads only `isAuth`.

## Notes
- The `isAuth` check lives here rather than at call sites. It is a rule about the preference, and a caller that skipped it would send an anonymous `PATCH /account` and get a 401.
- Callers are expected to fire it without awaiting.
- Failures are swallowed deliberately, with no toast. The stored preference stays stale until the next language switch.
- The write sends `{ locale }` alone. The code comment says this is a PATCH rather than a PUT, because a PUT would clear every omitted field.
