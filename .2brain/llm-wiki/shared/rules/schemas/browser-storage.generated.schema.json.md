---
source: shared/rules/schemas/browser-storage.generated.schema.json
source_sha256: 69e745ce66e6c11772891fceda5629dba81c7f8739618d625861f64aee79f053
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T08:00:05.920298+00:00
model: claude-code:claude-sonnet-5-5
---

# shared/rules/schemas/browser-storage.generated.schema.json

## Purpose
A generated JSON Schema (draft 2020-12) that validates a registry of browser storage entries (cookies, `localStorage`, `sessionStorage`). Each entry records who sets it, what kind it is, whether it needs consent, and which feature group it belongs to. The `.generated` name indicates it is produced by tooling and should not be edited by hand.

## Key elements
- **Root object**: requires a single `items` property and forbids any other top-level keys.
- **`items`**: a map whose keys must match `^[a-z][\dA-Za-z]*$` (camelCase-style identifiers starting with a lowercase letter). Each value is an entry object.
- **Entry fields** (no extra properties allowed):
  - `name` (required): non-empty string, the storage key/name.
  - `setter` (required): `"frontend"` or `"library"`.
  - `kind` (required): `"cookie"`, `"localStorage"`, or `"sessionStorage"`.
  - `necessity` (required): `"necessary"` or `"consent"`.
  - `group` (required): `"sign-in"`, `"choices"`, `"cart"`, or `"consent"`.
  - `when` (optional): `"analytics"` or `"faro"`.

## Relationships
No graph neighbors are listed, so no dependencies or consumers are visible from this file. Its role as a schema suggests it is used to validate a storage-registry data file, but that is not shown here.

## Notes
- `when` is the only optional field. Its values (`analytics`, `faro`) appear to name the feature that conditionally activates the entry; the file itself does not say so.
- The map key (the entry's identifier) is separate from `name`, which is the actual storage key. The schema does not enforce any relationship between the two.
- `additionalProperties: false` at both the root and entry level means new fields or enum values require regenerating the schema.
