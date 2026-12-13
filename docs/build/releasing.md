---
type: task
audience: [developer, operator]
---

# Releasing

How a release is cut and why the image is built before the tag. `.github/workflows/release.yml` is
run by hand from the Actions tab (`workflow_dispatch`); nothing releases on its own.

## The order

The image is built and scanned **before** release-please tags the commit, so a red scan means no
release.

```mermaid
flowchart LR
    Detect["detect<br/>merged release PR still<br/>labelled autorelease: pending?"] -->|found| Scan
    Detect -->|none| RP
    Scan["scan<br/>build its merge commit once,<br/>push :sha-SHA, grype the digest"] -->|green| RP
    Scan -->|red| Stop(["no tag, no release<br/>the PR stays pending"])
    RP["release-please<br/>the one call"] -->|release made| Publish
    RP -->|release PR opened or updated| Done([done])
    Publish["publish<br/>same digest gets vX and latest,<br/>signed provenance, sourcemaps"]
```

| Job              | What it does                                                                                                                                                                                            |
| ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `detect`         | Finds the merged release PR that release-please has not tagged yet, and takes its merge commit (the commit release-please will tag, not the branch head)                                                |
| `scan`           | Builds that commit once with buildx, pushes `ghcr.io/<repo>:sha-<sha>` only, then runs Grype on the registry **digest**: a fixable High or worse fails the job. Skipped when nothing is waiting         |
| `release-please` | The only call to it. Runs after `scan`, and also when `scan` was skipped: it then opens or updates the release PR as usual                                                                              |
| `publish`        | Only when a release was made. Checks the tag is the scanned commit, gives the scanned digest `vX` and `latest` with `docker buildx imagetools create`, signs it, attaches the sourcemaps to the Release |

The digest never changes between the scan and the tags: `publish` reads each new tag back and fails
if it is not the scanned digest. For that to hold the pushed image must be an image **index**, which
`sbom: true` in the build makes BuildKit produce; `imagetools create` copies an index as it is, but
wraps a bare manifest in a new index with a new digest.

The signature is `actions/attest-build-provenance` on the digest with `push-to-registry`, so it sits
next to the image in the registry and any OCI registry carries it. Nothing here verifies it at deploy
time; that is the operator's check, and stays alert-only
(the paired backend's `boilerplate-node-backend/docs/operate/deployment-hardening.md`, "Supply-chain provenance").

Every Monday `image-scan.yml` re-scans the digest `latest` points at, so a CVE disclosed after the
release is found without a new release. There is no `latest` before the first release: only a registry "not found" answer then makes the job say so and pass. Any other error (login, permission, network) fails it.

## Tier images

A repository whose `vars.PUBLISH_IMAGE` is `true` (the shop's repositories only; `boilerplate-*` publishes
nothing) also publishes an image on every green push to `main`, by a path that has nothing to do with a release:
the `publish-image` job in `ci.yml`. It pushes `<repository name>:<sha>` and the moving `<repository name>:latest`, with no git tag and
no GitHub Release. `release.yml` and the
`vX` and `latest` tags above are not involved; `release.yml` runs from `main` only.

- It needs the registry settings: the variable `IMAGE_REGISTRY` (host and namespace), the variable
  `IMAGE_REGISTRY_USER` and the secret `IMAGE_REGISTRY_TOKEN`. With `IMAGE_REGISTRY` unset the job is skipped, not failed.
- A scan of the pushed digest is report only; it never holds a merge back.
- Every Monday `image-scan.yml` re-scans the digest each moving `<branch>` tag points at, one cell per tier. A
  missing tag, a login error or a fixable High finding turns that cell red and opens the tracking issue.

## When `scan` is red

A red scan stops before the tag, and the release PR stays `autorelease: pending`.

| The finding is in                       | Do                                                                                                                                                                                                     |
| --------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| A base-image package (openssl, zlib, …) | Re-run the workflow once the fix is published: the Dockerfile's `apk upgrade` layer pulls it. `release.yml` passes the current ISO week, and a CI build has no layer cache, so a re-run upgrades again |
| Our own dependencies or code            | A fix commit cannot land in the pending release: that release is the already merged PR. Abandon it, below                                                                                              |

### Abandon a pending release

1. On the merged release PR, remove the `autorelease: pending` label. `detect` then no longer sees it.
2. Land the fix on `main`. release-please opens a new release PR from the commits since the last tag.
3. If the new PR proposes the wrong version, set `release-as` (or `last-release-sha`) in
   `release-please-config.json`, in the same commit as the fix.

Refused `sha-<sha>` images stay in the registry. Nothing deploys a `sha-` tag.

## State to know about

- `.release-please-manifest.json` says `3.0.0` (the version `package.json` starts at), and the only
  version tag is `v2.1.0`. No `v3.0.0` tag or release exists, and no changelog file. The first
  release-please run decides what it makes of that; check the PR it opens before merging it.
- There is no known-findings baseline for this image: every fixable High or worse finding counts. The
  backend keeps one only for its backup image.
- The registry and signing flow has not run on GitHub yet: the order, the scan on a registry digest
  and the digest-keeping retag were each proved against a local registry, not against GHCR.
