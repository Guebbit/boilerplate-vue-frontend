---
source: src/ui/composables/use-copy-to-clipboard.ts
source_sha256: 6ddb73ec2a3d2692a69c1365d3ef41b185ca11d62f98e35b328be8241ff06b4e
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T08:29:25.976824+00:00
model: claude-code:claude-sonnet-5-5
---

# src/ui/composables/use-copy-to-clipboard.ts

## Purpose
A Vue composable that copies a text to the clipboard and shows a toast saying whether it worked. Failure is announced as loudly as success, because a visitor who believes they copied (for example a one-time secret, a bank reference or a request id) but did not has no way back.

## Key elements
- `useCopyToClipboard(failureKey)`: the only export. It takes the locale key of the failure toast message, worded for whatever is being copied. It returns `(text: string) => Promise<void>`.
  - On success it adds a toast with the `generic.copied` translation.
  - On failure it adds a toast with the `failureKey` translation and type `EToastType.DANGER`.

## Relationships
No graph neighbors. It depends on external packages only:
- `vue-i18n` (`useI18n`) supplies `t` for translating the messages.
- `@guebbit/vue-toolkit` supplies `useNotificationsStore` (`addMessage`) and `EToastType`.
- `@guebbit/js-toolkit` supplies `copyToClipboard`, which does the actual copying.

## Notes
- Call it during a component's setup, because it reads the i18n and notification contexts at that point.
- `copyToClipboard` tries the async Clipboard API first, which the browser can still refuse (denied permission, non-secure embed). If that API is missing, it falls back to a hidden textarea plus `execCommand('copy')`.
- `copyToClipboard` never rejects and resolves `false` on failure. The returned promise therefore always resolves, and failure is reported through the toast rather than an exception.
- The `generic.copied` key is fixed. Only the failure message is configurable per caller.
