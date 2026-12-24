---
source: src/modules/admin-key/module.yaml
source_sha256: b096ad217c73550a7142f3028d94c63320cfb50e7e8626940ecd1d830dac6458
context_sha256: 7e91575b51d6dac98e54045eb78311a58c4ea6caf7cfa89b511f104fa30d987b
generated_at: 2026-12-24T23:20:04.585933+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/admin-key/module.yaml

## Purpose
Module metadata file for the `admin-key` module. Its only visible content is a single tag declaring the module as `tier:empty`.

## Key elements
- `tags: [tier:empty]`: the sole entry. It labels the module with the tag `tier:empty`.

## Relationships
- Sits beside `src/modules/admin-key/module.ts` in the same module directory. The YAML holds the module's metadata and the TypeScript file is its code counterpart. The YAML content doesn't reference `module.ts` directly.

## Notes
- The file has no other fields, such as a name, description or dependencies.
- What `tier:empty` means to tooling isn't visible here. Check whichever loader or tool consumes `module.yaml` to see how it treats the tag.
