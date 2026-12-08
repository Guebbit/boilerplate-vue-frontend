/**
 * @module
 * The site module's route table: the privacy page and the legal notice, the two prose pages that
 * say who runs the site and what it leaves in a visitor's browser.
 */
import { staticPageRouteName } from '@/infrastructure/static-pages.ts';
import type { RouteRecordRaw } from 'vue-router';

/**
 * Every route this module contributes.
 */
export default [
    {
        path: 'privacy',
        name: staticPageRouteName('privacy'),
        meta: { title: 'static-pages.privacy.title' },
        component: () => import('./views/PrivacyPage.vue')
    },
    {
        path: 'legal',
        name: staticPageRouteName('legal'),
        meta: { title: 'static-pages.legal.title' },
        component: () => import('./views/LegalPage.vue')
    }
] satisfies RouteRecordRaw[];
