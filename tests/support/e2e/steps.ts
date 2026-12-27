/// <reference types="cypress" />

import { parse } from 'content-disposition';
import type { MailedEmail } from '../../../scripts/e2e/mail-message';
import { requestAsDevice, type Device, type DeviceResponse } from './harness';

/**
 * Steps several journeys walk the same way: signing up, signing in, reading an audit row.
 *
 * Plain functions over `cy`, not commands: they name no state of their own, and a journey reads
 * `addToCart('product.rich')` where a command would hide that the storefront is being driven. A
 * story's own steps stay in its spec; only what two stories do identically lands here.
 */

/**
 * Makes one audit incident: a sign-in refused for a wrong password, as the demo customer.
 *
 * The operator's trail lists incidents only (a refused sign-in is one, a successful one is not),
 * so a journey that reads that trail starts by making something for it to show. A plain request,
 * not the login form: the story under test is not this sign-in.
 */
export const refuseALogin = (): void => {
    cy.accountOf('user').then(({ email }) => {
        cy.env(['apiUrl']).then(({ apiUrl }) => {
            cy.request({
                method: 'POST',
                url: `${String(apiUrl)}/account/login`,
                body: { email, password: 'Definitely_Wrong1!' },
                failOnStatusCode: false
            });
        });
    });
};

/**
 * Fills the signup form already on screen and submits it — the half `signUp` shares with a story
 * that reached the form by clicking through to it.
 *
 * @param email - the new account's address
 * @param password - a password that clears the strength rule
 */
export const fillSignupForm = (email: string, password: string): void => {
    cy.get('[type=email]').should('not.be.disabled').clear();
    cy.get('[type=email]').type(email);
    cy.get('[type=password]').eq(0).type(password);
    cy.get('[type=password]').eq(1).type(password);
    // Specifically the required one: the optional analytics checkbox shares the form.
    cy.get('[data-test=signup-terms-accepted] input[type=checkbox]').check();
    cy.get('#signup-page button[type="submit"]').click();
};

/**
 * Creates an account through the signup form and leaves the page on Home, signed in and
 * unverified — `POST /account/signup` sets the session itself.
 *
 * @param email - the new account's address
 * @param password - a password that clears the strength rule
 */
export const signUp = (email: string, password: string): void => {
    cy.visit('/en/signup');
    fillSignupForm(email, password);
    cy.get('#home-page').should('exist');
};

/**
 * Fills in the login form already on screen and submits it, then waits for the redirect that leaves
 * the login page (a click made before it can be overwritten by it).
 *
 * @param email - the account's address
 * @param password - its password
 */
export const submitLoginForm = (email: string, password: string): void => {
    cy.get('[type=email]').should('not.be.disabled').clear();
    cy.get('[type=email]').type(email);
    cy.get('[type=password]').clear();
    cy.get('[type=password]').type(password);
    cy.get('form').submit();
    cy.url().should('not.include', '/login');
};

/**
 * Signs in through the login form with credentials the seed does not know — an account a journey
 * made itself. `cy.loginAs` covers the seeded ones.
 *
 * @param email - the account's address
 * @param password - its password
 */
export const signInWith = (email: string, password: string): void => {
    cy.visit('/en/login');
    submitLoginForm(email, password);
};

/** How many times {@link eventually} reads before it fails. */
const EVENTUALLY_ATTEMPTS = 20;

/**
 * Reads until `isDone` likes what came back, half a second apart — for a consequence the backend
 * reaches through an event rather than inside the request that caused it (a refund after a
 * cancel). The test fails on the last read that does not show it, so a bare call is a check.
 *
 * @param read - one read of the thing
 * @param isDone - whether the read shows the consequence
 * @param what - what is waited for, as the failure names it
 * @param attemptsLeft - how many reads remain, this one included
 */
export const eventually = <T>(
    read: () => Cypress.Chainable<T>,
    isDone: (value: T) => boolean,
    what: string,
    attemptsLeft = EVENTUALLY_ATTEMPTS
): Cypress.Chainable<T> =>
    read().then((value) => {
        const done = isDone(value);
        if (done || attemptsLeft <= 1) {
            expect(done, what).to.equal(true);
            return cy.wrap(value, { log: false });
        }
        // eslint-disable-next-line cypress/no-unnecessary-waiting -- the consequence has no event the browser can wait on
        return cy.wait(500).then(() => eventually(read, isDone, what, attemptsLeft - 1));
    });

/**
 * Whether a mail carries a confirmation link other than `known` — how the spec tells the second
 * mail from the first when both sit in one inbox.
 *
 * @param known - the link already seen
 */
export const carriesAnotherLink =
    (known: string) =>
    (email: MailedEmail): boolean =>
        email.lines?.some(
            (line) => line.startsWith('linkUrl: ') && line !== `linkUrl: ${known}`
        ) === true;

/**
 * The ids of the rows a staff list shows right now, in order — read off each row's "view" link, so
 * no title or email is copied into a spec.
 *
 * @returns a chain yielding the ids
 */
