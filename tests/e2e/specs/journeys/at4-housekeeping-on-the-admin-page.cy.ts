// requires-module: account, observability
/**
 * @module
 * AT4 · Housekeeping on the admin page. The administrator of a tenant who is also the
 * installation's operator (the seeded `root` holds both memberships) refreshes the overview,
 * reads the platform audit trail (incidents only) through its filters, and opens, reads and
 * closes the realtime stream.
 *
 * Needs the operator's platform key for all of it.
 */
import { refuseALogin } from '../../../support/e2e/steps';

/**
 * The slice of `GET /observability/health` this story reads: each worker queue's parked depth,
 * each scheduled job, and the outbox's two counts.
 */
interface HealthLike {
    queues?: { name: string; parked: number }[];
    jobs?: { name: string }[];
    outbox?: { pending: number; dead: number };
}

/** The slice of `GET /observability/metrics/overview` this story reads: the totals modules add. */
interface OverviewLike {
    figures?: { key: string; value?: number }[];
}

describe('AT4 · Housekeeping on the admin page', () => {
    beforeEach(() => {
        cy.visit('/en');
        cy.restore();
        cy.visit('/en');
    });

    it('refreshes, filters the platform audit trail and drives the stream', () => {
        // The operator's trail lists incidents only: the story makes one for the tab to show.
        refuseALogin();
        cy.loginAs('admin');

        cy.step('the overview refresh asks the API again and answers');
        cy.intercept('GET', '**/observability/health').as('health');
        cy.intercept('GET', '**/observability/metrics/overview').as('overview');
        cy.visit('/en/admin');
        cy.wait('@health');
        cy.wait('@overview');
        cy.get('[data-test=admin-overview-refresh]').should('not.be.disabled').click();
        cy.wait('@health').then(({ response }) => {
            expect(response?.statusCode).to.equal(200);
            cy.wrap((response?.body as HealthLike).queues ?? []).as('queues');
            cy.wrap((response?.body as HealthLike).jobs ?? []).as('jobs');
            cy.wrap((response?.body as HealthLike).outbox).as('outbox');
        });
        cy.wait('@overview').then(({ response }) => {
            expect(response?.statusCode).to.equal(200);
            cy.wrap((response?.body as OverviewLike).figures ?? []).as('figures');
        });

        cy.step('a row per total the modules add, `users.total` among them, each in words');
        cy.get<NonNullable<OverviewLike['figures']>>('@figures').then((figures) => {
            const users = figures.findIndex(({ key }) => key === 'users.total');
            expect(users, 'a `users.total` figure').to.be.at.least(0);
            cy.get('[data-test=figure-row]').should('have.length', figures.length);
            cy.get('[data-test=figure-row]')
                .eq(users)
                .find('dd')
                .should('have.text', String(figures[users].value));
        });
        /**
         * A row still showing its key means a label was renamed in one repo only: the backend's key
         * and the frontend's `figure.<key>` must change together.
         */
        cy.get('[data-test=figure-row]').each(($row) => {
            expect($row.find('dt').text()).not.to.match(/^[a-z-]+\.\w+$/);
        });

        cy.step('a row per worker queue the broker answered for, and none where it is off');
        /**
         * The queues exist only when the broker is enabled (`NODE_RABBITMQ_ENABLED`), which the demo
         * backend and the live recipe both leave off; the page must agree with whatever was sent.
         */
        cy.get<{ name: string }[]>('@queues').then((queues) => {
            cy.get('[data-test=parked-queue-row]').should('have.length', queues.length);
        });

        cy.step('a row per scheduled job the API lists, or the words for none');
        /**
         * Which jobs are listed depends on what has run on this stack (a demo backend records none),
         * so the page must agree with whatever was sent, whichever way.
         */
        cy.get<{ name: string }[]>('@jobs').then((jobs) => {
            if (jobs.length === 0) {
                cy.get('[data-test=jobs-empty]').should('exist');
                cy.get('[data-test=job-row]').should('not.exist');
            } else {
                cy.get('[data-test=job-row]').should('have.length', jobs.length);
            }
        });

        cy.step('the outbox counts on the page are the ones the API sent');
        cy.get<{ pending: number; dead: number } | undefined>('@outbox').then((outbox) => {
            expect(outbox, 'the API answers `outbox`').to.not.equal(undefined);
            cy.get('[data-test=outbox-pending] dd').should('have.text', String(outbox?.pending));
            cy.get('[data-test=outbox-dead] dd').should('have.text', String(outbox?.dead));
        });

        cy.step('the platform audit tab filters by action, then resets');
        cy.get('[data-test=admin-tab-audit]').click();
        cy.get('[data-test=list-row]').should('have.length.gte', 1);
        cy.get('[data-test=filter-action] input').type('auth.login');
        cy.get('[data-test=search-submit]').click();
        /**
         * Retried as one assertion: the list is refetched on the press, and a read at once can be
         * the page from before it.
         */
        cy.get('[data-test=list-row]').should(($rows) => {
            expect($rows.length).to.be.greaterThan(0);
            for (const row of $rows) expect(row.textContent).to.contain('auth.login');
        });
        cy.get('[data-test=filter-action] input').clear();
        cy.get('[data-test=filter-action] input').type('no.such.action');
        cy.get('[data-test=search-submit]').click();
        cy.contains('Showing 0 of 0 events').should('exist');
        cy.get('[data-test=list-row]').should('not.exist');
        // A search that failed empties the table too, and says so in an alert.
        cy.get('#admin-page [role=alert]').should('not.exist');
        cy.get('[data-test=search-reset]').click();
        cy.get('[data-test=list-row]').should('have.length.gte', 1);

        cy.step('the realtime stream connects, shows raw events, and disconnects');
        cy.visit('/en/playground/realtime');
        cy.get('[data-test=realtime-connect]').click();
        cy.get('[data-test=realtime-status]').should('contain.text', 'open');
        cy.get('[data-test=realtime-feed-summary]').should('contain.text', 'snapshot');
        cy.get('[role=log] pre').should('not.exist');
        cy.get('[data-test=realtime-raw-events] input').check({ force: true });
        cy.get('[role=log] pre').should('contain.text', 'uptimeSeconds');
        cy.get('[data-test=realtime-disconnect]').click();
        cy.get('[data-test=realtime-status]').should('contain.text', 'closed');
    });
});
