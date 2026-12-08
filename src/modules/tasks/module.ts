/**
 * @module
 * Module manifest: wires the tasks routes, nav entries, response schemas
 * and locale loaders into the app's module registry.
 */
import { Inbox, LifeBuoy, Mail } from 'lucide-vue-next';
import { dictionary } from '@/kernel/registry';
import type { AppModule, AppNavigationEntry } from '@/kernel/registry';
import routes, { helpdeskUrl } from './routes';
import { useTaskBadge } from './composables/use-task-badge';

/**
 * The contact form and its admin tasks page.
 *
 * Depends on nothing: a task references no other domain's records, and both views talk only
 * to this module's own endpoints.
 *
 * A contact form and an inbox. Every application grows one, none of them differ, and this one
 * references no other domain’s records.
 *
 * Context map: `docs/modules/tasks.md` § "Its neighbourhood".
 *
 * Subdomain: `generic`.
 */
export default {
    name: 'tasks',
    // Development only: Vite folds `import.meta.env.DEV` to false in a build, so no text reaches production.
    devBlocks: import.meta.env.DEV
        ? [
              {
                  title: 'Contact and staff tasks',
                  docs: 'docs/modules/tasks.md',
                  lines: [
                      { text: 'The public contact form', route: 'Contact' },
                      {
                          text: 'The staff inbox of tasks; one task opens from it',
                          route: 'TaskInbox'
                      },
                      { text: 'A link to the helpdesk, when the deployment runs one' }
                  ]
              }
          ]
        : undefined,
    loadingKeys: ['tasks'],
    // The staff page a task linked to an account opens; `shop-tasks` declares the shop's records.
    recordRoutes: { user: 'UserTarget' },
    routes,
    navigation: [
        {
            name: 'Contact',
            label: 'navigation.label-contact',
            plural: 1,
            order: 95,
            section: 'main',
            icon: Mail
        },
        {
            name: 'TaskInbox',
            label: 'navigation.label-tasks',
            plural: 1,
            order: 45,
            section: 'admin',
            icon: Inbox,
            // Tasks waiting for someone plus the ones the viewer holds; see the composable.
            badge: () => useTaskBadge()
        },
        // The route behind it exists only when the deployment sets a helpdesk URL.
        ...(helpdeskUrl
            ? [
                  {
                      name: 'Helpdesk',
                      label: 'navigation.label-helpdesk',
                      plural: 1,
                      order: 46,
                      section: 'admin',
                      icon: LifeBuoy
                  } satisfies AppNavigationEntry
              ]
            : [])
    ],
    responseSchemas: () => import('./response-schemas').then((m) => m.tasksResponseSchemas),
    locales: {
        en: () => import('./locales/en.json').then(dictionary),
        it: () => import('./locales/it.json').then(dictionary)
    }
} satisfies AppModule;