export const listedIds = (): Cypress.Chainable<string[]> =>
    cy.get('body').then(($body) =>
        $body
            .find('[data-test=row-view]')
            .toArray()
            .map((link) => String(link.getAttribute('href')).split('/').at(-1) ?? '')
    );

/**
 * Presses "search" and waits until the list has finished answering. Needs `cy.trackNetwork()`
 * to have been called before the visit.
 */
export const submitSearch = (): void => {
    cy.get('[data-test=search-submit]').click();
    cy.settleNetwork();
};

/**
 * Presses "reset" and waits until the list has finished answering.
 */
export const resetSearch = (): void => {
    cy.get('[data-test=search-reset]').click();
    cy.settleNetwork();
};

/**
 * Solves the human check the page is showing, the way a visitor does: ticks the box and waits for
 * the proof-of-work to finish. Only the antibot run has one to solve (`*.antibot.cy.ts`).
 *
 * The widget is the `altcha` package's custom element, which renders into the light DOM: its box is
 * a plain checkbox, and the element flags itself `data-state="verified"` once the token is ready.
 * The hosting form reads that token on its next submit, so the caller presses its own button after.
 *
 * `force`: the widget draws its own tick (an svg) over the real input, which Cypress reads as the
 * input being covered.
 */
export const solveHumanCheck = (): void => {
    cy.get('[data-test=human-check-altcha] input[type=checkbox]').check({ force: true });
    cy.get('[data-test=human-check-altcha] [data-state=verified]').should('exist');
};

/**
 * The hrefs of the open administration menu, then closes it.
 *
 * @returns a chain yielding the hrefs
 */
export const adminMenuLinks = (): Cypress.Chainable<string[]> => {
    cy.get('[data-test=admin-menu]').click();
    return cy
        .get('[role=menu] a')
        .then(($links) => $links.toArray().map((link) => link.getAttribute('href') ?? ''))
        .then((hrefs) => {
            cy.get('body').type('{esc}');
            return cy.wrap(hrefs, { log: false });
        });
};

/**
 * Follows an address the signed-in role may not use: the router sends the visitor Home with a
 * notice, and the page never renders.
 *
 * @param path - the locale-prefixed address
 */
export const isTurnedBack = (path: string): void => {
    cy.visit(path);
    cy.get('#home-page').should('exist');
    cy.location('pathname').should('equal', '/en');
    cy.get('.v-alert').should('exist');
};

/**
 * One call from a second device that the backend must refuse: asserts the status and, when given,
 * the first error's code.
 *
 * @param device - the device making the call
 * @param method - the HTTP verb
 * @param path - the path after the API base, leading slash included
 * @param body - a JSON body, for the verbs that carry one
 * @param status - the refusal's HTTP status
 * @param code - the `errors[0].code` it must carry
 */
export const refusedWith = (
    device: Device,
    method: string,
    path: string,
    body: Record<string, unknown> | undefined,
    status: number,
    code?: string
): Cypress.Chainable<DeviceResponse> =>
    requestAsDevice(device, method, path, body).then((response) => {
        expect(response.status, `${method} ${path}`).to.equal(status);
        if (code !== undefined)
            expect(
                (response.body as { errors?: { code?: string }[] } | null)?.errors?.[0]?.code,
                `${method} ${path} error code`
            ).to.equal(code);
    });

/**
 * The file name a download response gives itself, quoted or not (Express sends it unquoted when it
 * is a plain token). https://github.com/jshttp/content-disposition
 *
 * @param header - the response's `content-disposition` header
 */
export const servedFileName = (header: unknown): string | undefined =>
    typeof header === 'string' ? parse(header).parameters.filename : undefined;

/** One audit row, as far as the history journeys read it. */
export interface AuditRowLike {
    action: string;
    outcome: string;
    actorRole: string;
    targetId?: string;
    metadata?: { reason?: string; mode?: string; from?: string; to?: string };
}

/**
 * Every audit row the shop holds for one target, newest first, as the admin API serves them.
 *
 * @param targetId - the order, user or note the rows were written against
 * @returns a chain yielding the rows, up to one page of the contract's largest size
 */
export const auditRowsFor = (targetId: string): Cypress.Chainable<AuditRowLike[]> =>
    cy
        .apiAs<{ items: AuditRowLike[] }>('admin', 'GET', `/audit?target=${targetId}&pageSize=100`)
        .then((list) => list?.items ?? []);

/**
 * Waits until a row for `action` exists: the audit write follows the request, not inside it.
 *
 * @param targetId - the order, user or note
 * @param action - the dotted action name
 * @returns a chain yielding the target's rows once one is `action`
 */
export const auditHas = (targetId: string, action: string): Cypress.Chainable<AuditRowLike[]> =>
    eventually(
        () => auditRowsFor(targetId),
        (rows) => rows.some((row) => row.action === action),
        `an audit row ${action} for ${targetId}`
    );
