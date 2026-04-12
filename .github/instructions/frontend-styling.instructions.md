---
applyTo: "front-end/**/*.{sass,scss,css,html}"
---

# Frontend Styling & Template Best Practices (Angular 19+)

## Styling — SASS (Indented Syntax)

This project uses **SASS indented syntax** (`.sass` files, not `.scss`).

### Global Styles & Variables

- Define colour palette, typography, and spacing variables in `src/styles.sass`:
  ```sass
  $primary: #28E7D7
  $secondary: #00057A
  $white: #FFFFFF
  $accent: #137AA0
  ```
- Import global variables in component styles:
  ```sass
  @import "src/styles"
  ```
- Never hardcode colours or magic numbers — always use variables.

### Component Styles

- Use **component-scoped styles** (Angular's `ViewEncapsulation`) — each component has its own `.sass` file.
- Keep selectors flat and simple — avoid deep nesting (≤ 3 levels):
  ```sass
  // ✅ Flat
  .match-box
    padding: 8px
    &__title
      font-weight: bold

  // ❌ Over-nested
  .phase
    .matches
      .match-box
        .title
          font-weight: bold
  ```
- Use **BEM naming** (Block__Element--Modifier) for class names when component styles grow complex:
  ```sass
  .tournament-card
    &__header
      font-size: 1.2rem
    &__body
      padding: 16px
    &--active
      border-color: $primary
  ```

### Layout

- Prefer **CSS Grid** or **Flexbox** for layout — avoid `float` and absolute positioning for layout purposes.
- Use consistent spacing units — define a spacing scale in variables:
  ```sass
  $spacing-xs: 4px
  $spacing-sm: 8px
  $spacing-md: 16px
  $spacing-lg: 24px
  $spacing-xl: 32px
  ```
- Use `rem` or `em` for font sizes and spacing — avoid `px` for typography.
- Design mobile-first with `min-width` media queries.

### Angular Material

- When using Material components, customise via the theming API — do not override Material CSS classes with `!important`.
- Wrap Material components in project-specific components if custom behaviour is needed.

### General Rules

- No `!important` — fix specificity issues properly.
- Remove unused styles — dead CSS increases bundle size.
- Use shorthand properties where appropriate: `margin`, `padding`, `border`, `font`.
- Prefer CSS custom properties (`--var-name`) for values that change dynamically (e.g., themes).

---

## Angular Templates (HTML) — Modern Control Flow

### Native Control Flow (Required)

- Use `@if`, `@for`, `@switch` — **not** `*ngIf`, `*ngFor`, `*ngSwitch`:
  ```html
  @if (user.hasValue()) {
    <h2>{{ user.value().name }}</h2>
  } @else if (user.isLoading()) {
    <p>Loading...</p>
  } @else {
    <p>Could not load user</p>
  }
  ```

- `@for` requires a `track` expression — always use the item's unique identifier:
  ```html
  @for (match of phase().matches; track match.id) {
    <app-match-box [game]="match" />
  } @empty {
    <p>No matches in this phase.</p>
  }
  ```

- Use `@switch` for multi-branch conditional rendering:
  ```html
  @switch (phase().status) {
    @case ('ACTIVE') { <span class="badge active">Active</span> }
    @case ('COMPLETED') { <span class="badge done">Done</span> }
    @default { <span class="badge">Unknown</span> }
  }
  ```

### Deferrable Views

- Use `@defer` to lazy-load heavy sections and improve initial load:
  ```html
  @defer (on viewport) {
    <app-tournament-bracket [data]="bracketData()" />
  } @placeholder {
    <p>Scroll down to see the bracket</p>
  } @loading (minimum 300ms) {
    <p>Loading bracket...</p>
  }
  ```

### Template Structure

- Keep templates **concise** — if a template exceeds ~50 lines, extract sections into child components.
- Use `<ng-container>` when you need a structural wrapper without adding DOM elements.

### Data Binding

- Read signals directly in templates — no pipe needed:
  ```html
  <!-- ✅ Signal — just call the function -->
  <h2>{{ tournamentCount() }}</h2>

  <!-- ✅ Signal input -->
  <span>{{ game().playerOne }}</span>
  ```
- Do **NOT** use `ngClass` — use `class` bindings:
  ```html
  <!-- ✅ -->
  <div [class.active]="isActive()" [class.complete]="match().complete">

  <!-- ❌ -->
  <div [ngClass]="{'active': isActive(), 'complete': match().complete}">
  ```
- Do **NOT** use `ngStyle` — use `style` bindings:
  ```html
  <!-- ✅ -->
  <div [style.width.%]="progress()">

  <!-- ❌ -->
  <div [ngStyle]="{'width.%': progress()}">
  ```
- Avoid function calls in template expressions — use `computed()` signals or pipes instead:
  ```html
  <!-- ❌ Called on every change detection cycle -->
  <span>{{ getFormattedDate(match.date) }}</span>

  <!-- ✅ Use a pipe or computed signal -->
  <span>{{ match.date | date:'short' }}</span>
  <span>{{ formattedDate() }}</span>
  ```

### Self-Closing Tags

- Use self-closing tags for components without content:
  ```html
  <!-- ✅ -->
  <app-match-box [game]="match" />

  <!-- ❌ Unnecessary closing tag -->
  <app-match-box [game]="match"></app-match-box>
  ```

### Images

- Use `NgOptimizedImage` for all static images:
  ```html
  <img ngSrc="/assets/logo.png" width="200" height="100" priority />
  ```

### Accessibility

- Always include `alt` attributes on `<img>` elements.
- Use semantic HTML elements (`<header>`, `<nav>`, `<main>`, `<section>`, `<article>`, `<footer>`).
- Add `aria-label` to interactive elements that lack visible text.
- Ensure form inputs have associated `<label>` elements.
- Maintain adequate colour contrast ratios (WCAG AA: 4.5:1 for normal text).
- Support keyboard navigation — all interactive elements must be reachable via Tab.
