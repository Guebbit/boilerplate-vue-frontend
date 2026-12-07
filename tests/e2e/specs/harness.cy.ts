// requires-module: none
/**
 * @module
 * The journey harness itself: `cy.travel`, the job lever and the browser
 * helpers. A journey spec leans on them, so they are proven once here rather than by whichever
 * journey lands first. `cy.step`'s failure prefix is a pure function, tested in
 * `tests/unit/scripts/e2e/step-prefix.spec.ts`.
 *
 * The clock and the job lever are demo-only (the backend's `/__test/*`), so those cases open
 * with `cy.skipUnlessDemo()`; the rest run on both profiles.
 */

/** One hour, in milliseconds. */
const HOUR_MS = 3_600_000;

/** Real time that passes between two reads of the clock. */
const DRIFT_MS = 5000;

/**
 * The demo clock's offset from real time, in milliseconds.
 *
 * @returns a chain yielding the backend's `offsetMs`
 */
const clockOffset = (): Cypress.Chainable<number> =>
    cy
        .env(['apiUrl'])
        .then(({ apiUrl }) => cy.request(`${String(apiUrl)}/__test/clock`))
        .then((response) => (response.body as { offsetMs: number }).offsetMs);

describe('The journey harness', () => {
    beforeEach(() => {
        cy.visit('/en');
        cy.restore();
    });

    describe('cy.travel', () => {
        it('moves the backend clock forward, and a restore puts it back', () => {
            cy.skipUnlessDemo();

            clockOffset().should('be.lessThan', DRIFT_MS);

            cy.step('jumps an hour ahead');
            cy.travel(HOUR_MS);
            clockOffset().should('be.gte', HOUR_MS - DRIFT_MS);

            cy.step('restores');
            cy.restore();
            clockOffset().should('be.lessThan', DRIFT_MS);
        });
    });

    describe('the job lever', () => {
        /**
         * No job can be run for real here: the lever carries only the jobs the enabled modules
         * declare, `notes` declares none, and the app's own reapers (`reap:quarantine`,
         * `sweep:outbox`, …) are not module jobs. So what is provable is the list and the 404;
         * a tier whose module declares a job adds a case that runs it with `cy.runJob`.
         */
        it('lists the declared jobs, and refuses a job it does not carry', () => {
            cy.skipUnlessDemo();

            cy.env(['apiUrl']).then(({ apiUrl }) => {
                cy.request(`${String(apiUrl)}/__test/jobs`)
                    .its('body.jobs')
                    .should('be.an', 'array');
                cy.request({
                    method: 'POST',
                    url: `${String(apiUrl)}/__test/jobs/not-a-job`,
                    failOnStatusCode: false
                })
                    .its('status')
                    .should('equal', 404);
            });
        });
    });

    describe('the browser helpers', () => {
        it('reads back the clipboard after a grant', () => {
            cy.visit('/en');
            // The clipboard refuses a document nobody has acted on: a real click gives it focus.
            cy.get('body').realClick();
            cy.grantClipboard();

            cy.window().then((win) =>
                win.navigator.clipboard
                    .writeText('copied by the harness')
                    .then(() => win.navigator.clipboard.readText())
                    .then((text) => expect(text).to.equal('copied by the harness'))
            );
        });

        it('stubs window.open so an opening can be asserted instead of followed', () => {
            cy.visit('/en');
            cy.stubWindowOpen();

            cy.window().then((win) => win.open('/en/login', '_blank'));

            cy.get('@windowOpen').should('be.calledOnceWith', '/en/login', '_blank');
        });
    });
});
