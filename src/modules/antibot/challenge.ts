/**
 * @module
 * The one call `HumanCheck.vue` makes to the antibot API. A `.vue` may not call `@api`
 * (`no-restricted-imports`), so the call lives here.
 */
import { getAntibotChallenge } from '@api';

/**
 * A fresh ALTCHA challenge for the widget to solve. Only meaningful once `fetchAntibotConfig`
 * reports the `altcha` provider — every other provider 404s here.
 */
export const fetchAntibotChallenge = () => getAntibotChallenge();
