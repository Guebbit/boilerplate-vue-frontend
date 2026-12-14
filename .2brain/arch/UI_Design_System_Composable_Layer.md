---
tags:
  - 2brain
  - 2brain/arch
  - project/target-repo
type: architecture
component: UI_Design_System_Composable_Layer
---

```mermaid
graph LR
    Input_Modality_Accessibility_Interaction_Behaviors["Input-Modality & Accessibility Interaction Behaviors"]
    Shared_Confirmation_Dialog_Store_Form_Commit_Guard["Shared Confirmation Dialog Store & Form-Commit Guard"]
    List_Filter_State_Form_Hydration_Orchestration["List/Filter State & Form-Hydration Orchestration"]
    Input_Modality_Accessibility_Interaction_Behaviors -- "dispatches destructive row writes to the shared confirmation surface" --> Shared_Confirmation_Dialog_Store_Form_Commit_Guard
    Shared_Confirmation_Dialog_Store_Form_Commit_Guard -- "restores keyboard focus to the dialog opener after a confirmation closes" --> List_Filter_State_Form_Hydration_Orchestration
    List_Filter_State_Form_Hydration_Orchestration -- "drives URL-state sync and filter-choice derivation for list pages" --> Input_Modality_Accessibility_Interaction_Behaviors
```

## Details

The presentation-layer composable and dialog-store surface that the design rules police. It provides the reusable UI behaviors (focus tooltip, copy-to-clipboard, hold-while-submitting, leave guard, list search/URL state, filter choices) and the shared dialog store. These are the consumers of the design system whose markup and styling must satisfy the theme-token and invasive-CSS contracts defined in the enforcement core.

### Input-Modality & Accessibility Interaction Behaviors
The device- and accessibility-aware interaction behaviors that adapt UI to the visitor's input modality and keyboard flow. It provides focus-driven tooltip open/close (keyboard :focus-visible aware, touch-safe), media-query and touch-friendly sizing, translation tab-order, row-action request shaping, deleted-filter option derivation, and list URL-state typing. These are the behaviors that make the design system's components behave correctly across hover/touch devices and keyboard navigation.

**Related Classes/Methods**:

- `src.app.components.use-focus-tooltip.useFocusTooltip`:52-72
- `src.ui.composables.use-touch-friendly-size.useTouchFriendlySize`:43-47
- `src.ui.composables.use-media-query.useMediaQuery`:20-47
- `src.ui.composables.use-row-actions.RowActionRequest`:32-45

**Source Files:**

- `src/app/components/use-focus-tooltip.ts`
  - `src.app.components.use-focus-tooltip.FocusTooltip` (L16-L33) - Interface
  - `src.app.components.use-focus-tooltip.useFocusTooltip` (L52-L72) - Class
  - `src.app.components.use-focus-tooltip.useFocusTooltip.openTooltipOnRealFocus` (L61-L64) - Method
  - `src.app.components.use-focus-tooltip.useFocusTooltip.closeTooltip` (L65-L70) - Method
  - `src.app.components.use-focus-tooltip.useFocusTooltip.closeTooltip.setTimeout() callback` (L67-L69) - Function
- `src/ui/composables/use-deleted-filter-options.ts`
  - `src.ui.composables.use-deleted-filter-options.useDeletedFilterOptions` (L34-L42) - Class
  - `src.ui.composables.use-deleted-filter-options.useDeletedFilterOptions.computed() callback` (L37-L41) - Function
- `src/ui/composables/use-list-url-state.ts`
  - `src.ui.composables.use-list-url-state.ListUrlStateOptions` (L49-L66) - Interface
  - `src.ui.composables.use-list-url-state.ListUrlState` (L71-L77) - Interface
  - `src.ui.composables.use-list-url-state.useListUrlState.hydrate.present` (L151-L151) - Class
  - `src.ui.composables.use-list-url-state.useListUrlState.hydrate.present.ownKeys.some() callback` (L151-L151) - Function
- `src/ui/composables/use-media-query.ts`
  - `src.ui.composables.use-media-query.useMediaQuery` (L20-L47) - Class
  - `src.ui.composables.use-media-query.useMediaQuery.onScopeDispose() callback` (L42-L44) - Function
- `src/ui/composables/use-row-actions.ts`
  - `src.ui.composables.use-row-actions.RowActionRequest` (L32-L45) - Interface
  - `src.ui.composables.use-row-actions.ConfirmedRowActionRequest` (L50-L59) - Interface
- `src/ui/composables/use-touch-friendly-size.ts`
  - `src.ui.composables.use-touch-friendly-size.useIsTouch` (L25-L35) - Class
  - `src.ui.composables.use-touch-friendly-size.useIsTouch.computed() callback` (L34-L34) - Function
  - `src.ui.composables.use-touch-friendly-size.useTouchFriendlySize` (L43-L47) - Class
  - `src.ui.composables.use-touch-friendly-size.useTouchFriendlySize.computed() callback` (L46-L46) - Function
  - `src.ui.composables.use-touch-friendly-size.useTouchTarget` (L55-L59) - Class
  - `src.ui.composables.use-touch-friendly-size.useTouchTarget.computed() callback` (L58-L58) - Function
  - `src.ui.composables.use-touch-friendly-size.useTouchChipSize` (L67-L71) - Class
  - `src.ui.composables.use-touch-friendly-size.useTouchChipSize.computed() callback` (L70-L70) - Function
