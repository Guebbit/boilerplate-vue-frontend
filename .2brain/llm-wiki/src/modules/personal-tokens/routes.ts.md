---
source: src/modules/personal-tokens/routes.ts
source_sha256: b5e7648c6296ccd1b2ba137356ccda8121072cb7e6af987a6c1fe1b78a7d1061
context_sha256: 09dffa6fad941242f6da85cec666c713bab1908b216552476e3214c66df444ad
generated_at: 2026-12-29T06:08:42.992402+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/personal-tokens/routes.ts

## Purpose
Route table for the personal-tokens module. It defines the pages where a person lists and mints their own tokens, and a staff page listing everyone's tokens. A token's name, permissions and expiry are fixed at mint time. The module therefore has no edit route and no detail page.

## Key elements
- **Default export**: an array of `RouteRecordRaw` (checked with `satisfies`). The paths are relative and sit under the app's module registry.
- **`PersonalTokensList`** (`account/personal-tokens`): the person's own tokens. It lazy-loads `./views/PersonalTokensList.vue`. It requires `read` on `PersonalToken`.
- **`PersonalTokenCreate`** (`account/personal-tokens/create`): the mint form. It lazy-loads `./views/PersonalTokenCreate.vue`. It requires `create` on `PersonalToken`.
- **`PersonalTokensAll`** (`personal-tokens`): the staff list of all tokens. It lazy-loads `./views/PersonalTokensAll.vue`. It requires `readAll` on `PersonalToken`.

## Relationships
- `module.ts` is the module's entry point. It is expected to register this route table, but its contents were not provided here.
- `tests/routes.spec.ts` is the spec for this route table.

## Notes
- All three routes set `meta.access: 'auth'`. Each also sets `meta.can` as an `[action, subject]` pair, which a permission guard presumably checks.
- Each `meta.title` is an i18n key (for example `personal-tokens-list-page.page-title`), not literal text.
- Every view is loaded with a dynamic `import()`, so each is code-split.
