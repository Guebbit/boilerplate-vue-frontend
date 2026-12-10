/**
 * @module
 * End-to-end coverage for the OAuth login buttons against the backend's `fake` provider — the
 * actual click-through Google/GitHub cannot get in CI. `fake` skips the consent screen but still
 * round-trips the real `state` cookie, so the button click exercises the genuine redirect chain:
 * BE start route → BE callback → cookies set → FE `/oauth/callback`.
 * Demo-only, since `fake` is registered only by the backend's development doubles.
 */

/**
 * Registers `oauth.demo@example.com` with a password and leaves the address unproven —
 * the squatter's half of a pre-account-takeover, and the starting state for both tests below.
 *
 * @param password - the password to register, so a test can prove which one still works
 */
const signUpUnverified = (password: string) => {
    cy.visit('/en/signup');
    cy.get('[type=email]').should('not.be.disabled').clear();
    cy.get('[type=email]').should('not.be.disabled').type('oauth.demo@example.com');
    cy.get('[type=password]').eq(0).should('not.be.disabled').type(password);
    cy.get('[type=password]').eq(1).should('not.be.disabled').type(password);
    cy.get('[type=checkbox]').check();
    cy.get('#signup-page button[type="submit"]').click();
    // Signed in as `unverified` from here — signup sets the session cookies.
    cy.get('#home-page').should('exist');
    cy.logout();
};

