---
source: docker/docker-entrypoint.d/42-generate-robots.sh
generated_at: 2026-12-15T05:12:33.425979+00:00
model: claude-code:claude-sonnet-5-5
---

# docker/docker-entrypoint.d/42-generate-robots.sh

## Purpose
A container-start script that decides whether the deployment may be indexed by search engines. It writes two files: `robots.txt` and an nginx `map` config that supplies the `X-Robots-Tag` header value. The default is "not indexable" (staging, forks, previews). Design notes are in `docs/operate/environment.md#robots-and-indexing`.

## Key elements
- **Config variables**
  - `NGINX_HTML_ROOT` defaults to `/usr/share/nginx/html`. `robots.txt` is written here.
  - `NGINX_CONF_DIR` defaults to `/etc/nginx/conf.d`. The map file is written here.
  - `VITE_ROBOTS_INDEX` is the on/off switch.
  - `VITE_SITEMAP_URL` is an optional sitemap URL.
- **`clean()`**: strips control characters (`\000-\037`) from a value, so a newline in an env var can't inject a robots.txt rule.
- **`write_map()`**: writes `00-robots-tag.conf`, containing `map $host $robots_tag { default "<value>"; }`.
- **`case "$INDEX"`**: the main branch. The value is lower-cased first.
  - **ON** (`true`, `1`, `yes`, `on`):
    - The map value is empty, so no header is sent.
    - `robots.txt` is `User-agent: *` and `Allow: /`.
    - A `Sitemap: <url>` line is added if `VITE_SITEMAP_URL` is non-empty.
  - **OFF** (anything else, including unset):
    - The map value is `noindex, nofollow`.
    - `robots.txt` is `User-agent: *` and `Allow: /`.

## Relationships
No graph neighbors, so no dependencies on other files in the graph are recorded. The script's comments say the generated map defines the `$robots_tag` variable, which an nginx `default.conf` uses. That file is not shown here.

## Notes
- The OFF state deliberately uses `Allow: /` in robots.txt rather than `Disallow: /`. A crawler that can't fetch a page never sees its `noindex`, and the URL can still be listed from links elsewhere.
- The map file is named with a `00-` prefix so nginx loads it before `default.conf`, which uses the variable it defines.
- The map has only a `default` on `$host`, so the value is the same for every request. An empty value makes nginx omit the `add_header`, so the ON case needs no separate nginx code path.
- The script runs on every container start and overwrites both files. It uses `set -eu` and creates the target directories with `mkdir -p`.
- It only accepts `true`, `1`, `yes` or `on` (case-insensitive) as ON. Any other value, including a typo, silently results in OFF.
- A `Sitemap:` line may point to another host. Only a backend with its `sitemap` module serves a sitemap.
