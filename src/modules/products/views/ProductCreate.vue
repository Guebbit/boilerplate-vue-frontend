<script lang="ts">
/**
 * Named component block: gives the SFC a stable `name` for devtools/`<KeepAlive>`,
 * required alongside `<script setup>` since the latter cannot declare one itself.
 */
export default {
    name: 'ProductCreatePage'
};
</script>

<script setup lang="ts">
/**
 * @module
 * Create form for a product: one language tab per active locale (the fallback locale's first and
 * always open), builds the `translations` map `POST /products` expects, and submits through the
 * store's multipart-aware `createProduct`. See `translation-tab-errors.ts` for how a validation
 * failure reaches the right tab's badge.
 */
import { fieldErrorProps } from '@/ui/vuetify/field-error.ts';
import { ref } from 'vue';
import type { AxiosRequestConfig } from 'axios';
import { useRouter } from 'vue-router';
import { getCurrentLocale } from '@/i18n';
import { routerLinkI18n } from '@/i18n/router-link.ts';
import { useI18n } from 'vue-i18n';
import { useNotificationsStore } from '@guebbit/vue-toolkit';
import { useSessionStore } from '@/infrastructure/session.ts';
import { useLeaveGuard } from '@/ui/composables/use-leave-guard.ts';
import { storeToRefs } from 'pinia';
import { useProductsStore } from '../store';
import { useSlot } from '@/kernel/slots.ts';
import { productsSchema } from '../schemas.ts';
import { useTranslatedEntityForm } from '../composables/use-translated-entity-form.ts';
import TranslationTabs from '@/ui/organisms/TranslationTabs.vue';
import FormCard from '@/ui/organisms/FormCard.vue';
import FormImageUpload from '@/ui/molecules/FormImageUpload.vue';
import { useBlockingError } from '@/infrastructure/utils/use-blocking-error.ts';
import InlineErrorAlert from '@/ui/molecules/InlineErrorAlert.vue';
import { imageUploadSchema } from '@/infrastructure/utils/uploads.ts';
import { sendKeyed, useIdempotencyKeys } from '@/infrastructure/http/idempotency.ts';
import { useAxiosUploadProgress } from '@/ui/composables/use-axios-upload-progress.ts';
import { toCreateFields } from '../translations-body.ts';
import { toRequestBody } from '@/infrastructure/utils/forms.ts';
import { normalizeAmount, padDecimal } from '@/infrastructure/utils/money.ts';
import { backorderPromiseDays, loadShop, shopCurrency, shopMinorUnits } from '@/modules/shop';
import type { ProductTranslationsWrite, TaxClass } from '@types';

/**
 * Localized dictionary helper.
 */
const { t } = useI18n();

/**
 * Toast helper for submission failures.
 */
const { addMessage } = useNotificationsStore();

/**
 * Router instance, used to navigate to the new product's detail page after creation.
 */
const router = useRouter();

/**
 * Products store's create action.
 */
const { createProduct } = useProductsStore();

/**
 * Components other modules put beside the form (the stock field, which `inventory` owns): stock is
 * not a product field, so the create body carries none. Each is handed {@link registerAfterCreate}
 * and may register a step to run once the product exists.
 */
const afterCreateContributions = useSlot('product-create-extras');

/** The steps contributions registered to run, in order, once the product has been created. */
const afterCreateSteps: ((productId: string) => Promise<void>)[] = [];

/**
 * What a contribution calls to ask for a step after the create. A step settles its own failure
 * (it knows what to tell the user); the create is never undone by one.
 *
 * @param step - Runs with the new product's id.
 */
const registerAfterCreate = (step: (productId: string) => Promise<void>) => {
    afterCreateSteps.push(step);
};

/**
 * The deployment's active locales and fallback tag — what the tab bar offers.
 */
const { translationLocales: locales, translationFallbackLocale: fallbackLocale } =
    storeToRefs(useProductsStore());

const { fetchTranslationLocales } = useProductsStore();

// eslint-disable-next-line @typescript-eslint/no-floating-promises -- fetchTranslationLocales never rejects (it falls back to the shop languages)
void fetchTranslationLocales();

/**
 * Form definition. `translations` mirrors the write body's own shape (`ProductTranslationsWrite`)
 * rather than a bespoke per-field record, so no conversion happens between what the form holds
 * and what the store sends.
 */
