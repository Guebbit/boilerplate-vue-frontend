---
source: docker/docker-entrypoint.d/42-generate-robots.sh
source_sha256: d35fe7a365fe2383d2c42c4c0caa19cca5466024f6acf53757cf4657faca9e06
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T09:22:49.283356+00:00
model: claude-code:claude-sonnet-5-5
---

# docker/docker-entrypoint.d/42-generate-robots.sh

## Purpose
A container-start entrypoint script that decides whether the deployment may be indexed by search engines. It writes two files: `robots.txt` in the web root, and an nginx `map` config that supplies the value of the `X-Robots-Tag` response header. Indexing is off by default (staging, forks, previews) and on only when `VITE_ROBOTS_INDEX` is truthy. Design notes are referenced in `docs/operate/environment.md#robots-and-indexing`.

## Key elements
- **Inputs (env):**
  - `VITE_ROBOTS_INDEX` — the switch. `true`, `1`, `yes` or `on` (case-insensitive) enables indexing; anything else, including unset, disables it.
  - `VITE_SITEMAP_URL` — optional; used only when indexing is on.
  - `NGINX_HTML_ROOT` — defaults to `/usr/share/nginx/html`.
  - `NGINX_CONF_DIR` — defaults to `/etc/nginx/conf.d`.
- `clean()` — strips control characters (octal 0–037) so an env var cannot inject extra lines into `robots.txt`.
- `write_map()` — writes `$CONF_DIR/00-robots-tag.conf`: `map $host $robots_tag { default "<value>"; }`.
- **Indexing OFF:**
  - The map value is `noindex, nofollow`.
  - `robots.txt` is `User-agent: *` / `Allow: /`.
- **Indexing ON:**
  - The map value is empty.
  - `robots.txt` is `User-agent: *` / `Allow: /`, plus a `Sitemap:` line if `VITE_SITEMAP_URL` is set.
- Logs the chosen mode to stdout with `$0` as a prefix.

## Relationships
No graph neighbors; the script is standalone and does not import or call other files. It writes its output into the nginx web root and conf directory, where nginx reads it at runtime.

## Notes
- OFF mode deliberately uses `Allow: /` rather than `Disallow: /`. A crawler blocked from fetching a page never sees its `noindex`, so the URL could still be listed via external links. See the Google block-indexing documentation linked in the script.
- The map file is named `00-` so nginx loads it before `default.conf`, which the script's comments say uses the `$robots_tag` variable.
- ON mode relies on nginx omitting an `add_header` whose value is empty, so no separate nginx code path is needed.
- The `map` is keyed on `$host` with only a default, so the value is the same for every request.
- The script runs on every container start and overwrites both files, so changes to the env vars take effect on restart.
- It runs under `set -eu` and creates the target directories with `mkdir -p`.
- `VITE_SITEMAP_URL` is written verbatim after control-character stripping. The script's comments say a backend with its `sitemap` module serves the sitemap, and that the `Sitemap:` line may point to another host.
