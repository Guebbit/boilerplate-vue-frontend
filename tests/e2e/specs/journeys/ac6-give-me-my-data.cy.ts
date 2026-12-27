// requires-module: account
/**
 * @module
 * AC6 · Give me my data. The customer asks for the GDPR export from the profile, is told a link is
 * on its way, follows the mailed link and gets a JSON file: their profile, their sessions and
 * their ways in — and nothing that is a secret, or somebody else's. The address book and the
 * orders are the shop's half.
 *
 * The file is read from disk, and compared with what the API sent, so the proof is about the
 * thing the person actually receives and not only the response behind it. Needs the mail outbox
 * for the link.
 *
 * On the demo backend a second story ages the link: a week on, the kept file is swept, the same
 * link answers that the export is gone, and asking again mails a new one.
 */
import { exportLinkOf, expectMailTemplate } from '../../../support/e2e/commands';
import { eventually, servedFileName } from '../../../support/e2e/steps';

/** One hour, in milliseconds. */
const HOUR_MS = 60 * 60 * 1000;

/** One day, in milliseconds. */
const DAY_MS = 24 * HOUR_MS;

/** The shapes a secret would take as a key name: none of them may appear anywhere in the export. */
const SECRET_KEY = /password|token|secret|hash/i;

/** The one key that names a list of the person's own tokens (never their secrets), so the pattern above must let it by. */
const TOKEN_LIST_KEY = 'personalTokens';

/** A signed token's shape (three base64url parts, the first starting `eyJ`), wherever it sits. */
const SIGNED_TOKEN = /eyJ(?:[\w-]+\.){2}[\w-]+/;

/** An API key's or a personal token's whole secret (`sk_` or `pat_`, 8, `_`, 43), wherever it sits: only the public name may be in an export. */
const CREDENTIAL_SECRET = /(?:sk|pat)_[\w-]{8}_[\w-]{43}/;

/** The subject of the mail that says an export is ready (the `en` copy). */
const READY_SUBJECT = 'Your data export is ready';

/** How many "export is ready" mails the mailbox holds. */
const readyMails = (): Cypress.Chainable<number> =>
    cy
        .sentSubjects()
        .then((subjects) => subjects.filter((subject) => subject.includes(READY_SUBJECT)).length);

/**
 * Presses the profile's export button and waits for one more "ready" mail than the mailbox held:
 * the build is over by then, so the download page finds the new export.
 */
const askAgainAndAwaitTheMail = (): void => {
    readyMails().then((before) => {
        cy.get('[data-test=profile-export-data] button').click();
        cy.wait('@export').its('response.statusCode').should('equal', 202);
        eventually(readyMails, (count) => count > before, 'a new export-ready mail');
    });
};

/** What the download sends: the export document itself, with no envelope around it. */
interface ExportData {
    exportedAt: string;
    profile: { id: string; email: string };
    sessions: unknown[];
    signInMethods: { providers: unknown[]; twoFactor: unknown[] };
}

/**
 * Every key name in a JSON value, at any depth.
 *
 * @param value - a parsed JSON value
 */
const keysOf = (value: unknown): string[] => {
    if (Array.isArray(value)) return value.flatMap((item: unknown) => keysOf(item));
    if (typeof value !== 'object' || value === null) return [];
    return Object.entries(value).flatMap(([key, inner]) => [key, ...keysOf(inner)]);
};