interface ProductCreateForm {
    price?: string;
    active?: boolean;
    purchasable?: boolean;
    // The `datetime-local` input's own string (`''` = no date), converted on submit.
    releaseDate?: string;
    allowBackorder?: boolean;
    restockDate?: string;
    requiresShipping?: boolean;
    noWithdrawal?: boolean;
    weight?: number;
    /**
     * Absent means the shop's standard rate; an edit sends `null` for the same meaning, but a
     * create simply omits the key rather than declaring a clear that has nothing to clear yet.
     */
    taxClass?: TaxClass;
    categories?: string[];
    tags?: string[];
    translations: ProductTranslationsWrite;
    imageUpload?: File;
}

/**
 * Built once: the messages inside are thunks, resolved in the active language at parse time —
 * see `@/modules/users/schemas.ts`. `translations` is `productsSchema`'s own per-locale rule,
 * picked rather than restated.
 */
const createSchema = productsSchema.pick({ price: true, translations: true }).extend({
    imageUpload: imageUploadSchema
});

/** Template ref to the `FormCard`; the validator reads its form element to focus errors. */
const card = ref<InstanceType<typeof FormCard>>();

/**
 * This form's own blocked state — a create that failed blocks the visitor from proceeding past
 * this one submit button, so it renders through {@link InlineErrorAlert} next to it rather than a
 * toast — see docs/understand/request-flow.md.
 */
const {
    message: submitError,
    report: reportSubmitError,
    clear: clearSubmitError
} = useBlockingError();

/**
 * Toolkit form state, language tabs and the failure tail, shared with the edit form. `price`
 * starts at 0 — the contract's own minimum — so the field opens already valid instead of an error
 * waiting to be revealed. The fallback locale's tab is seeded once it is known: a product with
 * nothing to fall back to cannot be created at all.
 */
const {
    form,
    formErrors,
    showFormErrors: showErrors,
    isDirty,
    isSubmitting,
    handleSubmit,
    openTags,
    activeTab,
    tabErrorCounts,
    handleAddLocale,
    handleRemoveLocale,
    handleSubmitFailure
} = useTranslatedEntityForm<ProductCreateForm>({
    initial: {
        price: '0',
        active: true,
        purchasable: true,
        requiresShipping: true,
        noWithdrawal: false,
        translations: {}
    },
    schema: createSchema,
    /**
     * The `<form>` lives in `FormCard`; read through a getter so the element is resolved when a
     * failed submit actually needs it, not while the card is still mounting.
     */
    // eslint-disable-next-line @typescript-eslint/no-unsafe-return, @typescript-eslint/no-unsafe-member-access -- TypeScript-ESLint cannot fully resolve a template ref's Vue SFC instance type (InstanceType<typeof FormCard>), even with `formElement` explicitly exposed via FormCard.vue's own defineExpose
    formElement: () => card.value?.formElement,
    fallbackLocale,
    seedFallback: true,
    reportSubmitError
});

/**
 * The signed-in viewer's session, read by the leave guard to tell a forced sign-out from a choice.
 */
const session = useSessionStore();

/**
 * Warns before a half-typed form is lost to a navigation; `markSaved` lifts it for a save.
 */
const { markSaved } = useLeaveGuard(isDirty, () => session.isAuth);

/**
 * The shop's currency decides how many decimals the price is sent with: a JPY shop has no cents,
 * a KWD shop has three (`shopMinorUnits`). Asked here as well as at boot, so a failed boot read is retried.
 */
// eslint-disable-next-line @typescript-eslint/no-floating-promises -- loadShop never rejects (it logs and leaves the shop empty)
void loadShop();

/**
 * Image upload progress, shown by `FormImageUpload` while the multipart create is in flight.
 */
const { progress: uploadProgress, trackUpload } = useAxiosUploadProgress();

/**
 * `Idempotency-Key`s for the create, one per body and image: a lost response resends the SAME key,
 * so a retry never puts a second live product in the shop; any answer mints a fresh one. The image
 * is part of the subject because the server's fingerprint does not see it.
 */
const createIdempotencyKeys = useIdempotencyKeys();

/**
 * Creates the product under the key of this exact body and image.
 *
 * @param body - The JSON write body.
 * @param imageUpload - The optional image the form attached.
 * @param options - Axios options carrying the upload progress hook.
 * @returns A promise resolving with the created product.
 */
