# Repo Context

_Canonical 2brain context source for AI editors._

## Core Artifacts
- `.2brain/graphify-out/GRAPH_REPORT.md` — structural and semantic code graph report
- `.2brain/EXECUTION.md` — runnable build/test/CI/migration knowledge
- `.2brain/llm-wiki/` — per-file machine-oriented pages, one per source file (page path = source path + `.md`)
- `.2brain/modules/` — human-oriented module notes, mirrored into Obsidian
- `.2brain/arch/` — component/topic pages with Mermaid diagrams
- `.2brain/repo-index.json` — semantic retrieval index backing `2brain query` (a query backend, not a document to open directly)

## Where to look

- **First contact with an unfamiliar codebase** → `.2brain/llm-wiki/OVERVIEW.md` for orientation, then `.2brain/modules/target-repo_INDEX.md` for the module map.
- **Editing or reading a source file** → read `.2brain/llm-wiki/<path>.md` first (page path = source path + `.md`). It carries the file's purpose, key elements, graph neighbours, and gotchas not in the source.
- **"How is this structured?" / "where does X live?"** → `.2brain/arch/overview.md`, then the component page it points to.
- **"How do I run / build / test / deploy this?"** → `.2brain/EXECUTION.md`.
- **"How does X reach Y?" / "what depends on X?"** → `2brain structure <repo-path> path <fileA> <fileB>` or `show <file>` (JSON, from the dependency graph).
- **Anything else, or you don't know which file** → `2brain query <repo-path> "question"`.

Artifacts describe commit `d80f8749cb7d9c4b072fdde51ae798daba3fbff8`. Before relying on a wiki page, check its source: `git diff --quiet d80f8749cb7d9c4b072fdde51ae798daba3fbff8 -- <file>` (and `git status` for uncommitted edits). Changed → prefer the source for that file and say so. Unchanged → trust the page.

## Most-used code
Change these with care — widely depended on:
- `scripts` (68 edges)
- `file()` (59 edges)
- `asStub()` (51 edges)
- `dirty` (41 edges)
- `dirty` (41 edges)
- `dirty` (41 edges)
- `dirty` (40 edges)
- `dirty` (40 edges)
- `dirty` (40 edges)
- `dirty` (40 edges)

