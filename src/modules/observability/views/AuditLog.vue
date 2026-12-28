<script lang="ts">
/**
 * Named component block: gives the SFC a stable `name` for devtools/`<KeepAlive>`,
 * required alongside `<script setup>` since the latter cannot declare one itself.
 */
export default {
    name: 'AuditLogPage'
};
</script>

<script setup lang="ts">
/**
 * @module
 * The site's own audit trail — reachable by any tenant role `read:AuditLog` holds
 * (`manager`/`support`/`moderator`/`admin`), unlike `Admin.vue`'s installation-wide tab, which is
 * platform-`operator`-only. Doubles as a single record's history: `?target=<id>` (set by the
 * "History" link on `UserTarget.vue`/`OrderTarget.vue`) pre-fills the target filter in {@link AdminAuditTab},
 * which does the actual fetching and rendering either way. On opening, that key becomes the filter's
 * own `audit-target`, so a new search or Reset changes whom the page names.
 */
import { computed } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useI18n } from 'vue-i18n';
import PageHeader from '@/ui/molecules/PageHeader.vue';
import AdminAuditTab from '../components/AdminAuditTab.vue';

/**
 * Translation function.
 */
const { t } = useI18n();

/**
 * The route's own query: the filter form inside `AdminAuditTab` writes it, and it names the record.
 */
const route = useRoute();

/**
 * The router, to rewrite a History link's key.
 */
const router = useRouter();

/**
 * The record the trail is on, or `undefined` for the site's whole trail.
 *
 * @returns The `audit-target` query param, else `target`; `undefined` when neither, or repeated (a
 *  malformed link).
 */
const target = computed(() => {
    const value = route.query['audit-target'] ?? route.query.target;
    return typeof value === 'string' ? value : undefined;
});

// A History link says `target`, the filter owns `audit-target`: rename it once, keeping every other
// key, so the address holds one record. An `audit-target` already there wins.
if ('target' in route.query) {
    const { target: linked, ...query } = route.query;
    if (typeof linked === 'string') query['audit-target'] ??= linked;
    // eslint-disable-next-line @typescript-eslint/no-floating-promises -- vue-router reports a failed navigation through router.onError (app/router/index.ts)
    void router.replace({ query });
}

/**
 * Hero heading — names the record when this is a scoped history, otherwise the generic title.
 */
const heroTitle = computed(() =>
    target.value
        ? t('audit-log-page.page-title-target', { target: target.value })
        : t('audit-log-page.page-title')
);
</script>

<template>
    <div id="audit-log-page">
        <!-- `meta.customHero` on this route (observability/routes.ts) tells LayoutDefault to render no
             hero of its own — the title depends on the record in the address, which a static meta
             key cannot carry. -->
        <!-- `-mx-4`: the header brings its own gutter, and this one sits inside the layout's. -->
        <PageHeader :title="heroTitle" class="-mx-4" />
        <AdminAuditTab endpoint="tenant" :target="target" />
    </div>
</template>
