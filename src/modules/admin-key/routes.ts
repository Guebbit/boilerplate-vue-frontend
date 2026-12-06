/**
 * @module
 * The one route: the screen that takes the key. Named `Login` because the shell sends an
 * unauthenticated visitor to that name.
 */
import type { RouteRecordRaw } from 'vue-router';

/**
 * The key screen, for visitors who hold no key.
 */
export default [
    {
        path: 'login',
        name: 'Login',
        meta: { access: 'guest', title: 'admin-key-page.page-title' },
        component: () => import('./views/AdminKey.vue')
    }
] satisfies RouteRecordRaw[];
