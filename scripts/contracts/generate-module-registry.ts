#!/usr/bin/env tsx
/*
 * `npm run gen:module-registry` — writes `src/modules.generated.ts` from the module folders
 * (`scripts/module-registry.ts`). `--check` reports drift instead of writing.
 */

import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { moduleRegistryFor } from '../module-registry';
import { writeOrCheck } from './generated-file';

/** This checkout's `src/`, two levels up from `scripts/contracts/`. */
const SOURCE_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..', 'src');

writeOrCheck(
    path.join(SOURCE_ROOT, 'modules.generated.ts'),
    moduleRegistryFor(path.join(SOURCE_ROOT, 'modules')),
    'the module folders',
    'npm run regenerate'
);
