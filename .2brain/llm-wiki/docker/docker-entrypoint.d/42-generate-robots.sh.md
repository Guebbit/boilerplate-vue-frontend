---
source: docker/docker-entrypoint.d/42-generate-robots.sh
generated_at: 2026-12-14T07:34:59.914802+00:00
model: claude-code:claude-sonnet-5-5
---

# docker/docker-entrypoint.d/42-generate-robots.sh

## Purpose
A container-start script that decides whether the deployment may be indexed by search engines. It writes two files: `robots.txt` in the HTML root and an nginx `map` snippet that supplies the `X-Robots-Tag` header value. Indexing is off by default (staging, forks, previews) and on only when `VITE_ROBOTS_INDEX` is truthy. It runs on every container start. Design notes live in `docs/operate/environment.md#robots-and-indexing`.

## Key elements
- **Config variables**
  - `NGINX_HTML_ROOT` defaults to `/usr/share/nginx/html`.
  - `NGINX_CONF_DIR` defaults to `/etc/nginx/conf.d`.
  - `ROBOTS_FILE` is `$HTML_ROOT/robots.txt`.
  - `MAP_FILE` is `$CONF_DIR/00-robots-tag.conf`.
- **`clean()`**: strips control characters (`\000-\037`) from a value, so a newline in an env var can't inject robots.txt rules.
- **`INDEX`**: the cleaned, lowercased `VITE_ROBOTS_INDEX`.
- **`SITEMAP_URL`**: the cleaned `VITE_SITEMAP_URL`.
- **`write_map()`**: writes `map $host $robots_tag { default "<value>"; }` to `MAP_FILE`. The value is the same for every request.
- **`case "$INDEX"`**:
  - **ON** (`true`, `1`, `yes`, `on`): the map value is empty, so no header is sent. robots.txt has `User-agent: *` and `Allow: /`, plus a `Sitemap:` line if `VITE_SITEMAP_URL` is set.
  - **OFF** (anything else, including unset): the map value is `noindex, nofollow`. robots.txt still has `User-agent: *` and `Allow: /`.

## Relationships
No graph neighbors; this script has no dependency-graph links to other files. Per its own comments, the nginx `default.conf` (not part of the graph) reads the `$robots_tag` variable this script defines, which is why the map file is named with a `00-` prefix so nginx loads it first.

## Notes
- The OFF state deliberately **allows** crawling in robots.txt rather than using `Disallow: /`. A crawler that can't fetch a page never sees its `noindex`, so the URL could still be listed from links elsewhere.
- nginx omits an `add_header` whose value is empty, so the ON case needs no separate code path in nginx config.
- The script uses `set -eu`. It creates both target directories with `mkdir -p`, and it overwrites both files on each start.
- A `Sitemap:` line is only written in the ON case. It can point to another host.
- It logs the chosen mode to stdout using `$0`.
