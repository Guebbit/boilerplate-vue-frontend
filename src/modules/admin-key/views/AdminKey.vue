<script lang="ts">
/**
 * Named component block: gives the SFC a stable `name` for devtools/`<KeepAlive>`,
 * required alongside `<script setup>` since the latter cannot declare one itself.
 */
export default {
    name: 'AdminKeyPage'
};
</script>

<script setup lang="ts">
/**
 * @module
 * The key screen: one field. The typed key is checked with the server before it is kept, so a
 * wrong key is refused here, on the field, and never looks accepted. A kept key is sent as the
 * bearer from now on, and the visitor goes on to the page they were headed for (`?continue=`).
 */
import { ref, nextTick, useTemplateRef, type ComponentPublicInstance } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useI18n } from 'vue-i18n';
import FormCard from '@/ui/organisms/FormCard.vue';
import InlineErrorAlert from '@/ui/molecules/InlineErrorAlert.vue';
import { routerLinkI18n } from '@/i18n/router-link.ts';
import { isAnswered } from '@/infrastructure/utils/errors.ts';
import { isSameOriginPath } from '@/infrastructure/utils/same-origin-path.ts';
import { useBlockingError } from '@/infrastructure/utils/use-blocking-error.ts';
import { checkKey, signInWithKey } from '../session';

/**
 * UI logics
 */
const { t } = useI18n();

/**
 * Router instance, for the navigation after the key is kept.
 */
const router = useRouter();

/**
 * Current route, read for the `?continue=` the shell attached.
 */
const route = useRoute();

/**
 * What the visitor typed.
 */
const key = ref('');

/**
 * The key field, so a refused key can hand the focus back to it.
 */
const keyField = useTemplateRef<ComponentPublicInstance>('keyField');

/**
 * Whether the key is being checked, which disables the submit.
 */
const isSubmitting = ref(false);

/**
 * The message this screen is blocked on, if any.
 */
const { message: submitError, type: submitErrorType, report, warn, clear } = useBlockingError();

/**
 * Where a kept key leads: the page the visitor was headed for when it is a path on this site, else
 * Home. The validated pathname, search and hash are pushed, not the raw string (OWASP: redirect
 * with the validated URL). Resolving removes dot segments, so `/..//evil.example` passes the first
 * check and comes out as `//evil.example`: the built path is checked again.
 *
 * @returns The location to push.
 */
const destination = () => {
    const target: unknown = route.query.continue;
    if (!isSameOriginPath(target)) return routerLinkI18n({ name: 'Home' });
    const { pathname, search, hash } = new URL(target, location.origin);
    const resolved = `${pathname}${search}${hash}`;
    // A string, not `{ path }`: the router reads the query and hash out of a string only.
    return isSameOriginPath(resolved) ? resolved : routerLinkI18n({ name: 'Home' });
};

/**
 * Answers a refused check. A 401 is expected input: say so on the field, keep what was typed and
 * put the focus back. Anything else (network, 5xx, another 4xx) is the generic blocking error.
 *
 * @param error - The rejection of the check.
 */
const showRefusal = (error: unknown) => {
    if (isAnswered(error) && error.status === 401) {
        warn(t('admin-key-page.error-wrong-key'));
        return nextTick(() => {
            // `$el` is typed `any` by Vue: the instanceof below is the check.
            const field: unknown = keyField.value?.$el;
            if (field instanceof HTMLElement) field.querySelector('input')?.focus();
        });
    }
    report(error);
    return Promise.resolve();
};

/**
 * Checks the typed key with the server, keeps it only when accepted, and goes on.
 *
 * @returns A promise resolving once the check settles.
 */
const submitForm = () => {
    clear();
    isSubmitting.value = true;
    const typed = key.value.trim();
    return checkKey(typed)
        .then(
            () => {
                signInWithKey(typed);
                return router.push(destination());
            },
            (error: unknown) => showRefusal(error)
        )
        .then(() => {
            isSubmitting.value = false;
        });
};
</script>

<template>
    <div id="admin-key-page">
        <FormCard
            size="md"
            :submit-label="t('admin-key-page.button-submit')"
            :loading="isSubmitting"
            @submit="submitForm"
        >
            <v-text-field
                ref="keyField"
                v-model="key"
                type="password"
                name="admin-key"
                autocomplete="off"
                required
                data-test="admin-key-input"
            >
                <template #label>
                    {{ t('admin-key-page.label-key') }}
                    <span aria-hidden="true">*</span>
                </template>
            </v-text-field>
            <template #after-submit>
                <InlineErrorAlert
                    :message="submitError"
                    :type="submitErrorType"
                    data-test="admin-key-error"
                />
            </template>
        </FormCard>
    </div>
</template>
