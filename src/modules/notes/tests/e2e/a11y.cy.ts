/**
 * @module
 * Cypress a11y sweep route list for the note module, run through the shared `sweepA11y`
 * helper: the signed-in screens as the demo editor (authoring is staff-only), and the one public screen as
 * an anonymous visitor.
 *
 * Co-located so deleting the module deletes its a11y coverage with it —
 * `tests/cross-cutting/a11y-coverage.spec.ts` asserts every routed module has one of these, so
 * the split cannot quietly lose a domain.
 *
 * The detail and edit pages need a note id. The backend's demo scenario seeds the editor a
 * draft, a published and an archived note at pinned ids (its `<paired-backend>/scenarios/notes.ts`), so no
 * note is created here; the public page reads the admin's published one.
 */
import { sweepA11y } from '../../../../../tests/support/e2e/a11y-sweep';

/** The editor's seeded published note. */
const EDITOR_PUBLISHED = '65e1a0000000000000000e01';

/** The admin's seeded published note, which the public page reads. */
const ADMIN_PUBLISHED = '65e1a0000000000000000e04';

sweepA11y(
    'note',
    [
        ['list', '/en/notes'],
        ['create', '/en/notes/create'],
        {
            /**
             * Submitted empty: every field shows its error, and an error message has to be
             * associated with its field (`aria-describedby`) and announced, not only coloured.
             */
            name: 'create, submitted empty',
            route: '/en/notes/create',
            prepare: () => {
                cy.get('form button[type=submit]').click();
                cy.get('.v-messages__message').should('be.visible');
            }
        },
        ['detail', `/en/notes/${EDITOR_PUBLISHED}`],
        ['edit', `/en/notes/${EDITOR_PUBLISHED}/edit`]
    ],
    'editor'
);

sweepA11y('note, public', [['published note', `/en/notes/published/${ADMIN_PUBLISHED}`]]);
