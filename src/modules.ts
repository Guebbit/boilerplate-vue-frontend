/**
 * @module
 * THE registry: which domains this build serves. The list itself is generated, so nothing here
 * names a module: adding a domain is a folder under `src/modules/` plus `npm run regenerate`, and
 * removing one is `rm -rf` plus the same. If anything else breaks, that break is real coupling
 * worth seeing rather than a chore worth automating away.
 *
 * Order decides the order route records are spliced into the tree, which vue-router's own ranking
 * makes irrelevant for distinct paths. The generator lists a module after the ones it
 * `dependsOn`, then alphabetically (`scripts/module-registry.ts`).
 */

export { enabledModules } from './modules.generated';
