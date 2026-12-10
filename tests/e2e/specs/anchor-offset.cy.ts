// requires-module: none
/**
 * A hash link lands its target BELOW the app bar, not under it.
 *
 * Vue Router scrolls the element to the very top of the viewport unless `scrollBehavior` adds
 * the offset, and the bar is sticky, so an unadjusted anchor hides its own heading. jsdom has no
 * layout, so this is only provable in a real browser.
 */

/** Pixels of slack: sub-pixel rounding, not a layout allowance. */
const TOLERANCE = 2;

/** Consecutive animation frames the scroll position must hold before the page counts as settled. */
const STILL_FRAMES = 10;

describe('an anchor link', () => {
    beforeEach(() => {
        cy.visit('/en');
        cy.restore();
    });

    it('lands its target just below the app bar', () => {
        cy.document().then((document_) => {
            // Tall spacers either side: the page must be able to scroll the target all the way to
            // the top, or the browser stops it at the page's end and the offset is never reached.
            const before = document_.createElement('div');
            before.style.height = '3000px';
            const target = document_.createElement('h2');
            target.id = 'anchor-probe';
            target.textContent = 'anchor probe';
            const after = document_.createElement('div');
            after.style.height = '3000px';
            document_.querySelector('#home-page')?.append(before, target, after);
        });
        /**
         * Not `location.hash = …`: the browser would jump to the fragment itself, honouring
         * `scroll-padding-top`, and the router's own scroll would never be what is tested.
         * `pushState` moves the URL without scrolling; the `popstate` is what the router listens to.
         */
        cy.window().then((window_) => {
            window_.history.pushState(null, '', '#anchor-probe');
            window_.dispatchEvent(new PopStateEvent('popstate', { state: null }));
        });

        // The smooth scroll has started, then it has stopped: an assertion run mid-glide could pass by chance.
        cy.window().its('scrollY').should('be.greaterThan', 100);
        cy.window().then(
            (window_) =>
                new Cypress.Promise<void>((resolve) => {
                    let last = -1;
                    let still = 0;
                    const tick = () => {
                        still = window_.scrollY === last ? still + 1 : 0;
                        last = window_.scrollY;
                        if (still >= STILL_FRAMES) resolve();
                        else window_.requestAnimationFrame(tick);
                    };
                    tick();
                })
        );

        cy.get('header.v-app-bar').then(($bar) => {
            const barBottom = $bar[0]?.getBoundingClientRect().bottom ?? 0;
            cy.get('#anchor-probe').should(($target) => {
                const top = $target[0]?.getBoundingClientRect().top ?? 0;
                expect(top).to.be.at.least(barBottom - TOLERANCE);
                expect(top).to.be.at.most(barBottom + 40);
            });
        });
    });
});
