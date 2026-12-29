---
source: src/ui/composables/use-form-notice.ts
source_sha256: baaa732ba5f40096b3ff5190b6c35add889440e99a573e59e1cd46d4e7c0a35a
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-29T05:12:29.283296+00:00
model: claude-code:claude-sonnet-5-5
---

# src/ui/composables/use-form-notice.ts

## Purpose
Owns the notice shown when a form send is refused ("Please fix the highlighted form errors"), and the logic for dismissing it. The notice is removed only when the form is sent again, the page is left, or the surrounding dialog closes. It is never removed by a timer, so slow readers aren't cut off (WCAG 2.2.1). Fields keep their own errors regardless.

## Key elements
- `hideFormNotice(): void` — reads `messages` and `hideMessage` from `useNotificationsStore()` (from `@guebbit/vue-toolkit`). It translates the key `generic.fix-errors` and hides every message whose text equals that translation. All other toasts are left alone.

## Relationships
- Uses `useNotificationsStore` from `@guebbit/vue-toolkit` to list and hide notifications.
- Uses `translate` from `@/i18n` to get the notice text.
- No graph neighbors are listed.

## Notes
- Matching is by translated message text, not by id or type. It relies on the notice being raised with the same `generic.fix-errors` translation, so a different locale or changed wording at the call site would break it.
- Because it matches on text, it hides every form's notice, "whichever form raised it".
- The file only handles hiding. Showing the notice and calling `hideFormNotice` on resend, navigation or dialog close happens elsewhere.
