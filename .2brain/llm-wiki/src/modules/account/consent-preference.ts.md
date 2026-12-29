---
source: src/modules/account/consent-preference.ts
source_sha256: 835ae3a247ca57f8d6a75d8610a911826d4be1191fd268b7b18ade43545ef074
context_sha256: c1ff89e7ea6380fb224c1b5e41172458aaaee8acfc28aae991271a609683356f
generated_at: 2026-12-29T05:57:47.959584+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/account/consent-preference.ts

## Purpose
Saves a signed-in person's answer to the analytics ("statistics") consent banner to their account. This includes answers given after the footer's "Privacy choices" link reopens the banner. It lives outside the profile store because that store only exists once a page has asked for the profile, and a press must be saved on any page.

## Key elements
- `saveConsentAnswers()` (exported): called once at boot. It subscribes with Pinia's `$onAction` to the analytics consent store. When a `grant` or `deny` action runs and the session `isAuth`, it waits for the action to finish (`after`). It then calls `consent.expectAccountAnswer()` and `saveAnswer(...)`. Guests are ignored here, since the consent store writes the cookie itself.
- `saveAnswer(granted)` (internal):
  - Records the current viewer id.
  - Calls `forgetEtag('/account')`, so the update is sent without `If-Match` and the last press wins.
  - Calls `apiUpdateAccount({ analyticsConsent: granted })`.
  - On success: calls `consent.setAccountChoice(granted)` and `consent.syncTracker()`. If a profile is already loaded, it re-fetches it with `fetchProfile(true)`. A failed re-fetch is only logged with `warn`.
  - On failure: shows the error messages through the notifications store (`notifyErrorMessages`) and calls `consent.reopen()` to bring the question back.
  - Both outcomes are dropped if the viewer id changed since the press.

## Relationships
- `./stores/profile.ts`: `useAccountProfileStore` is read after a successful save. If `profile` is loaded, it is force-refreshed so a profile page shows the saved value.
- `src/infrastructure/utils/logger.ts`: `warn` reports a failed profile re-fetch.
- `src/modules/account/module.ts` and `tests/profile-stale-record.spec.ts` are graph neighbors, but this file shows no direct interaction with either.
- Other dependencies: `@/infrastructure/analytics-consent.ts` (consent store), `session.ts` (viewer and `isAuth`), `http/etag.ts` (`forgetEtag`), `utils/errors.ts` (`notifyErrorMessages`), `@api` (`updateAccount`), and `@guebbit/vue-toolkit` (notifications store).

## Notes
- The ETag is forgotten on purpose, following the same convention as `locale-preference.ts`.
- The stale-answer guard compares `session.viewer?.id` before and after the request, so an answer that lands after logout or a user switch changes nothing.
- The profile re-fetch is only done when a profile is already loaded. Otherwise nothing extra happens.
