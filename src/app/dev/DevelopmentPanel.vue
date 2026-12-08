<script setup lang="ts">
/**
 * @module
 * The development panel on the Home page: what this app does, module by module, where to open
 * it, and the local services around it. `Home.vue` loads it, and each module declares its `devBlocks`,
 * only in development, so a production build carries neither this file nor its data.
 *
 * Reads, never asks: the registry, the router, the session and the public config the app already
 * holds. A link follows the menu's rule (`router.hasRoute` and `canAccess`), so a refused line
 * says why instead of bouncing.
 *
 * @see docs/understand/modules-adding-and-deleting.md
 */
import { computed, ref } from 'vue';
import { useRouter } from 'vue-router';
import { storeToRefs } from 'pinia';
import { Star } from 'lucide-vue-next';
import AppNavPinnedButton from '@/app/components/AppNavPinnedButton.vue';
import { CORE_BLOCK } from '@/app/dev/core-functions.ts';
import { routerLinkI18n } from '@/i18n/router-link.ts';
import { publicConfig } from '@/infrastructure/config.ts';
import { readUmamiConfig } from '@/infrastructure/observability/config.ts';
import { readApiUrl } from '@/infrastructure/runtime-config.ts';
import { useSessionStore } from '@/infrastructure/session.ts';
import type { AppDevelopmentLine } from '@/kernel/registry.ts';
import { canAccess } from '@/kernel/route-access.ts';
import { enabledModules } from '@/modules';

/**
 * Every visible text of the panel. English, technician-facing, no locale key.
 */
const TEXT = {
    heading: 'What this app does',
    intro: 'Each link shows to who may open it.',
    serverOnly: 'server only, proven by tests',
    signedOut: 'only when signed out',
    moreRights: 'sign in with more rights',
    docs: 'Docs:',
    services: 'Local services',
    unknown: 'unknown: the API did not answer',
    sameOrigin: 'same origin',
    sample: 'Sample pinned button',
    sampleLabel: 'Sample',
    sampleDetail: 'a pinned entry',
    press: 'Press',
    pressesUnit: 'presses'
} as const;

/**
 * Navigation and the visitor's standing, the two inputs of every link's rule.
 */
const router = useRouter();

/** The session store: `can` answers a route's permission, `isAuth` its standing. */
const session = useSessionStore();

/** Whether a visitor is signed in, reactive. */
const { isAuth } = storeToRefs(session);

/**
 * The modules this build enables, plus the kernel, which is always there.
 */
const enabledNames = new Set(['core', ...enabledModules.map(({ name }) => name)]);

/**
 * A line as it is drawn: its text, and either a link or the reason there is none.
 */
interface ShownLine {
    /** What the module does. */
    text: string;
    /** The route to open, when the visitor may open it. */
    route?: string;
    /** Why there is no link, when there is none. */
    note?: string;
}

/**
 * Decides how one line is drawn, or that it is not drawn at all.
 *
 * @param owner - the module whose block the line belongs to; it owns a route with no `routeOf`
 * @param line - the line as the data wrote it
 * @returns The line to draw, or `undefined` when its route belongs to a module this build does
 *  not enable (the line would describe a screen that is not there).
 */
const showLine = (owner: string, line: AppDevelopmentLine): ShownLine | undefined => {
    if (line.serverOnly) return { text: line.text, note: TEXT.serverOnly };
    if (!line.route) return { text: line.text };
    if (!enabledNames.has(line.routeOf ?? owner)) return undefined;
    if (!router.hasRoute(line.route)) return undefined;

    const { meta } = router.resolve(routerLinkI18n({ name: line.route }));
    if (canAccess(meta, { isAuth: isAuth.value, can: session.can }))
        return { text: line.text, route: line.route };

    return { text: line.text, note: meta.access === 'guest' ? TEXT.signedOut : TEXT.moreRights };
};

/**
 * The blocks this build shows: each enabled module's own, then the kernel's, each with the lines
 * the visitor can be told about.
 */
const blocks = computed(() =>
    [
        ...enabledModules.flatMap(({ name, devBlocks }) =>
            (devBlocks ?? []).map((block) => ({ owner: name, block }))
        ),
        { owner: 'core', block: CORE_BLOCK }
    ].map(({ owner, block }) => ({
        ...block,
        module: block.module ?? owner,
        lines: block.lines.flatMap((line) => showLine(owner, line) ?? [])
    }))
);

/**
 * Where the API answers: the configured address, or the page's own origin when none is set.
 */
const apiBase = readApiUrl() || location.origin;

/**
 * One row of the local-services list.
 */
