/**
 * @module
 * Cypress visual-regression route list for the note module, run through the shared
 * `sweepVisual` helper: the list and the detail as the admin key, and the public page as a guest.
 * The backend's demo scenario seeds the pinned ids below.
 *
 * Not part of `npm run complete`: run with `npm run test:e2e:visual`, and re-record with
 * `npm run test:e2e:visual:update` only after LOOKING at the diff image. Baselines are recorded
 * inside the pinned image only (`docs/build/visual-regression.md`).
 */
import { sweepVisual } from '../../../../../tests/support/e2e/visual-sweep';

/** The seeded published note. */
const PUBLISHED = '65e1a0000000000000000e01';

/** The seeded welcome note, which the public page reads. */
const WELCOME = '65e1a0000000000000000e04';

sweepVisual(
    'note',
    [
        ['list', '/en/notes', '#notes-list-page'],
        ['detail', `/en/notes/${PUBLISHED}`, '#note-target']
    ],
    'admin'
);

sweepVisual('note-public', [
    ['published', `/en/notes/published/${WELCOME}`, '#note-published-page']
]);
