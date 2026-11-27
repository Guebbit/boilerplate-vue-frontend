/**
 * @module
 * In any module: the route table pairs each path with its lazy-loaded view and the rule the router
 * checks. Each screen names the action it performs; the coarse `meta.can` lets a caller in, and the
 * record's own `actions` decide per row.
 * Here: one public route. Every view loads its own record, so no route guard fetches data.
 * @see docs/understand/modules.md#the-module-template
 */
import type { RouteRecordRaw } from 'vue-router';

/**
 * Route records for the note module, mounted under the app's module registry. `create` is
 * declared before `:id` so the word cannot be read as an id.
 */
export default [
    {
        path: 'notes',
        name: 'NotesList',
        meta: {
            access: 'auth',
            can: ['read', 'Note'],
            title: 'notes-list-page.page-title'
        },
        component: () => import('./views/NotesList.vue')
    },
    {
        path: 'notes/create',
        name: 'NoteCreate',
        meta: {
            access: 'auth',
            can: ['create', 'Note'],
            title: 'note-create-page.page-title'
        },
        component: () => import('./views/NoteCreate.vue')
    },
    {
        // Public: anyone may read a published note, signed in or not.
        path: 'notes/published/:id',
        name: 'NotePublished',
        meta: { title: 'note-published-page.page-title' },
        component: () => import('./views/NotePublished.vue'),
        props: true
    },
    {
        path: 'notes/:id',
        name: 'NoteTarget',
        meta: {
            access: 'auth',
            can: ['read', 'Note'],
            title: 'note-target-page.page-title'
        },
        component: () => import('./views/NoteTarget.vue'),
        props: true
    },
    {
        path: 'notes/:id/edit',
        name: 'NoteEdit',
        meta: {
            access: 'auth',
            can: ['update', 'Note'],
            title: 'note-edit-page.page-title'
        },
        component: () => import('./views/NoteEdit.vue'),
        props: true
    }
] satisfies RouteRecordRaw[];
