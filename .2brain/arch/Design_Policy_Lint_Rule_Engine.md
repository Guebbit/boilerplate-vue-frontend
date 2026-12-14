---
tags:
  - 2brain
  - 2brain/arch
  - project/target-repo
type: architecture
component: Design_Policy_Lint_Rule_Engine
---

```mermaid
graph LR
    Form_Input_Template_Validation_Rules["Form & Input Template Validation Rules"]
    Design_Policy_Theme_Token_Enforcement["Design Policy & Theme Token Enforcement"]
    Structural_Lint_Config_Interaction_Rules["Structural Lint Config & Interaction Rules"]
    Structural_Lint_Config_Interaction_Rules -- "Reuses shared template AST traversal vocabulary" --> Form_Input_Template_Validation_Rules
    Structural_Lint_Config_Interaction_Rules -- "Consumes declarative design policy as configuration source" --> Design_Policy_Theme_Token_Enforcement
```

## Details

The declarative design-policy configuration and the suite of custom ESLint rules that validate the generated code surface against the project's design standards. It owns the single source of truth for theme color names, restricted/ambiguous utility class patterns, severity levels per design check, and concrete lint rule implementations (field-autofill, image dimensions, mobile strategy, navigation-as-link, max-depth-through-closures, comment-links). It provides the validation vocabulary that shared-rules and generated artifacts must satisfy at lint time.

### Form & Input Template Validation Rules
This sub-component owns the concrete lint rules that validate form elements, input widgets, and media assets inside Vue SFC templates. It enforces that text inputs carry proper autocomplete attributes (fieldAutofill), that <img> tags declare explicit width/height to prevent layout shift (imgDimensions), that numeric inputs are replaced with validated text inputs (noNumberInput), and that submit buttons follow the project's validation-readiness contract (submitButton). It also provides the shared template AST traversal vocabulary (TemplateElement, TemplateAttribute, findAttribute, spreadsAttributes) that all template-level rules in the subsystem reuse, plus the ui-guidelines-config module that declares banned glued-translation patterns and the check-baseline helper that gates rule severity against a committed baseline. Architecturally, this is the leaf-rule tier for data-entry surfaces — the rules that protect the user-facing form experience.

**Related Classes/Methods**:

- `scripts.eslint.field-autofill.fieldAutofill`:94-187
- `scripts.eslint.img-dimensions.imgDimensions`:29-60
- `scripts.eslint.submit-button.submitButton`:40-65
- `scripts.eslint.ui-guidelines-config.bannedGluedTranslations`:42-51

**Source Files:**

- `scripts/eslint/field-autofill.ts`
  - `scripts.eslint.field-autofill.append` (L80-L91) - Class
  - `scripts.eslint.field-autofill.append.fix` (L89-L89) - Method
  - `scripts.eslint.field-autofill.fieldAutofill.ESLintUtils.RuleCreator() callback` (L94-L94) - Function
  - `scripts.eslint.field-autofill.fieldAutofill` (L94-L187) - Class
  - `scripts.eslint.field-autofill.fieldAutofill.create` (L122-L186) - Method
  - `scripts.eslint.field-autofill.fieldAutofill.create.checkField` (L126-L183) - Class
  - `scripts.eslint.field-autofill.fieldAutofill.create.checkField.some() callback` (L172-L172) - Function
- `scripts/eslint/img-dimensions.ts`
  - `scripts.eslint.img-dimensions.imgDimensions.ESLintUtils.RuleCreator() callback` (L29-L29) - Function
  - `scripts.eslint.img-dimensions.imgDimensions` (L29-L60) - Class
  - `scripts.eslint.img-dimensions.imgDimensions.create` (L46-L59) - Method
- `scripts/eslint/no-number-input.ts`
  - `scripts.eslint.no-number-input.noNumberInput.ESLintUtils.RuleCreator() callback` (L34-L34) - Function
  - `scripts.eslint.no-number-input.noNumberInput` (L34-L77) - Class
  - `scripts.eslint.no-number-input.noNumberInput.create` (L53-L76) - Method
  - `scripts.eslint.no-number-input.noNumberInput.create.checkElement.suggest.fix` (L66-L70) - Method
