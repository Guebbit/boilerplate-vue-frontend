/**
 * @module
 * App-module manifest: a route-less UI module. It contributes the human-check widget to the
 * `human-check` slot, which every form that sends an antibot token renders, and a note to the
 * privacy page's storage table.
 */
import { defineAsyncComponent } from 'vue';
import type { AppModule } from '@/kernel/registry';

/**
 * The human-check widget, lazy: `HumanCheck.vue` imports `altcha`, and a static import here would
 * pull the vendor widget into the entry chunk (`tests/cross-cutting/entry-chunk-budget.spec.ts`).
 *
 * Context map: `docs/modules/antibot.md`.
 */
export default {
    name: 'antibot',
    routes: [],
    slots: {
        'human-check': [defineAsyncComponent(() => import('./components/HumanCheck.vue'))],
        // Names Cloudflare on the privacy page when the check is Turnstile.
        'privacy-storage': [
            defineAsyncComponent(() => import('./components/TurnstileStorageNote.vue'))
        ]
    }
} satisfies AppModule;