const createKeyed = (
    body: Omit<Parameters<typeof createProduct>[0], 'imageUpload'>,
    imageUpload: File | undefined,
    options?: AxiosRequestConfig
) =>
    sendKeyed(
        createIdempotencyKeys.forSubject(
            `${JSON.stringify(body)}\n${imageUpload?.name ?? ''}\n${imageUpload?.size ?? ''}`
        ),
        (keyed) => createProduct({ ...body, imageUpload }, { requestOptions: keyed }),
        options
    );

/**
 * Validates the form and creates the product.
 *
 * @returns A promise resolving once the flow settles: on success a toast is
 *  shown and the new product's detail page is opened; on invalid input the errors
 *  are revealed; API failures block the form in place ({@link submitError}), with a
 *  per-language 422 also landing on the tab it names.
 */
const submitForm = () => {
    clearSubmitError();
    return handleSubmit(() => {
        const { imageUpload, translations, price, releaseDate, restockDate } = form.value;
        if (price === undefined) return;
        /**
         * No baseline: a create sends everything the form holds. What the helper adds is the
         * spelling — a cleared weight or category list is omitted rather than sent empty — and a
         * blank description is dropped from each language (`toCreateFields`).
         */
        return toRequestBody('CreateProductBody', {
            ...form.value,
            /**
             * Sent at the shop currency's places ("12.5" becomes "12.50"); `shopMinorUnits` is
             * known by now, the boot read or the `loadShop` above has answered.
             */
            price: padDecimal(
                normalizeAmount(price, getCurrentLocale()),
                shopMinorUnits.value ?? 0
            ),
            releaseDate: releaseDate ?? '',
            restockDate: restockDate ?? '',
            // The default language's tab becomes the top-level `title`/`description`.
            ...toCreateFields(translations, fallbackLocale.value ?? ''),
            imageUpload: undefined
        })
            .then((body) =>
                trackUpload(imageUpload, (options) => createKeyed(body, imageUpload, options))
            )
            .then((newProduct) => {
                if (!newProduct) return;
                return Promise.all(afterCreateSteps.map((step) => step(newProduct.id))).then(() => {
                    markSaved();
                    addMessage(t('product-create-page.success-create'));
                    /** Fire-and-forget: a NavigationFailure must not convert a completed create into an error toast. */
                    // eslint-disable-next-line @typescript-eslint/no-floating-promises -- vue-router reports a failed navigation through router.onError (app/router/index.ts)
                    void router.push(
                        routerLinkI18n({ name: 'ProductTarget', params: { id: newProduct.id } })
                    );
                });
            });
    }).catch(handleSubmitFailure);
};
</script>

