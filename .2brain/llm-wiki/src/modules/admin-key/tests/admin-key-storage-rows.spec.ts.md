---
source: src/modules/admin-key/tests/admin-key-storage-rows.spec.ts
source_sha256: 755d86ef1ad72681fa17b8c6bf8da0d22a939cf42906d72798d331b893f860ab
context_sha256: a0fe5e7b87538117d6cdd0a90e31c2e47a9967872becafd51be5b380216b39cf
generated_at: 2026-12-14T08:18:56.303511+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/admin-key/tests/admin-key-storage-rows.spec.ts

## Purpose
A Vitest spec for the `AdminKeyStorageRows` component. That component is the cookies-and-storage row the `admin-key` module owns: the key kept in the browser, so the privacy page can list what this module leaves behind. The test checks that the component renders exactly one row, for the admin key.

## Key elements
- `beforeEach(() => loadLocale('en'))`: loads the English locale before each test.
- `describe('AdminKeyStorageRows')` with one test, `draws one row, for the admin key`. The test:
  - Mounts the component with `@vue/test-utils`, using the `vuetify` and `i18n` plugins.
  - Asserts that `wrapper.findAll('tr')` has length 1.
  - Asserts that the element `[data-test="storage-row-adminKey"]` has text containing `app:admin-key`.

## Relationships
- Imports and mounts `src/modules/admin-key/components/AdminKeyStorageRows.vue`, the component under test. The test depends on that component rendering a single `<tr>` with `data-test="storage-row-adminKey"` and showing the storage key `app:admin-key`.
- Uses `i18n` and `loadLocale` from `@/i18n` and `vuetify` from `@/ui/vuetify` to provide the plugins the component needs.

## Notes
- The test asserts the literal `app:admin-key` storage key, so renaming that key in the component will break it.
- Only the English locale is exercised.
