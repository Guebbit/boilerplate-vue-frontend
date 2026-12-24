/**
 * @module
 * Two routes: the screen that takes the key, and `Logout`, which forgets it. Named `Login` because
 * the shell sends an unauthenticated visitor to that name.
 */
import type { RouteRecordRaw } from 'vue-router';
import { dropKey } from './session';

/**
 * The key screen, for visitors who hold no key, and the sign-out.
 */
export default [
    {
        path: 'login',
        name: 'Login',
        meta: { access: 'guest', title: 'admin-key-page.page-title' },
        component: () => import('./views/AdminKey.vue')
    },
    {
        path: 'logout',
        name: 'Logout',
        meta: { title: 'navigation.label-logout' },
        component: {
            /** Forgets the key in this tab, then opens the key screen. */
            beforeRouteEnter: (to) => {
                dropKey();
                return { name: 'Login', params: { locale: to.params.locale } };
            }
        }
    }
] satisfies RouteRecordRaw[];