- `scripts/eslint/submit-button.ts`
  - `scripts.eslint.submit-button.readsIsValid` (L29-L37) - Class
  - `scripts.eslint.submit-button.readsIsValid.node.some() callback` (L30-L30) - Function
  - `scripts.eslint.submit-button.readsIsValid.some() callback` (L35-L35) - Function
  - `scripts.eslint.submit-button.submitButton.ESLintUtils.RuleCreator() callback` (L40-L40) - Function
  - `scripts.eslint.submit-button.submitButton` (L40-L65) - Class
  - `scripts.eslint.submit-button.submitButton.create` (L55-L64) - Method
- `scripts/eslint/template-elements.ts`
  - `scripts.eslint.template-elements.ExpressionNode` (L12-L16) - Interface
  - `scripts.eslint.template-elements.TemplateAttribute` (L19-L28) - Interface
  - `scripts.eslint.template-elements.TemplateElement` (L31-L36) - Interface
  - `scripts.eslint.template-elements.findAttribute` (L57-L64) - Class
  - `scripts.eslint.template-elements.findAttribute.element.startTag.attributes.find() callback` (L61-L64) - Function
  - `scripts.eslint.template-elements.spreadsAttributes` (L80-L83) - Class
  - `scripts.eslint.template-elements.spreadsAttributes.element.startTag.attributes.some() callback` (L82-L82) - Function
- `scripts/eslint/ui-guidelines-config.ts`
  - `scripts.eslint.ui-guidelines-config.bannedGluedTranslations` (L42-L51) - Class
  - `scripts.eslint.ui-guidelines-config.bannedGluedTranslations.flatMap() callback` (L45-L50) - Function
  - `scripts.eslint.ui-guidelines-config.bannedGluedTranslations.flatMap() callback.map() callback` (L46-L50) - Function
- `scripts/mutation/check-baseline.ts`
  - `scripts.mutation.check-baseline.map() callback` (L88-L88) - Function
  - `scripts.mutation.check-baseline.counts.held.comparisons.filter() callback` (L100-L100) - Function
  - `scripts.mutation.check-baseline.counts.improved.comparisons.filter() callback` (L101-L101) - Function
  - `scripts.mutation.check-baseline.counts.added.comparisons.filter() callback` (L102-L102) - Function
  - `scripts.mutation.check-baseline.counts.removed.comparisons.filter() callback` (L103-L103) - Function
  - `scripts.mutation.check-baseline.comparisons.filter() callback` (L126-L126) - Function

### Design Policy & Theme Token Enforcement
This sub-component is the declarative policy source of truth for the entire design system. design-policy.ts exports themeColorNames — the canonical list of Vuetify theme color tokens that all generated code must reference; any color name outside this list is a lint violation. The theme-token module resolves individual token references in templates and stylesheets against that list. StylesheetClasses provides the CSS-class extraction and matching engine used to detect restricted or ambiguous utility classes. The noHoverOnly rule enforces that interactive elements are not reachable solely via :hover (accessibility), and commentLinks validates that HTML comments in templates follow the project's link-reference convention. Together these form the policy-declaration + theme-compliance tier: they define what is allowed (color names, class patterns, interaction contracts) and validate that generated artifacts conform.

**Related Classes/Methods**:

- `scripts.design-policy.themeColorNames`:37-49
- `scripts.eslint.no-hover-only.noHoverOnly`:94-173
- `scripts.eslint.comment-links.commentLinks`:85-118

**Source Files:**

- `scripts/design-policy.ts`
  - `scripts.design-policy.themeColorNames` (L37-L49) - Class
  - `scripts.design-policy.themeColorNames.map() callback` (L48-L48) - Function
- `scripts/eslint/comment-links.ts`
  - `scripts.eslint.comment-links.commentLinks` (L85-L118) - Class
  - `scripts.eslint.comment-links.commentLinks.create` (L100-L117) - Method
  - `scripts.eslint.comment-links.commentLinks.create.Program` (L102-L115) - Method
- `scripts/eslint/design-config.ts`
  - `scripts.eslint.design-config.designLintConfig.restrictedClasses` (L63-L72) - Class
  - `scripts.eslint.design-config.designLintConfig.restrictedClasses.DESIGN_POLICY.ambiguousUtilities.filter() callback` (L66-L66) - Function
  - `scripts.eslint.design-config.designLintConfig.restrictedClasses.map() callback` (L67-L71) - Function
