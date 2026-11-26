/**
 * @module
 * The one place `products` calls the analytics relay. The consent store decides WHEN a browsing
 * event may be sent; this is the send. A `.vue` may not call `@api`, so the views come here.
 */
import { createAnalyticsEvent } from '@api';
import type { AnalyticsEventRequest } from '@types';
import { useAnalyticsConsentStore } from '@/infrastructure/analytics-consent.ts';

/**
 * Reports one browsing event (a product viewed, a search made) to the backend's relay.
 *
 * @param event - One event from the contract's closed set.
 */
export const trackProductBrowsing = (event: AnalyticsEventRequest): void =>
    useAnalyticsConsentStore().trackBrowsing(() => createAnalyticsEvent(event));