describe('Social login (OAuth)', () => {
    beforeEach(() => {
        cy.visit('/en');
        cy.restore();
        cy.visit('/en');
    });

    it('a new visitor signs in through the fake provider and lands home, already verified', () => {
        cy.skipUnlessDemo();

        cy.visit('/en/login');
        cy.get('[data-test=oauth-fake]').should('exist').click();

        cy.url().should('not.include', '/login');
        cy.get('#home-page').should('exist');
        cy.get('[data-test=user-menu]').should('exist');

        /**
         * The identity the fake provider hands back is pre-verified, so a brand-new account
         * created from it needs no emailed token — same as `loginOrCreateFromOAuth`'s create
         * branch documents.
         */
        cy.visit('/en/profile');
        cy.get('[type=email]').should('have.value', 'oauth.demo@example.com');
        cy.get('[data-test=verify-banner]').should('not.exist');
    });

    it('returns to the page asked for, its query included, after a provider sign-in', () => {
        cy.skipUnlessDemo();

        cy.visit(`/en/login?continue=${encodeURIComponent('/en/profile?y=1')}`);
        cy.get('[data-test=oauth-fake]').should('exist').click();

        cy.location('pathname').should('eq', '/en/profile');
        cy.location('search').should('eq', '?y=1');
    });

    /*
     * Pre-account-takeover. Whoever typed the password first does not own the address until they
     * prove it, so the provider's word alone must not hand the account over: otherwise the
     * victim's own Google sign-in drops them into an account the squatter still has a password to.
     */
    it('refuses to link onto an account that never proved the address', () => {
        cy.skipUnlessDemo();

        signUpUnverified('Squatter_Pass1!');

        cy.visit('/en/login');
        cy.get('[data-test=oauth-fake]').should('exist').click();

        /**
         * Refused at the callback, with its own code — the remedy is the password reset, not
         * "verify with the provider".
         */
        cy.url().should('include', 'error=account_unverified');
        cy.get('#oauth-callback-page').should('exist');
        cy.get('#home-page').should('not.exist');

        // And nothing was linked: the account is still exactly as unproven as it was.
        cy.visit('/en/login');
        cy.get('[type=email]').should('not.be.disabled').clear();
        cy.get('[type=email]').should('not.be.disabled').type('oauth.demo@example.com');
        cy.get('[type=password]').should('not.be.disabled').clear();
        cy.get('[type=password]').should('not.be.disabled').type('Squatter_Pass1!');
        cy.get('form').submit();
        cy.url().should('not.include', '/login');
        cy.get('[data-test=verify-banner]').should('exist');
    });

    it('links nothing on a sign-in whose email matches; the owner connects the provider from a session', () => {
        cy.skipUnlessDemo();

        signUpUnverified('Original_Pass1!');

        // ── Prove the address the ordinary way, from the signup mail ───────────────────
        cy.emailTo('oauth.demo@example.com').then(({ token }) => {
            cy.visit(`/en/verify-email/confirm#token=${token}`);
        });
        /**
         * Spent as a guest: `signUpUnverified` already signed out, as someone opening the link
         * from a mailbox on another device would be.
         */
        cy.get('[data-test=verify-submit]').click();
        cy.get('#home-page').should('exist');
        cy.get('[data-test=user-menu]').should('not.exist');

        // ── A sign-in never links by email match (NIST SP 800-63C-4 3.8.1) ─────────────────
        cy.visit('/en/login');
        cy.get('[data-test=oauth-fake]').should('exist').click();
        cy.url().should('include', 'error=account_exists');
        cy.get('#oauth-callback-page').should('exist');
        cy.get('[data-test=user-menu]').should('not.exist');

        // ── The owner signs in the usual way and connects it from the profile ──────────────
        cy.visit('/en/login');
        cy.get('[type=email]').should('not.be.disabled').clear();
        cy.get('[type=email]').should('not.be.disabled').type('oauth.demo@example.com');
        cy.get('[type=password]').should('not.be.disabled').clear();
        cy.get('[type=password]').should('not.be.disabled').type('Original_Pass1!');
        cy.get('form').submit();
        cy.url().should('not.include', '/login');
        cy.visit('/en/profile');
        cy.get('[data-test=connected-connect-fake]').should('exist').click();
        cy.url().should('include', '/en/profile');
        cy.get('[data-test=connected-item]').should('have.length', 1);

        /**
         * The SAME account, not a duplicate: now the provider signs in to it, and the password
         * still does too — linking added a second way in, it did not replace the first.
         */
        cy.logout();
        cy.visit('/en/login');
        cy.get('[data-test=oauth-fake]').should('exist').click();
        cy.url().should('not.include', '/login');
        cy.get('#home-page').should('exist');
        cy.visit('/en/profile');
        cy.get('[type=email]').should('have.value', 'oauth.demo@example.com');
        cy.logout();
        cy.visit('/en/login');
        cy.get('[type=email]').should('not.be.disabled').clear();
        cy.get('[type=email]').should('not.be.disabled').type('oauth.demo@example.com');
        cy.get('[type=password]').should('not.be.disabled').clear();
        cy.get('[type=password]').should('not.be.disabled').type('Original_Pass1!');
        cy.get('form').submit();
        cy.url().should('not.include', '/login');
        cy.get('#home-page').should('exist');
    });

    /*
     * 1b: a factor armed on the password path applies to a linked provider too. Before this fix
     * the callback minted a session directly, so the provider alone stood in for the second
     * factor the owner deliberately turned on.
     */
    it('challenges a linked provider login when the account has 2FA armed', () => {
        cy.skipUnlessDemo();

        // ── The provider creates the account; arm email as a second factor on it ───────────
        cy.visit('/en/login');
        cy.get('[data-test=oauth-fake]').should('exist').click();
        cy.get('#home-page').should('exist');
        cy.enrollEmailTwoFactor('oauth.demo@example.com');
        cy.logout();

        // ── The SAME identity, now gated: a challenge, not a session ────────────────────────
        cy.visit('/en/login');
        cy.get('[data-test=oauth-fake]').should('exist').click();
        cy.get('#two-factor-challenge-page').should('exist');
        cy.url().should('include', '/login/2fa');
        cy.get('#home-page').should('not.exist');

        // ── Answering it completes the login, exactly like the password path does ──────────
        cy.get('[data-test=two-factor-challenge-send]').click();
        cy.typeMailedTwoFactorCode(
            'oauth.demo@example.com',
            '[data-test=two-factor-challenge-code]'
        );
        cy.get('[data-test=two-factor-challenge-submit]').click();
        cy.url().should('not.include', '/login');
        cy.get('#home-page').should('exist');
    });
});
