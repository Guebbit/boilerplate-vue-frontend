---
source: src/modules/account/locale-preference.ts
source_sha256: 8d9904e2b7f5d5d8f40aa428392e1b2df59bb3c4834118acba1e1cb818b0fff8
context_sha256: 270fa87b0a20afb4e1689824dc3a36082794db543f1c91cc06d3bb43497e0566
generated_at: 2026-12-24T23:31:59.764376+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/account/locale-preference.ts

## Purpose
Saves a signed-in visitor's chosen language to their account, so the preference outlives the browser tab. Guests are skipped, because their choice lives only in the URL (`/:locale/...`). The write is best-effort and fire-and-forget.

## Key elements
- `persistLocalePreference(locale: string): Promise<void>` is the only export.
  - If `useSessionStore().isAuth` is true, it calls `updateAccount({ locale })` (imported from `@api` as `apiUpdateAccount`). It discards the response and swallows any error.
  - For a guest, it returns `Promise.resolve()` and makes no API call.
  - The returned promise never rejects.

## Relationships
- The neighbor `src/modules/account/module.ts` is in the same account module. This file doesn't show how `module.ts` uses it.
- Externally, it depends on `@api` (`updateAccount`) for the account write and on the session store (`useSessionStore`), from which it reads only `isAuth`.

## Notes
- The `isAuth` check lives here, not at the call site. It is a rule about the preference. A caller that skipped it would send an anonymous `PATCH /account` and get a 401.
- Callers are expected to fire it without awaiting. A failed write is silent and shows no toast, so the stored preference can stay stale until the next language switch.
- The write sends `{ locale }` alone. The inline comment says this is a PATCH, because a PUT would clear every omitted field. The file doesn't show the HTTP method `updateAccount` actually uses.
