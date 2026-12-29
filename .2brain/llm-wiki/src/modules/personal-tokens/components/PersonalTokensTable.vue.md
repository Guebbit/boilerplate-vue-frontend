---
source: src/modules/personal-tokens/components/PersonalTokensTable.vue
source_sha256: 6ff615978c882b34b0d4ef1e6d0b6eff841ddabf9806d16bdc62ddf147e45e8f
context_sha256: dfd092e8d9342fea51ebea730f934858086227f74e315fed3e3679d1653e5289
generated_at: 2026-12-29T06:08:05.195372+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/personal-tokens/components/PersonalTokensTable.vue

## Purpose
The shared table that both personal-token lists render. The server decides each row's `status` and `actions`, and this component only displays them. On the staff list (`showOwner`), it adds an owner column and shows each permission as its raw rule id. On the person's own list, it shows permissions as human words.

## Key elements
- **Named script block**: a plain `<script>` that sets `name: 'PersonalTokensTable'` for devtools and `<KeepAlive>`, because `<script setup>` can't declare a name.
- **Props**:
  - `items`: the rows of the current page.
  - `total?`: the result count, read aloud to screen readers. It is absent after a failed read.
  - `loading`: a read is in flight.
  - `failed`: the last read failed.
  - `emptyText`: what the empty table says.
  - `showOwner?`: switches on the staff view.
- **Emits**:
  - `revoke(token)`: the row's revoke button was pressed.
  - `owner(id)`: an owner's name was pressed.
- **`sortBy` model**: `v-model:sortBy`, bound by the page and passed to `DataTable`.
- **`sortableKeys`**: derived from `PersonalTokenSortItem` with `sortFieldsOf`, and passed as `server-sort-keys`.
- **`statusColor`**: maps each `PersonalToken['status']` to a theme color. It is checked with `satisfies`, so a new status fails type-checking until it is mapped.
  - `active` is success.
  - `expired` and `suspended` are warning.
  - `revoked` is error.
- **`headers`**: a computed list of localized columns, so it re-translates on locale change. The `owner` column appears only with `showOwner`. `owner`, `status` and `actions` are marked `synthetic`.
- **Cell slots** (on `DataTable`):
  - **name and prefix**: muted when the token is revoked. The prefix is shown as `pat_<publicPrefix>` in monospace.
  - **owner**: a text button that emits `owner`. If `item.owner` is missing, it shows an "owner erased" label.
  - **permissions**: chips showing the raw id when `showOwner` is set, and `ruleWords(permission)` otherwise. They are right-aligned on `xs` screens.
  - **status**: a colored chip with `data-status`.
  - **lastUsedAt**: a date, or a "never" label.
  - **createdAt**: a date.
  - **expiresAt and revokedAt**: date-times. A missing `revokedAt` shows `EMPTY_VALUE`.
  - **actions**: a revoke button, shown only when `item.actions.revoke` is set. It is disabled while `loading`.

## Relationships
- `../composables/use-permission-words.ts`: supplies `ruleWords`, which turns a permission into words for the non-staff view.
- `../enums.ts`: supplies `PersonalTokenSortItem`, which defines the sortable columns.
- `views/PersonalTokensList.vue` and `views/PersonalTokensAll.vue`: the two consumers. The own list leaves `showOwner` off, and the staff list turns it on. They handle `revoke` and `owner`, and bind `sortBy`.
- `index.ts`: the module entry point. This file doesn't import it.
- Outside the module, it builds on the shared `DataTable` organism, `useTouchFriendlySize`, the formatters and the `PersonalToken` type.

## Notes
- The row buttons use `@click.stop`, so pressing them doesn't trigger a row click.
- The `data-test` attributes (`personal-token-owner`, `-prefix`, `-status`, `-last-used`, `-created`, `-expires`, `row-revoke`) are hooks for tests.
- The table caption and the empty-state text differ between the staff and own views. A failed read shows `generic.load-failed` instead of `emptyText`.
- Row action size comes from `useTouchFriendlySize`, so it is larger on touch-sized screens.