## Cross-cutting flows
- Workflows pairing the frontend with the sibling backend
- Scheduled workflows reporting red streaks via notify-failure
- Module documentation pages
- Consent-gated observability flow
- Backend-owned contract files synced into this repo
- Design system documentation set
- Module and tier architecture documentation set
- Request failure handling composables (blocking, ambient, missing record, stale record)
- Strategic DDD ideas surviving on a client
- Audit skills governed by shared RULES.md
- Test-quality audits (honesty, bloat, spec drift/gaps)
- Module manifests tagged by tier
- Account export download page after-polish tiles (desktop light, phone dark, phone light)
- Token-based account action pages sharing a centered card layout with a token field and primary action button
- Password reset confirm page captured across phone dark, phone light and tablet light
- Account profile page captured across desktop, tablet and phone viewports and light/dark themes
- Terms of service page across viewport and theme variants
- Verify email page across viewport and theme variants
- API keys list screenshots across viewports and themes
- API keys error-state screenshots (empty submit, failed mint, failed revoke)
- Locales Dictionary board desktop scroll tiles
- Locales dictionary board, phone dark capture tiles
- Locales dictionary board, phone light capture tiles
- Entity translations screen across desktop, tablet and phone viewports and themes
- Languages board across phone, tablet and desktop, light and dark
- Locales failed-action error states (registration and delete)
- Translation entries page across phone, tablet and desktop, light and dark
- Admin Dashboard Overview captures across viewports and themes
- Audit trail page captures (desktop light and phone dark)
- Audit log phone dark theme screenshot tiles
- Audit log phone light theme screenshot tiles
- Audit log phone light screenshot tile sequence
- Realtime playground screenshot variants across viewport and theme
- Product create submitted-empty validation state screenshots
- Product detail page screenshots across phone and tablet viewports
- Product edit page screenshots across viewports, themes and language tabs
- Product edit second-language tab phone light capture tiles
- Products list captures across desktop, tablet and phone in light and dark themes
- Staff products table across desktop, tablet and phone viewports and light/dark themes
- Failed create/edit/delete product screenshots across viewports
- 404 page captured across desktop, tablet, phone and dark theme
- Shell page screenshots after polish (About, FAQ, Error)
- Shell screenshots with a menu or drawer open
- Privacy page desktop light screenshot tiles (1-6)
- Privacy page phone dark screenshot tiles (1-5)
- Privacy page phone light screenshot tiles (1-5)
- Privacy page cookie and storage table tiles forming one scrolling capture
- Users module failed create, edit and delete screens that keep state and show an inline error alert
- Create user page across phone/tablet and light/dark themes
- User detail page across desktop/tablet/phone and light/dark themes
- Edit user page across desktop/tablet/phone and light/dark themes
- Users list phone dark screenshot tiles
- Users list phone light screenshot tiles
- Users list tablet light screenshot tiles
- Delivery log screenshots across desktop, tablet and phone in light and dark themes
- Failed create and failed edit screens keeping typed values with error alert
- Webhook failure and validation state screenshots
- Webhook subscription create form screenshots across viewports and themes
- Webhook subscription detail screenshots across viewports and themes
- Webhook subscriptions list screenshots across breakpoints and themes
- Account export download 'before' screenshots across states and viewports
- Token-based account action pages (restore, setup, email confirm, email undo) sharing card + token field + primary button layout
- Account restore page across phone/tablet/desktop and light/dark variants
- Login screen variants: default, empty submit, 2FA challenge, deletion restore offer
- Account profile page captured across desktop, tablet and phone viewports in light and dark themes
- Sign up page captures across viewports and themes
- Account module pages captured in the before-polish baseline
- API key creation flow (form then one-time secret dialog)
- API keys create and revoke error-state screenshots
- API keys list screenshots across viewports and themes
- Locales admin screens captured in the pre-polish baseline
- Languages board captures across phone, tablet and themes
- Failed registration and failed delete error states
- Translation entries captures across desktop, tablet and phone
- Admin dashboard overview captured across desktop, tablet and phone viewports and themes
- Audit log views (admin dashboard tab and standalone page) across viewports
- Audit trail phone dark-theme screenshot tiles
- Audit trail phone light-theme screenshot tiles
- Audit log phone light screenshot tile sequence
- Realtime playground screenshots across viewport and theme variants
- About page screenshot tiles across viewports and themes
- Account and administration menu-open before-polish screenshots
- Legal notice page across desktop, tablet and phone viewports and themes
- Privacy page desktop light full-page tile sequence
- Privacy page phone dark full-page tile sequence
- Privacy page phone light screenshot sequence
- Privacy page tablet light screenshot sequence
- Users failed create, edit and delete error screens
- Create user form across desktop, tablet and phone viewports and themes
- User detail page across desktop, tablet and phone viewports and themes
- Edit user page screenshots across desktop, tablet and phone, light and dark
- Users list page screenshots across desktop and phone, light and dark
- Users list tablet tiles showing the clipped Actions column
- Webhooks delivery log screenshots across viewports and themes
- Webhook subscription screens (list, detail, edit) pre-polish baseline screenshots
- Download my data page polish before/after screenshot set
- Account pages polished with before/after screenshots
- Account setup page before/after screenshots across viewports and themes
- Confirm email change page before/after screenshots across viewports and themes
- Undo email change page before/after screenshots across viewports and themes
- Before/after screenshots documenting the centred page header polish across account pages
- Login page screenshots across breakpoints and themes after polish
- OAuth callback error page before/after polish across viewports and themes
- Confirm password reset page before/after polish across viewports and themes
- Password reset page before/after captures across viewports and themes
- Authenticator enrolment dialog before/after captures
- User Profile page before/after captures across viewports and themes
- API key create form across 390/1024/1280 breakpoints
- fe-polish-core before/after screenshot set
- API keys empty list screenshots across breakpoints and themes
- API keys list with credential screenshots across breakpoints and themes
- Dictionary board before/after polish screenshots across viewports and themes
- Locales module admin screens (languages, dictionary, entity translations)
- Locales failed-action error state screenshots (registration and delete)
- Translation entries before/after polish screenshots
- Admin dashboard before/after polish screenshots
- Audit trail polish before/after screenshots across viewports and themes
- Product create form after-polish screenshots across viewports, themes and states
- Product detail page across viewports and themes
- Product edit page across viewports, themes and language tabs
- Products list (public and staff table) across viewports and themes
- Products failed create/edit/delete error states
- 404 page before/after polish set across themes and breakpoints
- About page before/after polish set across themes and breakpoints
- FAQ page before/after captures across themes and breakpoints
- Account menu open captures at desktop and phone widths
- Shell header dropdown menus (account, administration, language) polish screenshots
- Shell home before/after polish screenshots across themes, locales and viewports
- Phone navigation drawer before/after screenshots
- Legal notice page before/after screenshots across viewports and themes
- Privacy page before/after screenshots across viewports and themes
- Users module failed create, edit and delete error states
- Users create form after-polish screenshots across breakpoints and themes
- User detail page before/after screenshots across breakpoints and themes
- Edit user page before/after screenshots across breakpoints and themes
- Delivery log screenshots across 390/1024/1280px widths
- Failed create, edit and delete error states in webhook screens
- Webhook create form polish: before/after captures across viewports and themes
- Webhook detail polish: before/after captures across viewports and themes
- Webhook subscription edit page before/after captures across viewports and themes
- Webhook subscriptions list before/after captures across viewports and themes
- Guebbit favicon and brand icon set
- CI merge gate parallel jobs
- Cross-repo contract identity gate
- Three fork tiers kept in parity

## Index Metadata
- Provider: `claude-code`
- Model: `claude-sonnet-5-5`
- Index revision: `a3e53a18daaeb745ccc02724a8bd19f76cab5710860ae74598333ece4767ca57`
- Indexed chunks: `5383`
- Memory entries: `0`

## Query
- Semantic query: `2brain query <repo-path> "your question" --top-k 5`
- Structure (how things connect, JSON): `2brain structure <repo-path> overview`, `find <words>`, `show <file-or-symbol>`, `path <from> <to>`
- Add durable memory: `2brain remember <repo-path> "fact/decision/runbook" --kind fact`

