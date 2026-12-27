<script lang="ts">
/**
 * Named component block: gives the SFC a stable `name` for devtools/`<KeepAlive>`,
 * required alongside `<script setup>` since the latter cannot declare one itself.
 */
export default {
    name: 'HumanCheck'
};
</script>

<script setup lang="ts">
/**
 * @module
 * Provider-neutral human-challenge widget. Reads `antibot` on `GET /config` on mount and renders
 * whichever vendor is currently active: nothing for `none`, ALTCHA's web component for `altcha`,
 * Cloudflare Turnstile's vendor script for `turnstile`. A hosting form listens for `solved` once the
 * visitor passes, and attaches the token as `antibot-challenge-token` on its own submit via
 * `withAntibotToken` — this component never calls the route it protects. A solved check works once:
 * the form raises `resetSignal` after the try, and the box empties itself and says so.
 *
 * Rung 3 of the ladder; the provider registry and the ladder are in the paired backend's page.
 *
 * @see boilerplate-node-backend/docs/modules/antibot.md
 */
import { nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { useI18n } from 'vue-i18n';
import { fetchAntibotConfig } from '../config.ts';
import { logger } from '@/infrastructure/utils/logger.ts';
import { readApiUrl } from '@/infrastructure/runtime-config.ts';
import 'altcha';
import type { AltchaWidgetElement } from 'altcha';

/**
 * Raised by the hosting form once a try has spent the check (`useAntibotToken`).
 */
const { resetSignal = 0 } = defineProps<{ resetSignal?: number }>();

/**
 * Emitted the moment either vendor hands back a usable token: how a hosting form gets it.
 */
const emit = defineEmits<(event: 'solved', token: string) => void>();

const { t } = useI18n();

/**
 * Whether the box says "tick it again": after a try spent the check, or the solved one grew old.
 */
const askAgain = ref(false);

/**
 * The active provider's name, `undefined` while `antibot` on `GET /config` is still in flight.
 * `'none'` renders nothing; anything else picks one branch below.
 */
const provider = ref<string>();

/** The mounted `<altcha-widget>`, once the `altcha` branch renders it. */
const altchaElement = ref<AltchaWidgetElement>();

/** Container Cloudflare Turnstile's `render()` mounts its iframe into. */
const turnstileElement = ref<HTMLDivElement>();

/** Turnstile's own widget id, needed to remove it cleanly on unmount. */
let turnstileWidgetId: string | undefined;

/**
 * Cloudflare Turnstile: the subset of its global this component calls. Read through a narrowing
 * cast rather than a `declare global` augmentation — `<script setup>` is function-scoped once
 * compiled, and vue-tsc rejects an ambient declaration there as not top-level. No npm wrapper for
 * one script and one `render()` call.
 * https://developers.cloudflare.com/turnstile/get-started/client-side-rendering/
 */
interface TurnstileGlobal {
    render: (container: HTMLElement, options: Record<string, unknown>) => string;
    remove: (widgetId: string) => void;
    reset: (widgetId: string) => void;
}

/**
 * Reads Cloudflare's `globalThis.turnstile`, once its vendor script has attached it.
 *
 * @returns The global, or `undefined` before the script has loaded.
 */
const turnstileGlobal = (): TurnstileGlobal | undefined =>
    /**
     * Single cast narrowing an untyped vendor global — `globalThis` is a real, concrete type
     * here, never `unknown`, so this is not the laundering `as unknown as X` pattern.
     */
    (globalThis as typeof globalThis & { turnstile?: TurnstileGlobal }).turnstile;

/**
 * Loads a vendor `<script>` exactly once per `src` and resolves once it has run — a second
 * `HumanCheck` on the same page (e.g. after a route change) reuses the first load instead of
 * injecting a duplicate.
 *
 * @param src - The script's URL.
 * @returns A promise resolving once the script has loaded.
 */
const loadVendorScript = (src: string): Promise<void> => {
    const existing = document.querySelector<HTMLScriptElement>(
        `script[data-antibot-vendor="${src}"]`
    );
    if (existing)
        return existing.dataset.loaded === 'true'
            ? Promise.resolve()
            : new Promise((resolve) =>
                  existing.addEventListener('load', () => resolve(), { once: true })
              );

    return new Promise((resolve, reject) => {
        const script = document.createElement('script');
        script.src = src;
        script.async = true;
        script.dataset.antibotVendor = src;
        script.addEventListener(
            'load',
            () => {
                script.dataset.loaded = 'true';
                resolve();
            },
            { once: true }
        );
        script.addEventListener(
            'error',
            () => reject(new Error(`HumanCheck: failed to load ${src}`)),
            { once: true }
        );
        document.head.append(script);
    });
};

/**
 * Tells the widget where its challenge is, so it fetches one at each tick: a challenge's short life
 * then starts at the tick, and a reset box never solves the spent one again.
 * https://github.com/altcha-org/altcha#configuration
 *
 * @param challengeUrl - The route on this API, from the public config.
 */
const configureAltcha = (challengeUrl: string) => {
    const widget = altchaElement.value;
    /**
     * `typeof widget.configure === 'function'` rather than just checking `widget`: custom
     * elements upgrade the instant `customElements.define` has run, which happens at import
     * time above — but a widget that failed to load its script is still a plain, unupgraded
     * element sitting in the DOM, and calling a method it never gained would throw.
     */
    if (!widget || typeof widget.configure !== 'function') return;
    return widget.configure({ challenge: `${readApiUrl().replace(/\/$/, '')}${challengeUrl}` });
};

/**
 * Reads the solved payload off ALTCHA's `verified` event and emits it.
 * https://github.com/altcha-org/altcha#events
 */
const onAltchaVerified = (event: Event): void => {
    const { payload } = (event as CustomEvent<{ payload?: string }>).detail;
    if (!payload) return;
    askAgain.value = false;
    emit('solved', payload);
};

/**
 * Cloudflare Turnstile: renders the widget into {@link turnstileElement}. `sitekey` is the public
 * half of the pair `antibot` on `GET /config` published; `callback` is how Turnstile hands back the
 * solved token — there is no DOM event to listen for instead.
 * https://developers.cloudflare.com/turnstile/get-started/client-side-rendering/
 */
const renderTurnstile = (siteKey: string): void => {
    const container = turnstileElement.value;
    const turnstile = turnstileGlobal();
    if (!container || !turnstile) return;
    turnstileWidgetId = turnstile.render(container, {
        sitekey: siteKey,
        callback: (solvedToken: string) => {
            askAgain.value = false;
            emit('solved', solvedToken);
        }
    });
};

/**
 * Renders the chosen provider's widget, once its DOM branch exists.
 *
 * @param activeProvider - Which provider the API selected.
 * @param parameters - The provider parameters from the antibot config.
 * @returns Resolves when the widget is rendered; no-op for a Turnstile config missing its keys.
 */
const mountProvider = (
    activeProvider: 'turnstile' | 'altcha',
    parameters: { siteKey?: string; scriptUrl?: string; challengeUrl?: string }
) => {
    const { siteKey, scriptUrl, challengeUrl } = parameters;
    if (activeProvider === 'altcha')
        return challengeUrl ? configureAltcha(challengeUrl) : undefined;
    if (!siteKey || !scriptUrl) return;
    return loadVendorScript(scriptUrl).then(() => renderTurnstile(siteKey));
};

/**
 * Reads the active provider and renders its branch. `nextTick` is required, not defensive: setting
 * `provider` only SCHEDULES the `v-if`/`v-else-if` branch's DOM update, so `altchaElement`/
 * `turnstileElement` are still `undefined` in the microtask right after the assignment.
 */
onMounted(() => {
    void fetchAntibotConfig()
        .then((envelope) => {
            provider.value = envelope.provider;
            const activeProvider = provider.value;
            if (activeProvider !== 'turnstile' && activeProvider !== 'altcha') return;

            return nextTick().then(() => mountProvider(activeProvider, envelope.parameters));
        })
        /**
         * An unreachable API or a vendor script that would not load leaves the widget absent, and
         * nothing else: the health banner already says the API is down, and the form's own submit
         * reports its refusal. Left uncaught, it is an unhandled rejection on every page that
         * hosts a check.
         */
        .catch((error: unknown) => {
            logger.warn('HumanCheck: the human check could not be prepared', error);
        });
});

/**
 * Empties the box with the vendor's own reset, which keeps the same element, so the focus stays.
 */
watch(
    () => resetSignal,
    () => {
        askAgain.value = true;
        if (provider.value === 'altcha') altchaElement.value?.reset();
        else if (turnstileWidgetId) turnstileGlobal()?.reset(turnstileWidgetId);
    }
);

onBeforeUnmount(() => {
    if (turnstileWidgetId) turnstileGlobal()?.remove(turnstileWidgetId);
});
</script>

<template>
    <div
        v-if="provider === 'altcha' || provider === 'turnstile'"
        :data-test="`human-check-${provider}`"
    >
        <altcha-widget
            v-if="provider === 'altcha'"
            ref="altchaElement"
            @verified="onAltchaVerified"
            @expired="askAgain = true"
        />
        <div v-else ref="turnstileElement" />
        <!-- Always in the page: a live region added together with its text is not read out. -->
        <p role="status" class="text-sm">{{ askAgain ? t('human-check.tick-again') : '' }}</p>
    </div>
</template>
