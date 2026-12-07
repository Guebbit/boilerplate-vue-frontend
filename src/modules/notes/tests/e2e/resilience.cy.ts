/**
 * The note module's own share of the shell's resilience sweep
 * (`tests/e2e/specs/resilience.cy.ts`): list, detail, edit and the public page render, log nothing
 * unexpected and fit the viewport. It names no value, for the reason the central file gives.
 */
import { assertRouteIsHealthy } from '../../../../../tests/support/e2e/resilience';

/** The seeded published note. */
const PUBLISHED = '65e1a0000000000000000e01';

/** The seeded welcome note, which the public page reads. */
const WELCOME = '65e1a0000000000000000e04';

describe('the note pages render whatever they hold', () => {
    describe('signed in', () => {
        beforeEach(() => {
            cy.visit('/en');
            cy.restore();
            cy.loginAs('admin');
        });

        it('serves the list quietly and inside the viewport', () => {
            assertRouteIsHealthy('/en/notes', '#notes-list-page');
        });

        it('serves the detail quietly and inside the viewport', () => {
            assertRouteIsHealthy(`/en/notes/${PUBLISHED}`, '#note-target');
        });

        it('serves the edit form quietly and inside the viewport', () => {
            assertRouteIsHealthy(`/en/notes/${PUBLISHED}/edit`, '#note-edit-page');
        });
    });

    it('serves the public page to a guest quietly and inside the viewport', () => {
        cy.visit('/en');
        cy.restore();
        assertRouteIsHealthy(`/en/notes/published/${WELCOME}`, '#note-published-page');
    });
});
