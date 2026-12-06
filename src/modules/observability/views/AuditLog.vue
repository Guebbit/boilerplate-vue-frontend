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
 * which does the actual fetching and rendering either way. The filter stays editable.
 */
import { computed } from 'vue';
import { useRoute } from 'vue-router';
import { useI18n } from 'vue-i18n';
import PageHeader from '@/ui/molecules/PageHeader.vue';
import AdminAuditTab from '../components/AdminAuditTab.vue';

/**
 * Translation function.
 */
const { t } = useI18n();

/**
 * The route's own query, read once for `target` — this page never rewrites the URL as the filter
 * form inside `AdminAuditTab` is used, unlike `WebhookDeliveries.vue`'s bookmarkable filters.
 */
const route = useRoute();

/**
 * The record the target filter starts on, or `undefined` for the site's whole trail.
 *
 * @returns The `target` query param, or `undefined` when absent or repeated (a malformed link).
 */
const target = computed(() =>
    typeof route.query.target === 'string' ? route.query.target : undefined
);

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
             hero of its own — the title depends on `?target=`, which a static meta key cannot
             carry. -->
        <!-- `-mx-4`: the header brings its own gutter, and this one sits inside the layout's. -->
        <PageHeader :title="heroTitle" class="-mx-4" />
        <AdminAuditTab endpoint="tenant" :target="target" />
    </div>
</template>
