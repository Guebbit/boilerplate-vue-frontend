/**
 * @module
 * The Lighthouse case of the note module: the one public page, a published note read by a
 * guest. See `docs/build/lighthouse.md#cases-live-with-modules`.
 */
import type { LighthouseCase } from '../../../../tests/support/lighthouse/case';

/** The cases this module contributes. */
export const lighthouseCases: readonly LighthouseCase[] = [
    {
        // The admin's seeded published note (the backend demo scenario's pinned id).
        name: 'note/published',
        route: '/en/notes/published/65e1a0000000000000000e04'
    }
];