interface ServiceRow {
    /** Stable key, also the row's `data-service`. */
    key: string;
    /** What the row is about. */
    label: string;
    /** A sentence under the label. */
    text?: string;
    /** Addresses to open. */
    links?: { label: string; href: string }[];
}

/**
 * The rows under "Local services". Those that read the public config say so when it is absent.
 */
const services = computed((): ServiceRow[] => {
    const config = publicConfig.value;
    const umami = readUmamiConfig() ? 'configured' : 'not configured';

    return [
        {
            key: 'api',
            label: 'API',
            text: readApiUrl() ? undefined : TEXT.sameOrigin,
            links: [
                { label: apiBase, href: apiBase },
                { label: '/livez', href: `${apiBase}/livez` },
                { label: '/readyz', href: `${apiBase}/readyz` },
                { label: '/config', href: `${apiBase}/config` }
            ]
        },
        {
            key: 'mail',
            label: 'Mail',
            text: 'Every mail this app sends lands here when the API runs with the `integrations` compose profile',
            links: [{ label: 'http://localhost:8025', href: 'http://localhost:8025' }]
        },
        {
            key: 'webhook-receiver',
            label: 'Webhook receiver',
            links: [{ label: 'https://127.0.0.1:3070', href: 'https://127.0.0.1:3070' }]
        },
        {
            key: 'session',
            label: 'Session',
            text: config ? `mode: ${config.session.mode}` : TEXT.unknown
        },
        {
            key: 'human-check',
            label: 'Human check',
            text: config
                ? `provider: ${config.antibot.provider}; identity budgets always on; email policy: ${config.antibot.rungs.emailPolicy}`
                : TEXT.unknown
        },
        {
            key: 'statistics',
            label: 'Statistics',
            text: `This browser: Umami ${umami}; loads only after a yes. The API's provider: server only, on the Admin page.`
        },
        {
            key: 'audit-retention',
            label: 'Audit trail kept',
            text: 'NODE_AUDIT_RETENTION_DAYS, 180 days unless set'
        }
    ];
});

/**
 * How many times the sample button's "Press" was pressed. Forgotten on reload.
 */
const presses = ref(0);

/**
 * The sample badge's accessible name, e.g. "2 presses".
 */
const pressesLabel = computed(() => `${presses.value} ${TEXT.pressesUnit}`);
</script>

<template>
    <section data-test="dev-panel" class="mx-auto flex max-w-6xl flex-col gap-4 p-4">
        <h2 class="text-xl font-semibold">{{ TEXT.heading }}</h2>
        <p>{{ TEXT.intro }}</p>

        <div class="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            <v-card
                v-for="block in blocks"
                :key="block.module"
                data-test="dev-block"
                :data-module="block.module"
                :title="block.title"
                :subtitle="block.module"
            >
                <v-card-text>
                    <ul class="flex flex-col gap-2">
                        <li v-for="line in block.lines" :key="line.text" data-test="dev-line">
                            {{ line.text }}
                            <router-link
                                v-if="line.route"
                                data-test="dev-link"
                                :data-route="line.route"
                                :to="routerLinkI18n({ name: line.route })"
                            >
                                {{ line.route }}
                            </router-link>
                            <em v-else-if="line.note" data-test="dev-note">{{ line.note }}</em>
                        </li>
                    </ul>
                    <p v-if="block.docs" class="mt-2 text-xs">
                        {{ TEXT.docs }} <code>{{ block.docs }}</code>
                    </p>
                </v-card-text>
            </v-card>
        </div>

        <h3 class="text-lg font-semibold">{{ TEXT.services }}</h3>
        <ul class="flex flex-col gap-2">
            <li
                v-for="service in services"
                :key="service.key"
                data-test="dev-service"
                :data-service="service.key"
            >
                <strong>{{ service.label }}</strong>
                <span v-if="service.text">: {{ service.text }}</span>
                <a
                    v-for="link in service.links"
                    :key="link.href"
                    class="ml-2"
                    :href="link.href"
                    target="_blank"
                    rel="noopener"
                >
                    {{ link.label }}
                </a>
            </li>
        </ul>

        <h3 class="text-lg font-semibold">{{ TEXT.sample }}</h3>
        <div class="flex items-center gap-4">
            <AppNavPinnedButton
                data-test="dev-sample"
                :label="TEXT.sampleLabel"
                :icon="Star"
                :to="routerLinkI18n({ name: 'Home' })"
                :badge="presses"
                :badge-label="pressesLabel"
                :detail="TEXT.sampleDetail"
            />
            <v-btn data-test="dev-sample-press" @click="presses++">{{ TEXT.press }}</v-btn>
        </div>
    </section>
</template>
