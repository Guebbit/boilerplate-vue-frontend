/**
 * @module
 * THE registry: which domains this build serves.
 *
 * Adding a domain is one folder under `src/modules/` plus one line here. Removing one is `rm -rf`
 * plus deleting its line — and if anything else breaks, that break is real coupling worth seeing
 * rather than a chore worth automating away.
 *
 * Order decides the order route records are spliced into the tree, which vue-router's own ranking
 * makes irrelevant for distinct paths. Keep it alphabetical so diffs stay boring.
 */

import type { AppModule } from '@/kernel/registry';
import adminKey from '@/modules/admin-key/module';
import notes from '@/modules/notes/module';
import site from '@/modules/site/module';

/**
 * Every domain module wired into this build, in the order their routes are spliced in.
 */
export const enabledModules: AppModule[] = [adminKey, notes, site];
