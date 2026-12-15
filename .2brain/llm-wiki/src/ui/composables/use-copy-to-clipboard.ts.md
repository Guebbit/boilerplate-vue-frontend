---
source: src/ui/composables/use-copy-to-clipboard.ts
source_sha256: 6ddb73ec2a3d2692a69c1365d3ef41b185ca11d62f98e35b328be8241ff06b4e
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T11:26:33.965701+00:00
model: claude-code:claude-sonnet-5-5
---

# src/ui/composables/use-copy-to-clipboard.ts

## Purpose
A Vue composable that copies a text to the clipboard and always tells the user the outcome with a toast: a success message or a danger-styled failure message. A user who believes they copied something (a one-time secret, a bank reference, a long request id) and didn't has no way back, so failure is shown as visibly as success.

## Key elements
- `useCopyToClipboard(failureKey)` is the only export. It takes the locale key of the failure toast, which is worded for what is being copied. It returns `(text: string) => Promise<void>`.
  - It calls `copyToClipboard(text)` from `@guebbit/js-toolkit`. That function tries the async Clipboard API first. If the API is missing, it falls back to a hidden textarea plus `execCommand('copy')`. It never rejects and resolves `false` on failure.
  - On success it adds a toast with `t('generic.copied')`.
  - On failure it adds a toast with `t(failureKey)` and `EToastType.DANGER`.

## Relationships
No graph neighbors. It depends on external packages only:
- `vue-i18n` provides `useI18n` for `t`.
- `@guebbit/js-toolkit` provides `copyToClipboard`.
- `@guebbit/vue-toolkit` provides `useNotificationsStore`, whose `addMessage` shows the toast, and `EToastType`.

## Notes
- Call it during a component's `setup`. It reads the i18n and notification contexts when it is called, so it won't work outside that context.
- The success message is the shared key `generic.copied`. Only the failure key is chosen by the caller.
- The browser can still refuse the async Clipboard API, for example with a denied permission or a non-secure embed. That case surfaces as `false` and so as the failure toast.
