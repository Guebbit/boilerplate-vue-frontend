/**
 * @module
 * What the kernel and infrastructure do, as data for the development panel (`DevelopmentPanel.vue`).
 *
 * The panel draws one block per enabled module, each declared by the module itself (`devBlocks` in
 * its `module.ts`), and this one last: the part that belongs to no module, the same on every tier.
 * Each line says what is given and, when a screen shows it, which route. The text is English on
 * purpose: the panel carries no locale key.
 *
 * @see docs/understand/modules-adding-and-deleting.md
 */
import { staticPageRouteName } from '@/infrastructure/static-pages.ts';
import type { AppDevelopmentBlock } from '@/kernel/registry.ts';

/**
 * The kernel's block: always shown, under the heading `core`.
 */
export const CORE_BLOCK: AppDevelopmentBlock = {
    title: 'Kernel and infrastructure',
    lines: [
        {
            text: "Images: stored, stripped, thumbnails; seen on a note's cover and a picture",
            route: 'NotesList',
            routeOf: 'notes'
        },
        { text: 'Mails: the sink below' },
        {
            text: 'Outbox: events are written with the data and delivered later',
            route: 'Admin',
            routeOf: 'observability'
        },
        { text: 'Config, liveness, readiness: the links below' },
        {
            text: "Usage statistics and crash reports only after a yes; 'Privacy choices' in the footer changes it",
            route: staticPageRouteName('privacy'),
            routeOf: 'site'
        },
        {
            text: 'Upload limits, request budgets, idempotent retries, cache, security headers',
            serverOnly: true
        }
    ]
};