- `scripts/eslint/no-hover-only.ts`
  - `scripts.eslint.no-hover-only.TemplateAttribute` (L27-L35) - Interface
  - `scripts.eslint.no-hover-only.TemplateElement` (L38-L42) - Interface
  - `scripts.eslint.no-hover-only.listensFor` (L71-L74) - Class
  - `scripts.eslint.no-hover-only.listensFor.element.startTag.attributes.some() callback` (L73-L73) - Function
  - `scripts.eslint.no-hover-only.setsAttribute` (L77-L85) - Class
  - `scripts.eslint.no-hover-only.setsAttribute.element.startTag.attributes.find() callback` (L78-L85) - Function
  - `scripts.eslint.no-hover-only.staticClasses` (L88-L91) - Class
  - `scripts.eslint.no-hover-only.staticClasses.element.startTag.attributes.find() callback` (L90-L90) - Function
  - `scripts.eslint.no-hover-only.noHoverOnly.ESLintUtils.RuleCreator() callback` (L94-L94) - Function
  - `scripts.eslint.no-hover-only.noHoverOnly` (L94-L173) - Class
  - `scripts.eslint.no-hover-only.noHoverOnly.create` (L115-L172) - Method
- `scripts/eslint/stylesheet-classes.ts`
  - `scripts.eslint.stylesheet-classes.StylesheetClasses` (L15-L20) - Interface
  - `scripts.eslint.stylesheet-classes.classesOfCss` (L31-L40) - Class
  - `scripts.eslint.stylesheet-classes.classesOfCss.walkRules() callback` (L34-L38) - Function
- `scripts/eslint/template-directive-description.ts`
  - `scripts.eslint.template-directive-description.TemplateComment` (L27-L30) - Interface
  - `scripts.eslint.template-directive-description.templateDirectiveDescription` (L49-L74) - Class
  - `scripts.eslint.template-directive-description.templateDirectiveDescription.ESLintUtils.RuleCreator() callback` (L50-L50) - Function
  - `scripts.eslint.template-directive-description.templateDirectiveDescription.create` (L63-L73) - Method
- `scripts/eslint/theme-token.ts`
  - `scripts.eslint.theme-token.themeToken.ESLintUtils.RuleCreator() callback` (L74-L74) - Function
  - `scripts.eslint.theme-token.themeToken` (L74-L164) - Class
  - `scripts.eslint.theme-token.themeToken.create` (L93-L163) - Method
- `scripts/eslint/ui-guidelines-config.ts`
  - `scripts.eslint.ui-guidelines-config.bannedLocaleProperties` (L88-L95) - Class
  - `scripts.eslint.ui-guidelines-config.bannedLocaleProperties.LOCALE_FORMATTING.intl.map() callback` (L89-L93) - Function
  - `scripts.eslint.ui-guidelines-config.bannedLocaleProperties.LOCALE_FORMATTING.methods.map() callback` (L94-L94) - Function

### Structural Lint Config & Interaction Rules
This sub-component is the config assembly + structural-rule tier. designLintConfig is the single entry point that wires every rule from the other two sub-components into one ESLint plugin configuration, assigning severity levels and file-glob patterns. Beyond wiring, it owns three structural/interaction rules that operate at a higher level than individual form elements: maxDepthThroughClosures enforces a maximum nesting depth for arrow-function closures in script setup (preventing callback spaghetti), mobileStrategy validates that responsive directives (v-if on breakpoints, v-responsive) follow the project's mobile-first strategy, and navigationIsALink ensures that navigation items render as semantic <a> elements rather than clickable <div>s. The ignorePatterns export from stylesheet-classes provides the exclusion list that the config layer uses to skip generated or vendor files. Architecturally this is the orchestration + code-structure tier — it decides where rules apply and enforces how code is structured.

**Related Classes/Methods**:

- `scripts.eslint.design-config.designLintConfig`:53-121
- `scripts.eslint.max-depth-through-closures.maxDepthThroughClosures`:127-160
- `scripts.eslint.mobile-strategy.mobileStrategy`:61-112
- `scripts.eslint.navigation-is-a-link.navigationIsALink`:119-195
- `scripts.eslint.stylesheet-classes.ignorePatterns`:103-104

