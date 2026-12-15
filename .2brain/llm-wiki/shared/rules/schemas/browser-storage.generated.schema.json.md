---
source: shared/rules/schemas/browser-storage.generated.schema.json
source_sha256: 69e745ce66e6c11772891fceda5629dba81c7f8739618d625861f64aee79f053
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T09:47:52.865659+00:00
model: claude-code:claude-sonnet-5-5
---

# shared/rules/schemas/browser-storage.generated.schema.json

## Purpose
A generated JSON Schema (draft 2020-12) that validates a registry of browser storage entries: cookies, `localStorage` and `sessionStorage` items. Each entry records who sets it, what kind it is, whether it needs consent, and which group it belongs to. The `.generated` suffix indicates it is produced by tooling rather than written by hand.

## Key elements
- **Root object**: requires a single `items` property and allows no other top-level keys.
- **`items`**: a map of entries. Keys must match `^[a-z][\dA-Za-z]*$`, so they are camelCase identifiers starting with a lowercase letter. Each value is an entry object.
- **Entry fields** (all required except `when`; no extra properties allowed):
  - `name`: non-empty string.
  - `setter`: `frontend` or `library`.
  - `kind`: `cookie`, `localStorage` or `sessionStorage`.
  - `necessity`: `necessary` or `consent`.
  - `group`: `sign-in`, `choices`, `cart` or `consent`.
  - `when` (optional): `analytics` or `faro`.

## Relationships
No graph neighbors. The file is standalone, and the dependency graph shows nothing that imports or references it.

## Notes
- Do not edit by hand. Changes should be made in whatever generates the file, and the generator is not identified here.
- `additionalProperties: false` at both the root and entry levels means any new field or enum value requires a schema regeneration.
- The map key (the `items` property name) and the `name` field are separate. The key is a camelCase identifier, while `name` is a free-form non-empty string, which is presumably the actual storage key.
