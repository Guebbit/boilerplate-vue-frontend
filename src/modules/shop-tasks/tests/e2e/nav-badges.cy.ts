/**
 * @module
 * The staff nav badges count open work, not unread notices: the Sales > Orders entry wears the
 * number `GET /shop-tasks/summary` answers for the signed-in admin, and opening the bell (which
 * marks every notice read) leaves it where it was. The demo profile seeds paid orders, so the
 * count is real work and not an empty agreement.
 *
 * The second journey is the digest's summary rows ("{n} things need you"): each opens the list it
 * names, and that list holds what the row counted.
 */

/** One bell notice, as far as the summary rows are read: a summary row carries both `count` and `work`. */
interface InboxLike {
    items: { id: string; code: string; params: { count?: number; work?: string } }[];
}

/**
 * The rows of the list on screen and the pages its pager spans, read in one go so a list still
 * loading is retried rather than counted. A table row is a row, and so is a return's card (the
 * returns list has no table); the "no data" and "loading" rows of a Vuetify table are not work. The
 * stock movement ledger shares the inventory page with its board, so its rows and its pager are
 * left out. A pager's last button names the last page; no pager is one page.
 *
 * @param $body - the page body
 */
const listShown = ($body: JQuery): { rows: number; pages: number } => ({
    rows:
        $body
            .find('tbody tr')
            .not('.v-data-table-rows-no-data, .v-data-table-rows-loading, [data-test=movement-row]')
            .length + $body.find('[data-test=return-item]').length,
    pages:
        Number(
            $body
                .find('.v-pagination')
                .not('[data-test=ledger-pagination]')
                .find('.v-pagination__item')
                .last()
                .text()
        ) || 1
});

describe('Staff nav badges', () => {
    beforeEach(() => {
        cy.visit('/en');
        cy.restore();
    });

    it('the orders badge shows the open orders and survives opening the bell', () => {
        cy.loginAs('admin');

        cy.apiAs<{ salesOrders?: number }>('admin', 'GET', '/shop-tasks/summary').then(
            (summary) => {
                const open = summary?.salesOrders ?? 0;
                expect(open, 'the demo shop has paid orders waiting').to.be.greaterThan(0);

                cy.visit('/en');
                cy.get('[data-test=admin-menu]').click();
                cy.get('[role=menu] a[href="/en/sales/orders"]')
                    .find('.v-badge__badge')
                    .should('contain.text', String(open));
                cy.get('body').type('{esc}');

                // Opening the bell marks every notice read on the server.
                cy.get('[data-test=notifications-bell]').click();
                cy.get('[data-test=notifications-panel]').should('be.visible');
                cy.get('body').type('{esc}');

                cy.get('[data-test=admin-menu]').click();
                cy.get('[role=menu] a[href="/en/sales/orders"]')
                    .find('.v-badge__badge')
                    .should('contain.text', String(open));
            }
        );
    });

    it('every summary row opens a list that holds what the row counts', () => {
        // The digest job runs through a demo-only lever: `cy.runJob` refuses the live profile.
        cy.skipUnlessDemo();
        cy.loginAs('admin');
        cy.runJob('sweep-staff-digest');

        cy.apiAs<InboxLike>('admin', 'GET', '/notifications').then((inbox) => {
            const summaries = (inbox?.items ?? []).filter(
                ({ params }) => typeof params.count === 'number' && typeof params.work === 'string'
            );
            expect(
                summaries,
                'the digest wrote summary rows for the admin'
            ).to.have.length.greaterThan(0);

            for (const { id, code, params } of summaries) {
                const count = Number(params.count);
                cy.step(`the row for ${String(params.work)} (${count}) opens its list`);
                cy.visit('/en');
                cy.get('[data-test=notifications-bell]').click();
                cy.get('[data-test=notifications-tab-work]').click();
                cy.get(
                    `[data-test=notification-${id}] [data-test=notification-target-link]`
                ).click();
                cy.location('pathname').should('contain', String(params.work).split('?', 1)[0]);
                // The bell's panel stays open over the page after a link click; close it.
                cy.get('body').type('{esc}');
                cy.get('[data-test=notifications-panel]').should('not.exist');

                // Only the low-stock list filters on what its row counts, so only it must agree
                // exactly. The others open a wider list (a row counts by age, the list filters by
                // status: `shared/rules/frontend-links.yaml`), so they must hold at least the count.
                const exact = code === 'shop-tasks.staff.low-stock';
                cy.get('body').should(($body) => {
                    const { rows, pages } = listShown($body);
                    if (pages === 1) {
                        if (exact) expect(rows, 'rows on the list').to.equal(count);
                        // A wider list shows at least what the row counted.
                        else expect(rows, 'rows on the list').to.be.at.least(count);
                    } else if (exact)
                        expect(pages, 'pages of the list').to.equal(Math.ceil(count / rows));
                    // A wider list spans at least the pages the count needs, at this page size.
                    else expect(pages, 'pages of the list').to.be.at.least(Math.ceil(count / rows));
                });
            }
        });
    });
});
