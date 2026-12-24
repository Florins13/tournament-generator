---
applyTo: "front-end/**/*.css"
---

# Frontend Styling Best Practices (CSS Modules)

## Approach

- **Plain CSS** only — no Sass, Tailwind or CSS-in-JS libraries.
- Global styles live in `src/index.css`: theme custom properties (`:root`), reset, scrollbar, utility classes.
- Component styles live in a **CSS Module** next to the component: `MatchBox/MatchBox.module.css`, imported as `import styles from './MatchBox.module.css'` and used as `className={styles.box}`.
- CSS Modules scope class names per file (the equivalent of Angular `ViewEncapsulation`), so short class names are fine.

## Theme & Variables

- Use the custom properties from `:root` — never hardcode colours:
  ```css
  .title {
    color: var(--green);
    text-shadow: var(--glow-green);
    border: 1px solid var(--border);
  }
  ```
- Derive translucent colours with relative colour syntax instead of new hex values:
  ```css
  background: rgb(from var(--cyan) r g b / 0.06);
  ```
- Add new theme values to `:root` in `index.css` rather than defining them per component.

## Class Names

- Use **camelCase** class names so they read naturally in TSX (`styles.matchesGrid`, not `styles['matches-grid']`).
- Combine classes with a template string or array join; no extra library:
  ```tsx
  <div className={`${styles.box} ${match.complete ? styles.complete : ''}`} />
  ```
- Prefer state classes (`.complete`, `.active`) or attributes (`[aria-expanded='true']`, `:disabled`) over inline `style`.

## Nesting & Selectors

- Native CSS nesting is allowed; keep it shallow (≤ 2 levels), mostly for `&:hover`, `&:focus`, `&::placeholder`:
  ```css
  .input {
    border-bottom: 1px solid var(--border);

    &:focus {
      border-bottom-color: var(--cyan);
    }
  }
  ```
- Do not style by element type inside modules (`div span {}`); give the element a class.
- For `NavLink` active styles, use its `className={({ isActive }) => ...}` callback with a module class, not `:global(.active)`.
- Use `:global(...)` only when styling markup you don't control; global utility classes (e.g. `blink`) come from `index.css`.

## Layout

- Use **Flexbox** or **Grid**; avoid floats and absolute positioning for layout.
- Design mobile-first with `min-width` media queries.

## General Rules

- No `!important` — fix specificity instead.
- Remove unused classes (an unused class in a module is dead code).
- Keep native form controls themed: `color-scheme: dark` is set globally, and Chrome autofill is handled in `index.css`.

## Accessibility

- Maintain WCAG AA contrast (4.5:1 for normal text); `--dim` is for decorative/secondary text only.
- Never remove focus indicators without providing a visible replacement (`:focus-visible`).
- Hide decorative glyphs from screen readers with `aria-hidden="true"` in TSX rather than CSS `content`.
