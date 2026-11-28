<script setup lang="ts">
/**
 * @module
 * One product as a shopper sees it in the catalogue grid: picture, name, price, availability, and
 * the storefront buttons other modules contribute (`product-actions` — add to cart, save). No
 * staff controls: edit and delete live in the table staff get instead. The card links to the
 * product page through its title, so the accessible name of the link is the product's own.
 */
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';
import { storeToRefs } from 'pinia';
import { routerLinkI18n } from '@/i18n/router-link.ts';
import { useSlot } from '@/kernel/slots';
import { useSessionStore } from '@/infrastructure/session.ts';
import { formatCurrency, formatDay } from '@/infrastructure/utils/formatters.ts';
import type { ThemeColor } from '@/ui/types.ts';
import LazyImage from '@/ui/molecules/LazyImage.vue';
import type { Product } from '@types';
import { shelfStateOf, type ShelfState } from '../domain';
import { availabilityOf } from '../availability.ts';
import { backorderPromiseDays } from '@/modules/shop';

/**
 * The product to show.
 */
const { product } = defineProps<{
    product: Product;
}>();

/**
 * Translation function.
 */
const { t } = useI18n();

/**
 * Whether a visitor is signed in — a guest is told to sign in instead of being offered buttons.
 */
const { isAuth } = storeToRefs(useSessionStore());

/**
 * The buttons other modules put on a product. This card hosts the same slot the product page
 * does, so it never learns who contributes.
 */
const productActions = useSlot('product-actions');

/**
 * The badge text of each shelf state, as literal keys so a translation check can see every one.
 */
const SHELF_LABELS: Record<ShelfState, string> = {
    'in-stock': 'product-card.in-stock',
    'low-stock': 'product-card.low-stock',
    preorder: 'product-card.preorder',
    backorder: 'product-card.backorder',
    'out-of-stock': 'product-card.out-of-stock',
    'preorders-full': 'product-card.preorders-full',
    'off-sale': 'product-card.off-sale'
};

/**
 * The badge colour of each shelf state; `satisfies` makes a new state fail the type check.
 */
const SHELF_COLORS = {
    'in-stock': 'success',
    'low-stock': 'warning',
    preorder: 'info',
    backorder: 'warning',
    'out-of-stock': 'error',
    'preorders-full': 'error',
    'off-sale': 'error'
} satisfies Record<ShelfState, ThemeColor>;

/**
 * The shelf as the shopper reads it: off sale outranks the server's availability. Absent while the
 * availability is still loading: the card shows no badge rather than a wrong one.
 */
const shelf = computed(() => shelfStateOf(product, availabilityOf(product.id), new Date()));

/**
 * The badge text. A preorder and a backorder name the day the server promises
 * (`availabilityDate`); a backorder whose product names no restock date says "within 30 days"
 * instead, since the server's date then only counts those days from today.
 */
const shelfText = computed(() =>
    shelf.value === undefined
        ? ''
        : shelf.value === 'backorder' && !product.restockDate
          ? t('product-card.backorder-undated', { days: backorderPromiseDays.value })
          : t(
                SHELF_LABELS[shelf.value],
                {
                    date: formatDay(availabilityOf(product.id)?.availabilityDate),
                    count: availabilityOf(product.id)?.quantityAvailable ?? 0
                },
                availabilityOf(product.id)?.quantityAvailable ?? 0
            )
);
</script>

<template>
    <!--
        One target: the title link's `after:` layer covers the card, and the buttons sit above it.
        Still a single link, so a reader hears the product once.
    -->
    <v-card tag="article" hover class="relative flex h-full flex-col" data-test="product-card">
        <!-- Decorative: the title link right below already names the product. -->
        <LazyImage
            :src="product.imageUrl"
            :thumbnail-src="product.thumbnailUrl"
            alt=""
            :width="360"
            :height="240"
            fill
            rounded-class="rounded-none"
        />
        <div class="flex flex-1 flex-col gap-3 p-4">
            <!-- Two lines reserved where cards sit side by side, so a row's prices line up. -->
            <h3 class="m-0 text-base font-medium sm:min-h-12">
                <RouterLink
                    :to="routerLinkI18n({ name: 'ProductTarget', params: { id: product.id } })"
                    class="text-on-surface no-underline after:absolute after:inset-0"
                    data-test="product-card-link"
                >
                    {{ product.title }}
                </RouterLink>
            </h3>
            <div class="flex flex-wrap items-center justify-between gap-2">
                <p class="m-0 text-xl font-bold" data-test="product-card-price">
                    {{ formatCurrency(product.price, product.currency) }}
                </p>
                <v-chip
                    v-if="shelf"
                    size="small"
                    variant="tonal"
                    :color="SHELF_COLORS[shelf]"
                    :data-shelf="shelf"
                    data-test="product-card-availability"
                >
                    {{ shelfText }}
                </v-chip>
            </div>
            <div
                v-if="productActions.length > 0"
                class="relative z-1 mt-auto flex flex-wrap items-start gap-2"
            >
                <component
                    :is="action"
                    v-for="(action, index) in productActions"
                    :key="index"
                    :product="product"
                />
            </div>
            <p v-if="!isAuth" class="m-0 text-xs opacity-muted" data-test="product-card-login">
                {{ t('product-card.login-to-buy') }}
            </p>
        </div>
    </v-card>
</template>
