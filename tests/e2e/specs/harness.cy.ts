// requires-module: none
/**
 * @module
 * The journey harness itself: `cy.travel`, the session mode, the persona and staff accounts, a
 * second device, the webhook sink, the job lever, and the browser helpers. A journey spec leans
 * on them, so they are proven once here rather than by whichever journey lands first. The
 * shop-only levers are on the shop tier. `cy.step`'s failure prefix is a pure function,
 * tested in `tests/unit/scripts/e2e/step-prefix.spec.ts`.
 *
 * The clock, the sink and the job lever are demo-only (the backend's `/__test/*` and a listener
 * this process hosts), so those cases open with `cy.skipUnlessDemo()`; the rest run on both profiles.
 */
import {
    loginDevice,
    refreshDevice,
    requestAsDevice,
    webhookSink
} from '../../support/e2e/harness';
import { eventually } from '../../support/e2e/steps';

/** The one slice of `GET /webhooks/deliveries` the sink case reads. */
interface DeliveriesBody {
    items: { id: string; eventType: string }[];
}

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

    describe('the session mode', () => {
        it('is the one the journeys were told, so a mode-specific skip skips the right mode', () => {
            cy.env(['apiUrl', 'sessionMode']).then(({ apiUrl, sessionMode }) =>
                cy
                    .request<{ session: { mode: string } }>(`${String(apiUrl)}/config`)
                    .its('body.session.mode')
                    .should('equal', sessionMode)
            );
        });
    });

    describe('the persona accounts', () => {
        it('are all described by the backend, the two-factor one with its backup codes', () => {
            for (const role of [
                'unverified',
                'twoFactor',
                'pendingEmail',
                'banned',
                'secondUser'
            ] as const)
                cy.accountOf(role).should((account) => {
                    expect(account.email, role).to.contain('@');
                });

            cy.accountOf('twoFactor').should((account) => {
                expect(account.backupCodes, 'backup codes').to.have.length(5);
            });
        });

        it('can sign in as the unverified and the pending-email accounts', () => {
            cy.loginAs('unverified');
            cy.get('[data-test=user-menu]').should('exist');
            cy.logout();

            cy.loginAs('pendingEmail');
            cy.get('[data-test=user-menu]').should('exist');
        });

        it('stops the two-factor account at the challenge', () => {
            cy.visit('/en/login');
            cy.accountOf('twoFactor').then((account) => {
                cy.get('[type=email]').type(account.email);
                cy.get('[type=password]').type(account.password);
            });
            cy.get('form').submit();

            cy.get('#two-factor-challenge-page').should('exist');
        });

        it('refuses the banned account a session', () => {
            cy.visit('/en/login');
            cy.accountOf('banned').then((account) => {
                cy.get('[type=email]').type(account.email);
                cy.get('[type=password]').type(account.password);
            });
            cy.get('form').submit();

            cy.url().should('include', '/login');
            cy.get('[data-test=user-menu]').should('not.exist');
        });
    });

    describe('the staff accounts', () => {
        it('are all described by the backend', () => {
            for (const role of ['manager', 'support', 'operator'] as const)
                cy.accountOf(role).should((account) => {
                    expect(account.email, role).to.equal(`${role}@example.com`);
                });
        });

        it('each sign in through the real form', () => {
            for (const role of ['manager', 'support', 'operator'] as const) {
                cy.loginAs(role);
                cy.get('[data-test=user-menu]').should('exist');
                cy.logout();
            }
        });
    });

    describe('a second device', () => {
        it('holds its own session: refreshes, acts, and is refused once signed out everywhere', () => {
            loginDevice('user').then((device) => {
                cy.step('acts with its own bearer token');
                requestAsDevice(device, 'GET', '/account/sessions')
                    .its('status')
                    .should('equal', 200);

                cy.step('refreshes with its own cookie');
                refreshDevice(device).then((refreshed) => {
                    expect(refreshed.status).to.equal(200);

                    cy.step('signs out everywhere, and its next refresh is refused');
                    requestAsDevice(refreshed.device, 'DELETE', '/account/sessions')
                        .its('status')
                        .should('equal', 204);
                    refreshDevice(refreshed.device).its('status').should('equal', 401);
                });
            });
        });
    });

    describe('the webhook sink', () => {
        it('receives a replayed delivery, signed with the seeded subscription secret', () => {
            cy.skipUnlessDemo();

            webhookSink.clear();

            cy.step('publishes a note, which the seeded subscription is told about');
            cy.createNote().then((note) => cy.apiAs('admin', 'POST', `/notes/${note.id}/publish`));
            eventually(
                () => cy.apiAs<DeliveriesBody>('admin', 'GET', '/webhooks/deliveries'),
                (deliveries) => deliveries?.items[0]?.eventType === 'note.published',
                'a delivery of the published note'
            ).then((deliveries) => {
                expect(deliveries?.items[0]?.eventType, 'newest delivery').to.equal(
                    'note.published'
                );

                // The demo has no broker: the delivery waits as `pending` until the sweep sends it.
                cy.runJob('sweep-webhook-retries');
                eventually(
                    () => webhookSink.requests(),
                    (requests) => requests.length > 0,
                    'a request at the sink'
                ).should('have.length.greaterThan', 0);
                webhookSink.clear();

                cy.step('replays that delivery');
                cy.apiAs('admin', 'POST', `/webhooks/deliveries/${deliveries!.items[0].id}/replay`);
            });

            cy.step('reads what arrived');
            webhookSink.requests().then((requests) => {
                expect(requests, 'requests at the sink').to.have.length(1);
                expect(requests[0].signatureValid, 'signature verifies').to.equal(true);
                expect(JSON.parse(requests[0].body), 'a real event').to.have.property('type');
            });
        });
    });

    describe('the job lever', () => {
        it('runs reap-account-exports on demand, and refuses a job it does not carry', () => {
            cy.skipUnlessDemo();

            cy.runJob('reap-account-exports').should('deep.equal', {
                job: 'reap-account-exports',
                result: { rows: 0, files: 0 }
            });
            cy.env(['apiUrl']).then(({ apiUrl }) => {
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

            cy.window().then((win) => win.open('/en/terms', '_blank'));

            cy.get('@windowOpen').should('be.calledOnceWith', '/en/terms', '_blank');
        });
    });
});
