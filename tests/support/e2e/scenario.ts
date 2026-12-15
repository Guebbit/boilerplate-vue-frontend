/// <reference types="cypress" />

import type { E2ERole, ScenarioAccount, ScenarioDescription } from '../scenario-description';

/**
 * What the running backend says it seeded: the logins, and one row id per guarantee name.
 *
 * The specs run against whichever backend the profile supplied, and an id is that backend's
 * private choice — `Id` is deliberately format-free in the shared contract, so a spec naming one
 * has adopted a constraint the contract refused to make. This is the answer: the backend
 * PUBLISHES a name per row it promises (`order.paid`, `product.rich`, …) and a spec asks for the
 * name. It is also the only way to reach an order at all, since the paired backend produces its
 * order book by driving real checkouts and mints those ids when the shop is built.
 *
 * Two sources, one shape:
 *
 * | profile | where it comes from                                                                 |
 * | ------- | ----------------------------------------------------------------------------------- |
 * | demo    | `GET /__test/scenario`, the demo control surface                                    |
 * | live    | the file `LIVE_RESET_COMMAND` wrote (`{describeTo}`) — the reset is the only thing   |
 * |         | that fetches it, so a checkout that never resets has no description and says so      |
 */

/** What a profile with nothing to say about itself answers — see {@link seedAccount}'s throw. */
const NOTHING_DESCRIBED: ScenarioDescription = { scenario: null, accounts: {}, subjects: {} };

/**
 * The description for the spec file currently running.
 *
 * Loaded once in the `before` hook at the bottom and re-read by `cy.restore()`, rather than
 * fetched where it is used: `seedAccount()` is read SYNCHRONOUSLY by two dozen spec lines that
 * type an address into a login form, and Cypress has no synchronous way to ask anything. The same
 * arrangement `commands.ts` uses for `__APP_CONFIG`.
 */
let current: ScenarioDescription = NOTHING_DESCRIBED;

/** Ask whichever source this profile has. Only ever called through {@link loadScenario}. */
const fetchScenario = (): Cypress.Chainable<ScenarioDescription> =>
    cy.env(['liveProfile', 'apiUrl']).then(({ liveProfile, apiUrl }) =>
        liveProfile === true
            ? // Absent until a reset has written one, which is a state rather than a failure: a
              // live checkout with no `LIVE_RESET_COMMAND` never resets and never describes.
              cy
                  .task<ScenarioDescription | null>('readScenarioFile')
                  .then((described) => described ?? NOTHING_DESCRIBED)
            : cy
                  .request(`${String(apiUrl)}/__test/scenario`)
                  .then((response) => response.body as ScenarioDescription)
    );

/**
 * Re-read the description and keep it. Called by `cy.restore()` — a different scenario promises
 * different rows — and once per spec file by the hook below.
 */
export const loadScenario = (): Cypress.Chainable<ScenarioDescription> =>
    fetchScenario().then((description) => {
        current = description;
        return description;
    });

/**
 * One seeded account's credentials, as the running backend resolved them.
 *
 * Read from the backend rather than kept as a literal here: the passwords are overridable per
 * deployment (`NODE_SEED_*_PASSWORD`), and a copy in this repo is a copy that can disagree with
 * the login form it is typed into. Synchronous, which is why {@link current} is loaded ahead of
 * every spec rather than on demand.
 *
 * @param role - which seeded account
 * @throws {Error} when this profile has not described itself, naming what would fix it
 */
export const seedAccount = (role: E2ERole): ScenarioAccount => {
    const account = current.accounts[role];
    if (account) return account;

    const described =
        Object.keys(current.accounts).join(', ') ||
        '(nothing — under the live profile, set LIVE_RESET_COMMAND so a reset writes the description)';
    throw new Error(
        `seedAccount("${role}"): this backend describes no such account. It describes: ${described}`
    );
};

/**
 * The admin key the running backend published, for the one sign-in the empty tier has.
 *
 * @param role - which seeded account; only `admin` stands for the key
 * @throws {Error} for any other role, or when this profile published no key
 */
export const adminKeyFor = (role: E2ERole): string => {
    if (role !== 'admin')
        throw new Error(
            `adminKeyFor("${role}"): this backend signs in with one shared admin key, so only "admin" exists`
        );
    if (current.adminKey) return current.adminKey;
    throw new Error(
        'adminKeyFor("admin"): this backend published no admin key (set NODE_ADMIN_KEY, and under the live profile LIVE_RESET_COMMAND so a reset writes the description)'
    );
};

/** Adds this file's scenario commands to Cypress's `Chainable` type. */
declare global {
    // eslint-disable-next-line @typescript-eslint/no-namespace -- Cypress's own typing contract: custom commands merge into its global namespace
    namespace Cypress {
        interface Chainable {
            /**
             * The id of the row the backend promises under `name`.
             *
             * Throws naming every name the backend DOES offer when it has none — a backend seeded
             * without that guarantee cannot cover the branch behind it, and that should fail
             * loudly rather than leave a spec quietly asserting nothing. A mistyped name fails
             * here at runtime rather than at `tsc`: the list is the backend's, not this repo's.
             *
             * A command rather than a plain function, unlike {@link seedAccount}: the subjects
             * change with `cy.restore('blank')` mid-spec, where the accounts do not. Named
             * `subjectId` rather than `subject`, which Cypress reserves for its own chain state.
             *
             * @param name - a guarantee name, e.g. `order.otherPending` or `product.rich`
             */
            subjectId(name: string): Chainable<string>;

            /**
             * One seeded account's login, read when the command RUNS — after this test's reset.
             *
             * The command form of {@link seedAccount}, for a spec file: a spec that imports this
             * module gets its OWN copy of the description, loaded once before the spec and never
             * refreshed by `cy.restore()` (the support file holds the other copy). Account logins
             * never change, so that is harmless for them; it is not for `order.*` subjects, whose
             * ids are new after every live reset, and importing this file also re-registers
             * `subjectId` against the stale copy. A spec therefore asks for an account here and
             * imports nothing from this file.
             *
             * @param role - which seeded account
             */
            accountOf(role: E2ERole): Chainable<ScenarioAccount>;

            /**
             * The admin key the backend published, read when the command RUNS.
             *
             * The command form of {@link adminKeyFor}, for the same reason as {@link accountOf}:
             * a spec that imports this module holds its own copy of the description, empty when
             * the spec runs before any reset has written it. A spec asks for the key here.
             *
             * @param role - which seeded account
             */
            adminKeyOf(role: E2ERole): Chainable<string>;
        }
    }
}

Cypress.Commands.add('subjectId', (name: string) => {
    const id = current.subjects[name];
    if (id === undefined)
        throw new Error(
            `cy.subjectId("${name}"): the "${String(current.scenario)}" scenario on this backend ` +
                `offers no such row. It offers: ${Object.keys(current.subjects).join(', ') || '(nothing)'}`
        );
    return cy.wrap(id, { log: false });
});

Cypress.Commands.add('accountOf', (role: E2ERole) =>
    cy.wrap(null, { log: false }).then(() => seedAccount(role))
);

Cypress.Commands.add('adminKeyOf', (role: E2ERole) =>
    cy.wrap(null, { log: false }).then(() => adminKeyFor(role))
);

/**
 * Once per spec file, before anything reads it. `cy.restore()` re-reads it whenever a spec puts a
 * different scenario in place.
 */
before(() => {
    loadScenario();
});
