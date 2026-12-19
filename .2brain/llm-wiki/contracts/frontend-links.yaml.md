---
source: contracts/frontend-links.yaml
source_sha256: 443796bd46b88315a690ab761e80560fda54c754adbe850392c17532877bf5d4
context_sha256: 7ac68773ff51661da7a5aaeb2b95249d2a39f3b7c75d4c345f7eb2642c1a9470
generated_at: 2026-12-19T04:18:50.316129+00:00
model: claude-code:claude-sonnet-5-5
---

# contracts/frontend-links.yaml

## Purpose
A generated contract listing the frontend paths the backend puts in mail and sitemap links. Each path sits under the paired frontend's `/<locale>/` prefix. It exists so the backend and frontend agree on routes. A path the frontend router lacks would be a 404 in the reader's inbox, so the frontend gets a copy too (`sync:frontend`) and its tests walk the router against it.

## Key elements
- `links`: named link paths for mail and sitemap use. Current rows:
  - `notePublished`: `notes/published/{id}`, a published note's public page, open to anyone signed in or not.
  - `privacy`: `privacy`, the privacy notice. It is `site`'s page, and `users`' mails link to it.
- `staticPages`: public pages that take no id. Current values are `''` (the home page), `privacy` and `legal`.
- `staffPages`: staff screens a work-notice mail points at. It is currently empty (`{}`).
- Placeholders `{token}` and `{id}` are filled in by the backend.

## Relationships
- `docs/modules/notes.md` and `docs/modules/site.md` are the module docs for the two modules that own rows here. `notePublished` belongs to the notes page, and `privacy` to `site`'s page.
- The file header says it is built from a root rules file and each module's `frontend-links.yaml`. A row is declared by the module that owns its page, or else by the module that reads it. Rows no single module owns go in the root file.
- The frontend receives a copy via `sync:frontend`.

## Notes
- **Generated.** Do not edit it. Edit a source file and run `npm run regenerate`.
- Env vars still override each entry under `links:`, and the env var names stay per backend. `staffPages` is not env-overridable, because a staff screen is not a deployment's choice.
- Tokens go in the URL fragment (`#token=`). Browsers never send the fragment to a server (RFC 3986 section 3.5).
