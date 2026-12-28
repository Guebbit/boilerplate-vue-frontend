/**
 * @module
 * Module manifest for the observability domain — the shape every domain registers under
 * `AppModule`: routes, nav entries, response-schema validation and locale loaders, assembled from
 * this module's own files and wired into the kernel's registry.
 */
import { defineAsyncComponent } from 'vue';
import { LayoutDashboard, Radio, ScrollText } from 'lucide-vue-next';
import { dictionary } from '@/kernel/registry';
import type { AppModule } from '@/kernel/registry';
import routes from './routes';

/**
 * The admin observability console (service health, KPIs, the platform's own audit log), the
 * site's own audit trail, and the realtime SSE playground over the same metrics stream — three
 * nav entries because they are three different screens over one backend pairing: the console and
 * the playground are platform-`operator`-only, the trail is `read:AuditLog` (the site `admin`'s),
 * so `canAccess` shows each to a different audience.
 *
 * An ops console (plus a live feed) over endpoints the server already exposes, interchangeable
 * with any off-the-shelf dashboard.
 *
 * It also fills `account`'s `profile-sections` slot with the person's own "who opened my data" card;
 * the card reads its own endpoint and no store, so `account` never names this module.
 * And `site`'s `privacy-sections` slot with its line for the security history.
 *
 * Imports no sibling. It reads the observability and audit-logs endpoints directly rather than any
 * other domain's store, so dropping it costs nothing anywhere else — which is the point, since it is
 * the first thing a downstream project without an ops dashboard deletes.
 *
 * Context map: `docs/modules/observability.md` § "Its neighbourhood".
 *
 * Subdomain: `generic`.
 */
export default {
    name: 'observability',
    // Development only: Vite folds `import.meta.env.DEV` to false in a build, so no text reaches production.
    devBlocks: import.meta.env.DEV
        ? [
              {
                  title: 'Health and figures',
                  docs: 'docs/modules/observability.md',
                  lines: [
                      {
                          text: 'Dependencies, jobs, queues, events waiting or given up, database, memory, and the totals each module adds',
                          route: 'Admin'
                      },
                      { text: 'The live stream', route: 'RealtimePlayground' },
                      { text: 'Prometheus text, alert rules', serverOnly: true }
                  ]
              },
              {
                  module: 'audit-logs',
                  title: 'Who did what',
                  lines: [
                      {
                          text: "The site's trail, filtered by action, person, record, key, dates",
                          route: 'AuditLog'
                      },
                      { text: "The operator's incidents only", route: 'Admin' },
                      { text: 'When staff opened my data', route: 'Profile', routeOf: 'account' },
                      {
                          text: 'Kept 180 days unless NODE_AUDIT_RETENTION_DAYS says otherwise, then gone',
                          serverOnly: true
                      }
                  ]
              }
          ]
        : undefined,
    routes,
    navigation: [
        {
            name: 'RealtimePlayground',
            label: 'navigation.label-realtime',
            plural: 1,
            order: 30,
            section: 'admin',
            icon: Radio
        },
        {
            name: 'Admin',
            label: 'navigation.label-admin',
            plural: 1,
            order: 40,
            section: 'admin',
            icon: LayoutDashboard
        },
        {
            name: 'AuditLog',
            label: 'navigation.label-audit-log',
            plural: 1,
            order: 41,
            section: 'admin',
            icon: ScrollText
        }
    ],
    responseSchemas: () => import('./response-schemas').then((m) => m.adminResponseSchemas),
    locales: {
        en: () => import('./locales/en.json').then(dictionary),
        it: () => import('./locales/it.json').then(dictionary)
    },
    // The profile page's consultations card: lazy, so it does not join the eager entry chunk.
    slots: {
        'profile-sections': [
            defineAsyncComponent(() => import('./components/ProfileConsultations.vue'))
        ],
        // What its own data needs written on the privacy page: the security history.
        'privacy-sections': [
            defineAsyncComponent(() => import('./components/ObservabilityPrivacyItem.vue'))
        ]
    }
} satisfies AppModule;
