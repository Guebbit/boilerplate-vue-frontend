<script lang="ts">
/**
 * Named component block: gives the SFC a stable `name` for devtools/`<KeepAlive>`,
 * required alongside `<script setup>` since the latter cannot declare one itself.
 */
export default {
    name: 'WishlistPage'
};
</script>

<script setup lang="ts">
/**
 * @module
 * Wishlist page. Renders the store's saved lines, joined against the cart store's
 * product-title cache, with the two exits: move-to-cart and remove. The wishlist answers ids only:
 * each line wears what the one availability store says about its product ("Sold out", "Not
 * available right now", "No longer available"), read for the whole list through the
 * `availability-watch` slot. Only a removed line cannot be moved; a sold-out or off-sale product
 * moves into nothing, and the answer says so.
 */
import ListEmptyState from '@/ui/molecules/ListEmptyState.vue';
import { computed, onMounted, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { useRouter } from 'vue-router';
import { storeToRefs } from 'pinia';
import { Heart, ShoppingCart, TriangleAlert } from 'lucide-vue-next';
import { routerLinkI18n } from '@/i18n/router-link.ts';
import { linkIfRouted } from '@/kernel/route-link.ts';
import { useWishlistStore } from '../store.ts';
import { availabilityOf, useProductLines } from '@/modules/products';
import { useSlot } from '@/kernel/slots.ts';
import { EToastType, useNotificationsStore } from '@guebbit/vue-toolkit';
import { useBlockingError } from '@/infrastructure/utils/use-blocking-error.ts';
import { useAmbientError } from '@/infrastructure/utils/use-ambient-error.ts';

import InlineErrorAlert from '@/ui/molecules/InlineErrorAlert.vue';
import LazyImage from '@/ui/molecules/LazyImage.vue';

/**
 * The saved products, rendered from their ids exactly as the cart page renders its lines — the
 * id links to the product page, which is where the full record lives.
 */
const { t } = useI18n();

/**
 * Router instance, for the `hasRoute` checks below — `products` is not a coupling this module's
 * `dependsOn` declares, so both its route names are guarded rather than assumed.
 */
const router = useRouter();

/**
 * The catalogue link the empty state offers — `undefined`, hiding the button entirely, on a
 * build with no `products` module.
 */
const productsListTo = computed(() => linkIfRouted(router, 'ProductsList'));

/**
 * A saved product's own page, or `undefined` when this build ships no `products` module — the
 * title then renders as plain text instead of a dead link.
 *
 * @param productId - The saved product.
 */
const productTargetTo = (productId: string) =>
    linkIfRouted(router, 'ProductTarget', { id: productId });

/**
 * Toast dispatcher, used to report every outcome to the visitor.
 */
const { addMessage } = useNotificationsStore();

/**
 * The wishlist's three actions: load it, drop a line, and move a line into the cart.
 */
const { fetchWishlist, removeFromWishlist, moveToCart } = useWishlistStore();

/**
 * The wishlist's lines, and whether a move-to-cart or remove is already in flight — both actions
 * share the store's one loading flag, so either blocks the other.
 */
const { items, loading } = storeToRefs(useWishlistStore());

/**
 * The saved products' titles — the wishlist answers ids only, and the products store holds the
 * records.
 */
const { titleOf, productOf, loadProducts, lineLabel, statusOf, isRemoved } = useProductLines();

/**
 * The availability watcher `inventory` contributes, read for the saved lines: the list is one
 * batch of at most a hundred ids a call. A slot because `inventory` owns the read and this module
 * cannot depend on it (`availability.ts` in `products`).
 */
const availabilityWatchers = useSlot('availability-watch');

/**
 * The saved products' ids, for the watcher.
 */
const savedIds = computed(() => items.value.map(({ productId }) => productId));

/**
 * What a saved line's product can do now: the shared availability answer, read once for the list.
 *
 * @param productId - The saved product.
 */
const stockOf = (productId: string) => ({
    availability: availabilityOf(productId)?.availability,
    availabilityDate: availabilityOf(productId)?.availabilityDate
});

/**
 * The saved lines' own blocked state — moving a line to the cart or removing it has no per-line
 * slot for an alert, and the list keeps working regardless, so both actions share ONE instance
 * rendered above the lines, the same reasoning `ProductsList.vue`'s row actions use.
 */
const {
    message: lineActionError,
    report: reportLineActionError,
    clear: clearLineActionError
} = useBlockingError();

/**
 * Moves one saved product into the cart.
 *
 * @param productId - The saved product.
 * @returns Nothing; a failure blocks the line actions in place ({@link lineActionError}).
 */
const handleMoveToCart = (productId: string) => {
    clearLineActionError();
    moveToCart(productId)
        .then((warnings) =>
            // Stock held it back: the line stays saved, and the toast says why instead of "moved".
            warnings.length > 0
                ? addMessage(t('wishlist-page.warning-not-moved'), EToastType.WARNING)
                : addMessage(t('wishlist-page.success-moved'))
        )
        .catch((error) => reportLineActionError(error));
};

/**
 * Removes one saved product.
 *
 * @param productId - The saved product.
 * @returns Nothing; a failure blocks the line actions in place ({@link lineActionError}).
 */
const handleRemove = (productId: string) => {
    clearLineActionError();
    removeFromWishlist(productId)
        .then(() => addMessage(t('wishlist-page.success-removed')))
        .catch((error) => reportLineActionError(error));
};

/**
 * Toasts a failed wishlist read; the page has no form to host an inline error.
 */
const onAmbientError = useAmbientError();

/**
 * Whether the last wishlist read failed: with no lines to show, "nothing saved yet" would be a lie.
 */
const loadFailed = ref(false);

/**
 * Loads the wishlist, then the saved products in one batch so each line has a name to render. A
 * failed wishlist read is toasted and sets {@link loadFailed}, so the empty page can offer Retry.
 */
const load = () => {
    loadFailed.value = false;
    return fetchWishlist().then(
        (lines) => loadProducts((lines ?? []).map(({ productId }) => productId)),
        (error: unknown) => {
            loadFailed.value = true;
            onAmbientError(error);
        }
    );
};

onMounted(load);
</script>

<template>
    <div id="wishlist-page">
        <ListEmptyState
            v-if="loadFailed && !loading && items.length === 0"
            :title="t('wishlist-page.load-failed')"
            :icon="TriangleAlert"
            data-test="wishlist-load-failed"
        >
            <template #actions>
                <v-btn variant="tonal" data-test="wishlist-load-retry" @click="load">
                    {{ t('generic.retry') }}
                </v-btn>
            </template>
        </ListEmptyState>
        <ListEmptyState
            v-else-if="!loading && items.length === 0"
            :title="t('wishlist-page.empty')"
            :icon="Heart"
        >
            <template v-if="productsListTo" #actions>
                <v-btn color="primary" :to="routerLinkI18n(productsListTo)">
                    {{ t('wishlist-page.button-go-to-products') }}
                </v-btn>
            </template>
        </ListEmptyState>

        <div v-else class="mx-auto flex w-full max-w-3xl flex-col gap-4">
            <component
                :is="watcher"
                v-for="(watcher, index) in availabilityWatchers"
                :key="index"
                :product-ids="savedIds"
                :stale-time="30 * 1000"
            />
            <InlineErrorAlert :message="lineActionError" data-test="wishlist-line-action-error" />

            <v-card
                v-for="item in items"
                :key="'wishlist-item-' + item.productId"
                data-test="wishlist-item"
                class="flex items-start gap-4 p-5"
            >
                <!-- Decorative: the title beside it already names the product. -->
                <LazyImage
                    :src="productOf(item.productId)?.imageUrl"
                    :thumbnail-src="productOf(item.productId)?.thumbnailUrl"
                    alt=""
                    :width="72"
                    :height="72"
                />
                <div class="min-w-0 flex-1">
                    <h2 class="text-lg font-semibold">
                        <router-link
                            v-if="productTargetTo(item.productId)"
                            class="underline"
                            :to="routerLinkI18n(productTargetTo(item.productId)!)"
                        >
                            {{ titleOf(item.productId) }}
                        </router-link>
                        <span v-else>{{ titleOf(item.productId) }}</span>
                    </h2>
                    <v-chip
                        v-if="lineLabel(item.productId, stockOf(item.productId))"
                        size="small"
                        :color="
                            ['preorder', 'ships-later'].includes(
                                statusOf(item.productId, stockOf(item.productId))
                            )
                                ? 'info'
                                : 'warning'
                        "
                        variant="tonal"
                        label
                        class="mt-1"
                        :data-availability="statusOf(item.productId, stockOf(item.productId))"
                        data-test="wishlist-line-availability"
                    >
                        {{ lineLabel(item.productId, stockOf(item.productId)) }}
                    </v-chip>
                    <div class="mt-3 flex flex-wrap items-center gap-4">
                        <v-btn
                            color="primary"
                            variant="tonal"
                            size="small"
                            data-test="wishlist-move-to-cart"
                            :disabled="loading || isRemoved(item.productId)"
                            :aria-label="
                                t('wishlist-page.button-move-to-cart-named', {
                                    id: titleOf(item.productId)
                                })
                            "
                            @click="handleMoveToCart(item.productId)"
                        >
                            <ShoppingCart :size="16" class="mr-1" aria-hidden="true" />
                            {{ t('wishlist-page.button-move-to-cart') }}
                        </v-btn>
                        <v-btn
                            variant="text"
                            color="error"
                            size="small"
                            data-test="wishlist-remove"
                            :disabled="loading"
                            :aria-label="
                                t('wishlist-page.button-remove-named', {
                                    id: titleOf(item.productId)
                                })
                            "
                            @click="handleRemove(item.productId)"
                        >
                            {{ t('wishlist-page.button-remove') }}
                        </v-btn>
                    </div>
                </div>
            </v-card>
        </div>
    </div>
</template>
