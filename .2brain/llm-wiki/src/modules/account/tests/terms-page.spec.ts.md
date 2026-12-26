---
source: src/modules/account/tests/terms-page.spec.ts
source_sha256: 0d18d85863cc763e766fd0ef7fe3c6ca3b32359655fcdc0a094aebb628a98be5
context_sha256: de2a2d5ca9ec65f453f65cbbe295823b7c7fa7b7fa756ded925446cd184eda0d
generated_at: 2026-12-24T23:36:47.160312+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/account/tests/terms-page.spec.ts

## Purpose
Vitest unit spec for the `TermsPage` view. It checks that the page shows the Terms version reported by `GET /config`, renders the operator block only when a module provides one, opens with the missing-text box, and lists module-contributed terms sections inside that box.

## Key elements
- **`vi.mock('@/infrastructure/config.ts')`**: replaces `publicConfig` with a plain `ref()`. `loadConfig` becomes a resolved `vi.fn`, and `resetConfig` becomes a `vi.fn`.
- **`answerConfig(answer)`**: sets `publicConfig.value` to a `configAnswer(...)` result or `undefined`. It casts `publicConfig` to `Ref<unknown>`, because the real one is a readonly view of the same shape.
- **`beforeEach`**: clears the config answer and returns `loadLocale('en')`.
- **Tests in `describe('TermsPage')`**:
  - Shows `[data-test="terms-version"]` as `Version 2026-10` when `termsVersion: '2026-10'` is set.
  - Shows no version element before the config has loaded.
  - Renders `[data-test="operator-block"]` only when the `operator-identity` slot has a component.
  - Puts `legal-placeholder` before the operator block in the HTML, and renders no `terms-accessibility` element.
  - Renders the `terms-sections` slot components as `li` items inside `[data-test="legal-missing"] [data-test="terms-checklist"]`, in module order. With no contributions, `terms-checklist` is absent.

## Relationships
- **`src/modules/account/views/TermsPage.vue`**: the component under test. It is mounted with the vuetify and i18n plugins and a stubbed `StaticPageLinks`.
- **`tests/support/unit/config-answer.ts`**: supplies `configAnswer({ termsVersion })`, which builds the fake `GET /config` answer.

## Notes
- The spec also imports `@/infrastructure/config.ts` (mocked, as described above), `SLOTS_KEY` from `@/kernel/slots.ts`, `i18n` and `loadLocale` from `@/i18n`, and the Vuetify plugin from `@/ui/vuetify`.
- Slots are injected with `provide: { [SLOTS_KEY as symbol]: {...} }`. The slot components are inline `{ template }` objects.
- Several tests check the absence case (no module contributes) by mounting a second, bare wrapper.
- The first, third and fifth tests, and the `bare` mounts, don't await `flushPromises`. Only the version test does.
