/**
 * @module
 * Route table for the personal-tokens module: the person's own list and mint form, and the staff
 * list of everyone's. A token's name, permissions and expiry are fixed at mint time, so there is
 * nothing to edit and no detail page: every field fits a list row.
 */
import type { RouteRecordRaw } from 'vue-router';

/**
 * Route records for the personal-tokens module, mounted under the app's module registry.
 */
export default [
    {
        path: 'account/personal-tokens',
        name: 'PersonalTokensList',
        meta: {
            access: 'auth',
            can: ['read', 'PersonalToken'],
            title: 'personal-tokens-list-page.page-title'
        },
        component: () => import('./views/PersonalTokensList.vue')
    },
    {
        path: 'account/personal-tokens/create',
        name: 'PersonalTokenCreate',
        meta: {
            access: 'auth',
            can: ['create', 'PersonalToken'],
            title: 'personal-token-create-page.page-title'
        },
        component: () => import('./views/PersonalTokenCreate.vue')
    },
    {
        path: 'personal-tokens',
        name: 'PersonalTokensAll',
        meta: {
            access: 'auth',
            can: ['readAll', 'PersonalToken'],
            title: 'personal-tokens-all-page.page-title'
        },
        component: () => import('./views/PersonalTokensAll.vue')
    }
] satisfies RouteRecordRaw[];
