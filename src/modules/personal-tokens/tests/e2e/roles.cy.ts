/**
 * @module
 * Who may open the personal token pages: every persona walks the pages and buttons below, and the
 * browser must agree with what that persona's own rules say. The helper is
 * `tests/support/e2e/role-sweep.ts`; this file is the case list.
 *
 * Only the staff list carries a `menuHref`: the sweep reads the administration menu, and a person's
 * own list sits in the account menu.
 */
import { sweepRoles } from '../../../../../tests/support/e2e/role-sweep';

sweepRoles('personal-tokens', [
    {
        name: 'own tokens',
        route: '/en/account/personal-tokens',
        can: ['read', 'PersonalToken'],
        pageRoot: '#personal-tokens-list-page'
    },
    {
        name: 'token create',
        route: '/en/account/personal-tokens/create',
        can: ['create', 'PersonalToken'],
        pageRoot: '#personal-token-create-page'
    },
    {
        name: "everyone's tokens",
        route: '/en/personal-tokens',
        can: ['readAll', 'PersonalToken'],
        menuHref: '/en/personal-tokens',
        pageRoot: '#personal-tokens-all-page'
    }
]);
