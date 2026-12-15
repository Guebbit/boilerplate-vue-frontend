---
source: src/modules/account/tests/profile-about.spec.ts
source_sha256: c4cc370c6872e0e702e4c2467daec2dae69865f61d7ff1217e4dcd761607387e
context_sha256: 7510308a03c99731f1201e5b62e9699093cd350a943c92b61533c091c4d2fe8e
generated_at: 2026-12-14T10:24:59.471763+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/account/tests/profile-about.spec.ts

## Purpose
Vitest unit spec for the `ProfileAbout` card. It checks that a full account shows every line (role, created date, terms acceptance, statistics consent), while a bare customer shows only its role ("Customer", since the server sends none), the creation date, and "Not verified".

## Key elements
- `held`: a `vi.hoisted` holder for the mocked store's `profile` ref, so tests can change the profile after the mock factory runs.
- `vi.mock` of the account profile store (`src/modules/account/stores/profile.ts`): replaces `useAccountProfileStore` with a plain object that exposes `profile` (a Vue `ref` created inside the factory).
- `vi.mock('pinia')`: keeps the real pinia exports but makes `storeToRefs` an identity function, which works because the mocked store is a plain object.
- `mountWith(profile?)`: sets `held.profile.value` (wrapped with `asStub<AccountView>`, or `undefined`) and mounts `ProfileAbout` with the `vuetify` and `i18n` plugins.
- `beforeEach`: calls `setActivePinia(createPinia())` and awaits `loadLocale('en')`.
- Test cases:
  - A full account shows the role, created date, "Terms accepted", the terms version (`2026-01,`), "Statistics consent", `Yes, `, and no "Not verified".
  - A bare customer shows "Customer" and "Not verified", with no terms or consent lines.
  - A consent refusal renders `No, ` with its date, because the date also moves on a refusal.
  - Consent with no date renders `Yes` alone, without `Yes, `.
  - With no profile, `[data-test=profile-about]` does not exist.

## Relationships
- `src/modules/account/components/ProfileAbout.vue`: the component under test. The spec mounts it and queries its `data-test` hooks (`profile-about`, `profile-about-role`, `profile-about-created`).
- `tests/support/unit/wire-modules.ts`: `wireModulesIntoCore()` is called at module load, before the mocks and mounts.
- `tests/support/stub.ts`: `asStub` casts partial profile objects to `AccountView`.
- It also relies on the app's `@/i18n` and `@/ui/vuetify`.

## Notes
- Assertions match English strings, so the `en` locale must be loaded in `beforeEach`.
- `held.profile` is assigned inside the mock factory, so `mountWith` guards with `if (held.profile)`.
- The helper imports use relative paths with explicit `.ts` extensions (`../../../../tests/support/...`).