describe('AC6 · Give me my data', () => {
    beforeEach(() => {
        cy.visit('/en');
        cy.restore();
        cy.visit('/en');
    });

    it('the export file holds the customer’s own profile, sessions and ways in, and no secret or stranger', () => {
        cy.skipUnlessMailbox();
        cy.step('the customer asks for the export from the profile, and is told a link will come');
        cy.loginAs('user');
        cy.visit('/en/profile');
        cy.intercept('POST', '**/account/export').as('export');
        cy.get('[data-test=profile-export-data] button').click();
        cy.wait('@export').its('response.statusCode').should('equal', 202);
        cy.get('[data-test=profile-export-data-requested]').should('be.visible');

        cy.step('the link is mailed, and opening it offers the file');
        cy.intercept('GET', '**/account/export/file').as('download');
        cy.accountOf('user').then(({ email }) => {
            cy.wrap(email).as('email');
            /**
             * No template filter: a live mail sink cannot say which template a mail came from, and
             * this inbox holds only the one the request just caused. `expectMailTemplate` checks the
             * template wherever the outbox can name it.
             */
            cy.emailTo(email).then((mail) => {
                expectMailTemplate(mail, 'account.export-ready');
                cy.wrap(exportLinkOf(mail)).as('firstLink');
                cy.visit(exportLinkOf(mail));
            });
        });
        cy.get('[data-test=account-export-download]').click();
        cy.wait('@download')
            .its('response')
            .then((answer) => {
                const data = answer?.body as ExportData;
                cy.wrap(data.exportedAt).as('firstExportedAt');

                cy.step(
                    'a file lands on disk, under the name the server gave it, with what it sent'
                );
                const name = servedFileName(answer?.headers['content-disposition']);
                expect(name, 'the server names the file').to.match(
                    /^account-export-\d{4}-\d{2}-\d{2}\.json$/
                );
                cy.readFile(`${Cypress.config('downloadsFolder')}/${String(name)}`).should(
                    'deep.equal',
                    data
                );

                cy.step('it is about this customer');
                cy.accountInRole('user').then(({ id, email }) => {
                    expect(data.profile.email).to.equal(email);
                    expect(data.profile.id).to.equal(id);
                });

                cy.step('it lists the sessions, this one included');
                expect(data.sessions, 'the sessions').to.have.length.greaterThan(0);

                cy.step(
                    'it names the ways in the account holds, as facts: linked providers, armed factors'
                );
                expect(data.signInMethods, 'the sign-in methods').to.have.all.keys(
                    'providers',
                    'twoFactor'
                );

                cy.step('it carries no password, token or secret, under any key');
                expect(
                    keysOf(data).filter((key) => key !== TOKEN_LIST_KEY && SECRET_KEY.test(key))
                ).to.deep.equal([]);
                expect(JSON.stringify(data)).not.to.match(SIGNED_TOKEN);
                expect(JSON.stringify(data)).not.to.match(CREDENTIAL_SECRET);

                cy.step('and nothing that belongs to somebody else');
                const everything = JSON.stringify(data);
                for (const role of ['admin', 'editor', 'moderator'] as const) {
                    cy.accountOf(role).then(({ email }) => {
                        expect(everything, `the ${role}’s address`).not.to.contain(email);
                    });
                }
            });

        cy.step('after a reload the profile still says the export is ready, and until when');
        cy.visit('/en/profile');
        cy.get('[data-test=profile-export-data-ready]').should('be.visible');

        cy.step('asking again mails a new link, and the file behind it is a newer export');
        askAgainAndAwaitTheMail();
        /**
         * The link no longer names an export (an account has one), so the new mail carries the
         * same address as the first: the page behind it is what proves the new export.
         */
        cy.get<string>('@firstLink').then((firstLink) => {
            cy.visit(firstLink);
        });
        cy.get('[data-test=account-export-download]').click();
        cy.wait('@download').then(({ response }) => {
            expect(response?.statusCode).to.equal(200);
            cy.get<string>('@firstExportedAt').then((firstExportedAt) => {
                expect(
                    Date.parse((response?.body as ExportData).exportedAt),
                    'a newer export than the first'
                ).to.be.greaterThan(Date.parse(firstExportedAt));
            });
        });
    });

    it('a link older than a week finds its file gone, and a new request mails a new link', () => {
        cy.skipUnlessDemo();
        cy.skipUnlessMailbox();
        cy.step('the customer asks for the export and opens the mailed link once');
        cy.loginAs('user');
        cy.visit('/en/profile');
        cy.intercept('POST', '**/account/export').as('export');
        cy.get('[data-test=profile-export-data] button').click();
        cy.wait('@export').its('response.statusCode').should('equal', 202);
        cy.accountOf('user').then(({ email }) => {
            cy.wrap(email).as('email');
            cy.emailTo(email).then((mail) => {
                cy.wrap(exportLinkOf(mail)).as('firstLink');
            });
        });

        cy.step('a week and an hour pass, and the sweep removes the kept file');
        cy.travel(7 * DAY_MS + HOUR_MS);
        cy.runJob('reap-account-exports').its('result.rows').should('equal', 1);

        cy.step('signed in again, the old link says there is no export');
        cy.logout();
        cy.loginAs('user');
        cy.get<string>('@firstLink').then((firstLink) => {
            cy.visit(firstLink);
        });
        /**
         * The page reads the status first: with the export swept there is none, and the download
         * is held back rather than offered to fail.
         */
        cy.get('[data-test=account-export-none]').should('be.visible');
        cy.contains('An export is kept for a few days').should('be.visible');
        cy.get('[data-test=account-export-download]').should('be.disabled');

        cy.step('asking again mails a new link, and that file downloads');
        cy.visit('/en/profile');
        askAgainAndAwaitTheMail();
        cy.intercept('GET', '**/account/export/file').as('download');
        /**
         * The link no longer names an export (an account has one), so the new mail carries the
         * same address as the first: the page behind it is what proves the new export.
         */
        cy.get<string>('@firstLink').then((firstLink) => {
            cy.visit(firstLink);
        });
        cy.get('[data-test=account-export-download]').click();
        cy.wait('@download').its('response.statusCode').should('equal', 200);
    });
});