**Source Files:**

- `scripts/eslint/design-config.ts`
  - `scripts.eslint.design-config.designLintConfig` (L53-L121) - Class
  - `scripts.eslint.design-config.designLintConfig.map() callback` (L111-L119) - Function
- `scripts/eslint/max-depth-through-closures.ts`
  - `scripts.eslint.max-depth-through-closures.RuleOptions` (L20-L23) - Interface
  - `scripts.eslint.max-depth-through-closures.maxDepthThroughClosures` (L127-L160) - Class
  - `scripts.eslint.max-depth-through-closures.maxDepthThroughClosures.create` (L145-L159) - Method
  - `scripts.eslint.max-depth-through-closures.maxDepthThroughClosures.create.map() callback` (L158-L158) - Function
- `scripts/eslint/mobile-strategy.ts`
  - `scripts.eslint.mobile-strategy.TemplateAttribute` (L27-L34) - Interface
  - `scripts.eslint.mobile-strategy.TemplateElement` (L37-L41) - Interface
  - `scripts.eslint.mobile-strategy.hasAttribute` (L44-L49) - Class
  - `scripts.eslint.mobile-strategy.hasAttribute.element.startTag.attributes.some() callback` (L45-L49) - Function
  - `scripts.eslint.mobile-strategy.directiveNamed` (L52-L58) - Class
  - `scripts.eslint.mobile-strategy.directiveNamed.element.startTag.attributes.find() callback` (L54-L57) - Function
  - `scripts.eslint.mobile-strategy.mobileStrategy` (L61-L112) - Class
  - `scripts.eslint.mobile-strategy.mobileStrategy.ESLintUtils.RuleCreator() callback` (L62-L62) - Function
  - `scripts.eslint.mobile-strategy.mobileStrategy.create` (L79-L111) - Method
- `scripts/eslint/navigation-is-a-link.ts`
  - `scripts.eslint.navigation-is-a-link.Navigation` (L32-L37) - Interface
  - `scripts.eslint.navigation-is-a-link.navigationIsALink` (L119-L195) - Class
  - `scripts.eslint.navigation-is-a-link.navigationIsALink.ESLintUtils.RuleCreator() callback` (L120-L120) - Function
  - `scripts.eslint.navigation-is-a-link.navigationIsALink.create` (L137-L194) - Method
  - `scripts.eslint.navigation-is-a-link.navigationIsALink.create.checkElement.suggest.fix` (L183-L187) - Method
- `scripts/eslint/stylesheet-classes.ts`
  - `scripts.eslint.stylesheet-classes.ignorePatterns` (L103-L104) - Class
  - `scripts.eslint.stylesheet-classes.ignorePatterns.map() callback` (L104-L104) - Function
- `scripts/eslint/template-elements.ts`
  - `scripts.eslint.template-elements.findListener` (L67-L73) - Class
  - `scripts.eslint.template-elements.findListener.element.startTag.attributes.find() callback` (L72-L72) - Function
- `scripts/eslint/theme-token.ts`
  - `scripts.eslint.theme-token.themeToken.create.scriptVisitor` (L112-L121) - Class
  - `scripts.eslint.theme-token.themeToken.create.scriptVisitor.Literal` (L113-L115) - Method
  - `scripts.eslint.theme-token.themeToken.create.scriptVisitor.TemplateElement` (L116-L120) - Method
  - `scripts.eslint.theme-token.themeToken.create.templateVisitor` (L143-L150) - Class
  - `scripts.eslint.theme-token.themeToken.create.templateVisitor.VAttribute` (L145-L149) - Method
- `scripts/eslint/ui-guidelines-config.ts`
  - `scripts.eslint.ui-guidelines-config.bannedLocaleSyntax` (L98-L110) - Class
  - `scripts.eslint.ui-guidelines-config.bannedLocaleSyntax.LOCALE_FORMATTING.intl.map() callback` (L99-L102) - Function
  - `scripts.eslint.ui-guidelines-config.bannedLocaleSyntax.LOCALE_FORMATTING.methods.flatMap() callback` (L103-L109) - Function