<template>
    <div id="product-create-page">
        <!--
            No form until the language manifest has landed. `GET /locales` names the fallback
            locale, and the watcher above seeds ITS tab — so until both have happened the form has
            a submit button and no title field, and `translations` is an empty map. An empty map is
            valid to `productsSchema` on purpose (a merging PATCH with no languages means "change
            nothing"), so nothing client-side stops a submit, and the API answers 422 "the en
            translation is required" — a refusal the user cannot act on, under a field that is not
            on screen yet.
        -->
        <v-skeleton-loader v-if="openTags.length === 0" type="article, actions" />
        <FormCard
            v-else
            ref="card"
            :submit-label="t('product-create-page.button-submit')"
            :back-to="{ name: 'ProductsList' }"
            :back-label="t('product-create-page.button-go-to-list')"
            :loading="isSubmitting"
            @submit="submitForm"
        >
            <TranslationTabs
                v-model="activeTab"
                :locales="locales"
                :open-tags="openTags"
                :fallback-tag="fallbackLocale"
                :error-counts="tabErrorCounts"
                @add="handleAddLocale"
                @remove="handleRemoveLocale"
            />

            <!--
                `form.translations[tag]!` — `tag` always comes from `openTags`, and every open
                tag's slot is seeded as an object by `handleAddLocale`/the fallback watcher above;
                a create never puts `null` there (that signal only exists on the merging PATCH).
            -->
            <v-tabs-window v-model="activeTab">
                <v-tabs-window-item
                    v-for="tag in openTags"
                    :id="`translation-panel-${tag}`"
                    :key="tag"
                    :value="tag"
                    role="tabpanel"
                    :aria-labelledby="`translation-tab-${tag}`"
                >
                    <v-text-field
                        v-model="form.translations[tag]!.title"
                        type="text"
                        :label="t('product-create-page.label-title')"
                        v-bind="
                            fieldErrorProps(
                                showErrors && !form.translations[tag]?.title
                                    ? [t('products-form.title-required')]
                                    : []
                            )
                        "
                        data-test="translation-title-field"
                        class="mb-2"
                    />
                    <v-textarea
                        v-model="form.translations[tag]!.description"
                        :label="t('product-create-page.label-description')"
                        :rows="5"
                        data-test="translation-description-field"
                    />
                </v-tabs-window-item>
            </v-tabs-window>

            <v-text-field
                v-model="form.price"
                :label="t('product-create-page.label-price')"
                inputmode="decimal"
                :suffix="shopCurrency"
                v-bind="fieldErrorProps(showErrors ? formErrors.price : [])"
                data-test="product-price-field"
                class="mb-2 mt-4"
            />
            <v-number-input
                v-model="form.weight"
                :label="t('product-create-page.label-weight')"
                :min="0"
                :step="1"
                :precision="0"
                control-variant="stacked"
                :hint="
                    form.weight === undefined
                        ? t('product-create-page.hint-weight-missing')
                        : undefined
                "
                persistent-hint
                data-test="product-weight-field"
                class="mb-2"
            />
            <v-text-field
                v-model="form.releaseDate"
                type="date"
                :label="t('product-create-page.label-release-date')"
                :hint="t('product-create-page.hint-release-date')"
                persistent-hint
                clearable
                data-test="product-release-date-field"
                class="mb-2"
            />
            <v-checkbox
                v-model="form.allowBackorder"
                :label="t('product-create-page.label-allow-backorder')"
                :hint="
                    t('product-create-page.hint-allow-backorder', { days: backorderPromiseDays })
                "
                persistent-hint
                data-test="product-allow-backorder-field"
                class="mb-2"
            />
            <v-text-field
                v-if="form.allowBackorder"
                v-model="form.restockDate"
                type="date"
                :label="t('product-create-page.label-restock-date')"
                :hint="t('product-create-page.hint-restock-date', { days: backorderPromiseDays })"
                persistent-hint
                clearable
                data-test="product-restock-date-field"
                class="mb-2"
            />
            <v-select
                v-model="form.taxClass"
                :label="t('product-create-page.label-tax-class')"
                :items="[
                    { title: t('product-create-page.tax-class-standard'), value: undefined },
                    { title: t('product-create-page.tax-class-reduced'), value: 'reduced' },
                    { title: t('product-create-page.tax-class-zero'), value: 'zero' }
                ]"
                data-test="product-tax-class-field"
                class="mb-2"
            />
            <!--
                Contributions from other modules (the opening stock, from `inventory`): this view
                never imports them, and the create body carries nothing of theirs.
            -->
            <component
                :is="contribution"
                v-for="(contribution, index) in afterCreateContributions"
                :key="index"
                :register-after-create="registerAfterCreate"
            />
            <v-combobox
                v-model="form.categories"
                multiple
                chips
                closable-chips
                :label="t('product-create-page.label-categories')"
                data-test="product-categories-field"
                class="mb-2"
            />
            <v-combobox
                v-model="form.tags"
                multiple
                chips
                closable-chips
                :label="t('product-create-page.label-tags')"
                data-test="product-tags-field"
                class="mb-2"
            />
            <FormImageUpload
                v-model="form.imageUpload"
                v-bind="fieldErrorProps(showErrors ? formErrors.imageUpload : [])"
                :progress="uploadProgress"
                :disabled="isSubmitting"
                class="mt-2"
            />
            <v-switch
                v-model="form.active"
                :label="t('product-create-page.label-active')"
                data-test="product-active-field"
            />
            <v-switch
                v-model="form.purchasable"
                :label="t('product-create-page.label-purchasable')"
                :hint="t('product-create-page.hint-purchasable')"
                persistent-hint
                data-test="product-purchasable-field"
            />
            <v-switch
                v-model="form.requiresShipping"
                :label="t('product-create-page.label-requires-shipping')"
                data-test="product-requires-shipping-field"
            />
            <v-switch
                v-model="form.noWithdrawal"
                :label="t('product-create-page.label-no-withdrawal')"
                :hint="t('product-create-page.hint-no-withdrawal')"
                persistent-hint
                data-test="product-no-withdrawal-field"
            />

            <InlineErrorAlert :message="submitError" data-test="product-create-submit-error" />
        </FormCard>
    </div>
</template>
