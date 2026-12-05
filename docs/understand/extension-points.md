---
type: reference
audience: [developer, architect]
---

# Extension points

The places a module plugs something in that no core page uses today, on purpose. Each one is read
by the kernel or the shell, has a test, and is there so a fork's module finds the door instead of
copying logic around it.

| Point                                           | Declared where                                                          | Who reads it                                                                                 | Test                                                  |
| ----------------------------------------------- | ----------------------------------------------------------------------- | -------------------------------------------------------------------------------------------- | ----------------------------------------------------- |
| A pinned nav entry: `pinned`, `badge`, `detail` | `AppModule.navigation` (`AppNavigationEntry`, `src/kernel/registry.ts`) | `AppNavigation.vue`: the button beside the account menu, its live count and its live text    | `tests/unit/app/app-navigation.spec.ts`               |
| Nav `group`                                     | `AppNavigationEntry.group`                                              | `AppNavigation.vue`: the sub-heading above a run of entries                                  | `tests/unit/app/app-navigation.spec.ts`               |
| `auditFlags`                                    | `AppModule.auditFlags`                                                  | `AdminAuditTab.vue`, through `src/kernel/audit-flags.ts`: the flag filter and the row badges | `tests/unit/kernel/registry.spec.ts`                  |
| Slot `home`                                     | `AppModule.slots` (`src/kernel/slots.ts`)                               | `Home.vue`: the components a module puts on the home page                                    | `tests/unit/app/home-page.spec.ts`                    |
| Slot `app-bar`                                  | `AppModule.slots`                                                       | `AppNavigation.vue`: a component beside the account menu                                     | `tests/unit/app/app-navigation.spec.ts`               |
| `trackBrowsing`                                 | `useAnalyticsConsentStore` (`src/infrastructure/analytics-consent.ts`)  | The store itself: sends one browsing event to Umami, only after a yes                        | `tests/unit/infrastructure/analytics-consent.spec.ts` |

No core page uses a row's point today, on purpose: the template stays small, and the point is
documented here instead of being exercised by a page that has no need of it.

## Read next

- [Modules](./modules.md): what a module declares in its manifest.
- [Adding and deleting a domain](./modules-adding-and-deleting.md): the procedure.
