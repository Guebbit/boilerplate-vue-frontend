/**
 * @module
 * Route list for this module's own a11y sweep — the mechanism lives in
 * `tests/support/e2e/a11y-sweep.ts`; this file only names the routes to audit.
 *
 * Co-located so deleting the module deletes its a11y coverage with it.
 * `tests/cross-cutting/a11y-coverage.spec.ts` asserts every routed module has one of these.
 */
import { sweepA11y } from '../../../../../tests/support/e2e/a11y-sweep';

sweepA11y('site', [
    ['privacy', '/en/privacy'],
    ['legal', '/en/legal']
]);
