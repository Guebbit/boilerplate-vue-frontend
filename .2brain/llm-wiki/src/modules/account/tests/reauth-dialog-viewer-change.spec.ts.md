---
source: src/modules/account/tests/reauth-dialog-viewer-change.spec.ts
source_sha256: 19657c13871ee0fea103b1b0dabbd8f48bdb78ccc3e70650dbec20d26bcdd675
context_sha256: 90fbb9afeae855ac41f77215b0a04ec927bc0f4bc532ec4af290110de8dff94e
generated_at: 2026-12-14T10:28:10.731072+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/account/tests/reauth-dialog-viewer-change.spec.ts

## Purpose

A Vitest spec for `ReauthDialog.vue` covering a viewer change while a re-authentication proof is in flight. Person A submits, the viewer becomes B, B's own prompt opens and B types, and only then A's answer arrives. The test asserts that A's late answer, whether success or a 422 refusal, neither shows a message in B's prompt nor clears what B typed.

## Key elements

- `reauthMock`: an untyped `vi.fn()` behind the mocked `@api` `reauth`. Each case controls its result through a deferred promise. `getReauthMethods` and `sendReauthCode` are stubbed to resolve fixed values.
- `vue-i18n` mock: `useI18n` returns an identity `t`, so assertions match dictionary keys instead of translated text.
- `A` / `B`: the two viewer fixtures (`id` and `email`).
- `passwordInput()`: returns the password `<input>` from the page, and throws if the form has not rendered.
- `submitPassword(password)`: waits for the input, sets its value, then submits the form.
- `withBTyping(answer)`: sets up the scenario up to the point where A's answer is still pending.
  - It creates a fresh Pinia, sets viewer A, requests step-up, and mounts the dialog.
  - A submits, the viewer is switched to B, and it waits for the prompt to close.
  - B's own step-up is requested, and B's input is set to `'b-typed'`.
- `afterAnswer()`: waits until `useReauthStore().reauthing` is false, then calls `flushPromises()`.
- `bsPrompt()`: snapshots the prompt state. It reports `open`, the typed value, and whether the page text contains `REAUTH_VIEWER_CHANGED` or `reauth-dialog.error-wrong-password`.
- `UNTOUCHED`: the expected snapshot: open, `'b-typed'`, and no error text.
- Two tests:
  - A's proof succeeds, resolved with a `ReauthResponse` contract fixture.
  - A's proof is refused, rejected with `{ status: 422 }`.
  - Both expect `bsPrompt()` to equal `UNTOUCHED`.

## Relationships

- `src/modules/account/components/ReauthDialog.vue`: the component under test. It is mounted attached to the document body, with a real `VDialog` and the Vuetify plugin.
- `src/modules/account/stores/reauth.ts`: the real `useReauthStore` is used on purpose, since it is what rejects A's answer once B is the viewer. The spec reads its `reauthing` flag to know when A's call has settled.
- `tests/support/unit/orval-fixture-schema.ts`: supplies `contractResponse`, which builds the success payload for the `ReauthResponse` schema.

## Notes

- Only `@api` is mocked, following `reauth.spec.ts`. `reauth-dialog.spec.ts` mocks the store, so it cannot cover this scenario. The header comment also points to `reauth-dialog-error-message.spec.ts` as the source of the real `VDialog` and identity `t` setup.
- `afterEach` clears the document body, so dialog DOM does not leak between tests. `beforeEach` resets the mock.
- The step-up promises are given a no-op `.catch` to avoid unhandled rejections.