- `src/ui/composables/use-translation-tab-order.ts`
  - `src.ui.composables.use-translation-tab-order.useTranslationTabOrder` (L23-L34) - Class
  - `src.ui.composables.use-translation-tab-order.useTranslationTabOrder.computed() callback` (L27-L34) - Function
  - `src.ui.composables.use-translation-tab-order.computed() callback.tags.filter() callback` (L30-L30) - Function
- `src/ui/vuetify/icons.ts`
  - `src.ui.vuetify.icons.lucideIconSet` (L122-L138) - Class
  - `src.ui.vuetify.icons.lucideIconSet.component` (L132-L137) - Method

### Shared Confirmation Dialog Store & Form-Commit Guard
The app's single modal confirmation surface and the flows that drive it. It owns the promise-based, queued dialog store (the themed, async replacement for globalThis.confirm) and the behaviors that ask it: the leave guard (unsaved-changes protection on route leave and tab close), copy-to-clipboard, and the confirmed row-action pipeline. This is the 'ask the viewer, then act' flow of the design system, kept free of Vuetify so it is testable in jsdom.

**Related Classes/Methods**:

- `src.ui.dialog.useDialogStore`:83-123
- `src.ui.composables.use-leave-guard.useLeaveGuard`:50-130
- `src.ui.composables.use-copy-to-clipboard.useCopyToClipboard`:25-35

**Source Files:**

- `src/ui/composables/use-copy-to-clipboard.ts`
  - `src.ui.composables.use-copy-to-clipboard.useCopyToClipboard` (L25-L35) - Class
  - `src.ui.composables.use-copy-to-clipboard.useCopyToClipboard.<function>` (L30-L34) - Function
  - `src.ui.composables.use-copy-to-clipboard.useCopyToClipboard.<function>.then() callback` (L31-L34) - Function
- `src/ui/composables/use-leave-guard.ts`
  - `src.ui.composables.use-leave-guard.UseLeaveGuardReturn` (L16-L22) - Interface
  - `src.ui.composables.use-leave-guard.LeaveGuardWords` (L28-L37) - Interface
  - `src.ui.composables.use-leave-guard.useLeaveGuard` (L50-L130) - Class
  - `src.ui.composables.use-leave-guard.watch() callback` (L68-L70) - Function
  - `src.ui.composables.use-leave-guard.useLeaveGuard.onBeforeRouteLeave() callback` (L76-L97) - Function
  - `src.ui.composables.use-leave-guard.useLeaveGuard.onBeforeRouteLeave() callback.then() callback` (L89-L96) - Function
  - `src.ui.composables.use-leave-guard.useLeaveGuard.onBeforeRouteLeave() callback.then() callback.then() callback` (L92-L95) - Function
  - `src.ui.composables.use-leave-guard.useLeaveGuard.watch() callback` (L117-L120) - Function
  - `src.ui.composables.use-leave-guard.useLeaveGuard.onScopeDispose() callback` (L123-L123) - Function
  - `src.ui.composables.use-leave-guard.useLeaveGuard.markSaved` (L126-L128) - Method
- `src/ui/composables/use-list-url-state.ts`
  - `src.ui.composables.use-list-url-state.useListUrlState.ownKeys` (L143-L143) - Class
  - `src.ui.composables.use-list-url-state.useListUrlState.ownKeys.map() callback` (L143-L143) - Function
- `src/ui/composables/use-row-actions.ts`
  - `src.ui.composables.use-row-actions.RowActionErrorSink` (L18-L27) - Interface
  - `src.ui.composables.use-row-actions.UseRowActionsReturn` (L64-L74) - Interface
  - `src.ui.composables.use-row-actions.run` (L94-L101) - Class
  - `src.ui.composables.use-row-actions.run.then() callback` (L97-L97) - Function
  - `src.ui.composables.use-row-actions.useRowActions.run.then() callback` (L99-L99) - Function
  - `src.ui.composables.use-row-actions.useRowActions.run.catch() callback` (L100-L100) - Function
  - `src.ui.composables.use-row-actions.runConfirmed` (L109-L114) - Class
  - `src.ui.composables.use-row-actions.useRowActions.runConfirmed.singleFlight() callback` (L110-L113) - Function
  - `src.ui.composables.use-row-actions.useRowActions.runConfirmed.singleFlight() callback.then() callback` (L113-L113) - Function
- `src/ui/composables/use-translation-tab-order.ts`
  - `src.ui.composables.use-translation-tab-order.useTranslationTabOrder.computed() callback.tags` (L30-L30) - Class
  - `src.ui.composables.use-translation-tab-order.useTranslationTabOrder.computed() callback.tags.filter() callback` (L32-L32) - Function
- `src/ui/dialog.ts`
  - `src.ui.dialog.useDialogStore` (L83-L123) - Class
  - `src.ui.dialog.useDialogStore.defineStore('dialog') callback` (L83-L123) - Function
  - `src.ui.dialog.defineStore('dialog') callback.confirm` (L100-L103) - Class
  - `src.ui.dialog.useDialogStore.defineStore('dialog') callback.confirm.<function>` (L101-L103) - Function
- `src/ui/directives/focusable-scroll.ts`
  - `src.ui.directives.focusable-scroll.vFocusableScroll` (L20-L36) - Class
  - `src.ui.directives.focusable-scroll.vFocusableScroll.mounted` (L22-L29) - Method
  - `src.ui.directives.focusable-scroll.vFocusableScroll.updated` (L31-L35) - Method

### List/Filter State & Form-Hydration Orchestration
The orchestration of a list page's search/filter state and an edit form's hydration lifecycle. It provides the search/reset handlers, the URL-state sync, filter-choice derivation (any/deleted), the hold-while-submitting hydration freeze that prevents optimistic-rollback overwrites, return-focus restoration, and the theme-color meta sync that keeps the browser chrome in step with the active theme. This is the 'keep the list and the form in a consistent, restorable state' flow of the design system.

**Related Classes/Methods**:

- `src.ui.composables.use-list-search.useListSearch`:47-63
- `src.ui.composables.use-hold-while-submitting.holdWhileSubmitting`:20-32
- `src.ui.composables.use-any-filter-choice.useAnyFilterChoice`:23-30
- `src.ui.composables.use-return-focus.useReturnFocus`:17-68
- `src.ui.composables.use-theme-color-meta.useThemeColorMeta`:18-37

**Source Files:**

- `src/ui/composables/use-any-filter-choice.ts`
  - `src.ui.composables.use-any-filter-choice.useAnyFilterChoice` (L23-L30) - Class
  - `src.ui.composables.use-any-filter-choice.useAnyFilterChoice.get` (L28-L28) - Method
  - `src.ui.composables.use-any-filter-choice.useAnyFilterChoice.set` (L29-L29) - Method
- `src/ui/composables/use-deleted-filter-options.ts`
  - `src.ui.composables.use-deleted-filter-options.DeletedFilterOption` (L22-L27) - Interface
  - `src.ui.composables.use-deleted-filter-options.useDeletedFilterChoice` (L52-L61) - Class
  - `src.ui.composables.use-deleted-filter-options.useDeletedFilterChoice.get` (L57-L57) - Method
  - `src.ui.composables.use-deleted-filter-options.useDeletedFilterChoice.set` (L58-L60) - Method
- `src/ui/composables/use-hold-while-submitting.ts`
  - `src.ui.composables.use-hold-while-submitting.holdWhileSubmitting` (L20-L32) - Class
  - `src.ui.composables.use-hold-while-submitting.holdWhileSubmitting.computed() callback` (L25-L31) - Function
- `src/ui/composables/use-list-search.ts`
  - `src.ui.composables.use-list-search.ListSearchOptions` (L12-L29) - Interface
  - `src.ui.composables.use-list-search.ListSearchHandlers` (L34-L39) - Interface
  - `src.ui.composables.use-list-search.useListSearch` (L47-L63) - Class
  - `src.ui.composables.use-list-search.useListSearch.handleSearch` (L50-L54) - Method
  - `src.ui.composables.use-list-search.useListSearch.handleReset` (L55-L62) - Method
- `src/ui/composables/use-list-url-state.ts`
  - `src.ui.composables.use-list-url-state.useListUrlState.sync.foreign` (L190-L192) - Class
  - `src.ui.composables.use-list-url-state.useListUrlState.sync.foreign.filter() callback` (L191-L191) - Function
- `src/ui/composables/use-return-focus.ts`
  - `src.ui.composables.use-return-focus.useReturnFocus` (L17-L68) - Class
  - `src.ui.composables.use-return-focus.useReturnFocus.watch() callback` (L46-L56) - Function
  - `src.ui.composables.use-return-focus.useReturnFocus.watch() callback.nextTick() callback` (L55-L55) - Function
  - `src.ui.composables.use-return-focus.useReturnFocus.onScopeDispose() callback` (L62-L67) - Function
  - `src.ui.composables.use-return-focus.useReturnFocus.onScopeDispose() callback.nextTick() callback` (L66-L66) - Function
- `src/ui/composables/use-theme-color-meta.ts`
  - `src.ui.composables.use-theme-color-meta.useThemeColorMeta` (L18-L37) - Class
  - `src.ui.composables.use-theme-color-meta.watch() callback` (L27-L27) - Function
  - `src.ui.composables.use-theme-color-meta.useThemeColorMeta.watch() callback` (L28-L34) - Function
- `src/ui/dialog.ts`
  - `src.ui.dialog.DialogRequest` (L17-L51) - Interface
  - `src.ui.dialog.DialogEntry` (L56-L65) - Interface
