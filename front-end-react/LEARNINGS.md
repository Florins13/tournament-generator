# Angular → React: What I Learned

A running log written while migrating this app from Angular 21 to React 19.
Each step adds a comparison table plus a few takeaway sentences.

---

## Step 0–1: Tooling and project scaffold

### Angular → React mapping

| Angular                                          | React + Vite+                                                             |
| ------------------------------------------------ | ------------------------------------------------------------------------- |
| `ng new` / Angular CLI (`ng`)                    | `npm create vite-plus` → `vp` CLI                                         |
| `ng serve`                                       | `vp dev`                                                                  |
| `ng build`                                       | `vp build` (Rolldown bundler)                                             |
| `ng test` (Karma / Vitest via builder)           | `vp test` (Vitest built in)                                               |
| `ng lint` (angular-eslint, needs setup)          | `vp lint` (Oxlint, Rust-based, built in)                                  |
| Prettier (separate install)                      | `vp fmt` (Oxfmt, Prettier-compatible, built in)                           |
| `angular.json` (builders, budgets, assets)       | `vite.config.ts`: one file for dev server, build, lint, fmt and test      |
| `src/assets/` declared in `angular.json`         | `public/`: copied as is, served from `/`                                  |
| `<app-root></app-root>` in `index.html`          | `<div id="root"></div>` + `<script type="module" src="/src/main.tsx">`    |
| `bootstrapApplication(AppComponent, appConfig)`  | `createRoot(el).render(<App />)`                                          |
| `appConfig.providers` (router, http, …)          | Nothing global. You wrap `<App />` in whatever you need (router, context) |
| `@Component({ selector, templateUrl, … }) class` | A plain function that returns JSX: `function App() { return <h1/>; }`     |
| `.ts` + `.html` + `.sass` per component          | One `.tsx` file (markup lives in JS) + optional `.module.css`             |
| Dev mode checks (`ng serve`)                     | `<StrictMode>`: double-invokes renders and effects in dev to surface bugs |
| `"jsx"`: N/A                                     | `tsconfig`: `"jsx": "react-jsx"` (TS compiles JSX to `jsx()` calls)       |

### What I learned

- **React is a library, Angular is a framework.** Angular ships the router, HTTP, forms, DI
  and testing in one box. React only renders UI. Routing, fetching and forms are either plain
  web APIs (`fetch`, `<form>`) or libraries you pick yourself.
- **Vite+ is the "Angular CLI" of the Vite world.** One `vite-plus` dev dependency gives
  dev server, bundler, test runner, linter and formatter, all configured in `vite.config.ts`.
  Angular already uses Vite/esbuild internally, but hides it behind `angular.json` builders.
- **There is no `index.html` magic tag.** Angular finds `<app-root>` by selector. React grabs a
  DOM node with `document.getElementById('root')` and renders into it. Vite uses `index.html` as the
  real entry point and follows the `<script type="module">` from there.
- **Components are just functions.** No decorator, no metadata, no `imports: []` array. If you
  want another component, you `import` it like any JS module and use it as `<Header />`.
- **`<StrictMode>` runs things twice in development** on purpose, to catch impure renders and
  missing effect cleanups. It's the closest thing to Angular's dev-mode
  `ExpressionChangedAfterItHasBeenChecked` checks.
- Type-checking: `vp check` runs format + lint + **type-aware** lint with type errors in one pass
  (`typeAware`/`typeCheck` in `vite.config.ts`). `npm run build` also runs `tsc -b`.

---

## Step 2: Models, environment config, global theme

### Angular → React mapping

| Angular                                                       | React + Vite                                                            |
| ------------------------------------------------------------- | ----------------------------------------------------------------------- |
| `models/*.ts` interfaces                                      | Same files, unchanged. Plain TypeScript is framework-agnostic           |
| `import { X } from './x'` for a type                          | `import type { X } from './x'` (required by `verbatimModuleSyntax`)     |
| `environment.ts` / `environment.prod.ts` + `fileReplacements` | `.env` / `.env.production` + `import.meta.env.VITE_*`                   |
| `environment.production`                                      | `import.meta.env.PROD` (built in), also `DEV` and `MODE`                |
| Typed by the `environment` object literal                     | Typed by augmenting `ImportMetaEnv` in `src/env.d.ts`                   |
| `styles.sass` registered in `angular.json` → `styles`         | `import './index.css'` in `main.tsx`. Global CSS is a JS import         |
| Sass `$green` variables (compile-time)                        | CSS custom properties `var(--green)` (runtime, inspectable in DevTools) |
| Sass `rgba($green, 0.4)`                                      | CSS relative color: `rgb(from var(--green) r g b / 0.4)`                |
| Sass mixin `+glow($green)`                                    | A custom property holding the value: `text-shadow: var(--glow-green)`   |
| Sass nesting `&:hover`                                        | Native CSS nesting `&:hover { … }`, with no preprocessor                |
| `@use "styles" as *` in every component                       | Not needed. Custom properties cascade to every component automatically  |

### What I learned

- **Environment variables are build-time string replacements.** Vite reads `.env` (always),
  then `.env.[mode]` (e.g. `.env.production` for `vp build`), and replaces
  `import.meta.env.VITE_API_URL` with the literal string in the bundle. Only `VITE_`-prefixed
  variables reach the browser, so a secret without the prefix can't leak by accident.
  `.env.local` / `*.local` are git-ignored for personal overrides.
- I kept a tiny `config/environment.ts` wrapper so the rest of the code reads
  `environment.apiUrl` exactly like in Angular.
- **TypeScript is stricter in the Vite template:** `verbatimModuleSyntax` forces `import type`
  for type-only imports, so the bundler can drop them without analysis. `erasableSyntaxOnly`
  forbids TS features that emit runtime code (`enum`, `namespace`, constructor parameter
  properties). This matters later for `LegumesType` (enum → `as const` object).
- **Modern CSS removed the need for Sass here.** Custom properties, native nesting, and relative
  color syntax cover variables, nesting and `rgba($var, α)`. Mixins with parameters are the only
  thing without a 1:1 replacement, so I store the computed value in a custom property instead.
- Angular's `@use "styles" as *` in each component actually **re-emitted the global rules into
  every component's CSS**. With CSS variables, the global stylesheet is loaded once and every
  component just reads `var(--…)`.

---

## Step 3: First components (Header, Nav, Home layout)

### Angular → React mapping

| Angular                                                  | React                                                                              |
| -------------------------------------------------------- | ---------------------------------------------------------------------------------- |
| `@Component({ selector: 'app-header', … }) class Header` | `export function Header() { return <header>…</header>; }`                          |
| `<app-header></app-header>` (selector)                   | `<Header />` (the imported function name)                                          |
| `imports: [HeaderComponent, NavComponent]`               | Normal ES `import { Header } from '…'`. If it's in scope, you can use it           |
| `templateUrl: './x.html'`                                | JSX returned from the function, in the same file                                   |
| `class="…"`                                              | `className="…"` (JSX props are DOM properties, and `class` is a JS keyword)        |
| `{{ value }}`                                            | `{value}`: any JS expression                                                       |
| `@for (l of links; track l.to) { … }`                    | `{links.map((l) => <a key={l.to}>…</a>)}`                                          |
| `track` expression                                       | `key` prop: must be unique among siblings                                          |
| `styleUrl` + emulated encapsulation (`_ngcontent-xyz`)   | `X.module.css` → `import styles from './X.module.css'` → `className={styles.logo}` |
| `:host { … }`                                            | No host element. Style the root element of your JSX                                |
| `<ng-content />` (content projection)                    | The `children` prop: `function Layout({ children }) { … {children} … }`            |
| Component wrapper tag in the DOM (`<app-nav>`)           | No wrapper. Only the JSX you return ends up in the DOM                             |
| Global class (`.blink` in `styles.sass`)                 | Global class in `index.css`, used as a plain string: `className="blink"`           |
| `ChangeDetectionStrategy.OnPush`                         | Not a concept. React re-renders a component when its state or props change         |

### What I learned

- **A React component is a function that returns JSX.** JSX is syntax sugar that the compiler turns
  into `jsx('header', { className: …, children: … })` calls. That's why you write `className`
  and why any JS expression works inside `{}`. There's no separate template language
  (`@if`, `@for`, pipes). It's all JavaScript.
- **CSS Modules = Angular's emulated encapsulation, done at build time.** `.logo` in
  `Header.module.css` becomes something like `_logo_1x3f9`, and `styles.logo` holds that generated
  name. Because classes are already scoped, **BEM (`term-header__logo`) isn't needed**. Short
  names like `.logo` can't clash. Keyframes get scoped too.
- Accessing classes as `styles.statusDot` works best with camelCase class names
  (`styles['status-dot']` also works but is clumsier).
- **No host element.** Angular renders `<app-nav>` as a real DOM element (styled via `:host`).
  React components leave no trace in the DOM, so the layout grid applies directly to `<nav>`.
  That's why the `layout-nav` / `layout-header` wrapper classes went away.
- **`children` is how you do content projection.** Whatever you nest inside `<HomeLayout>…</HomeLayout>`
  arrives as `props.children`. Unlike `<ng-content>` it's a normal value: you can pass it around,
  wrap it, or render it conditionally. Multi-slot projection (`<ng-content select="…">`) is
  just multiple props, e.g. `<Card header={<h2/>} footer={<Btn/>} />`.
- Combining classes is string concatenation: ``className={`${styles.footerCursor} blink`}``.
  This is the equivalent of `[class.active]="…"` / `[ngClass]`, written in plain JS.

---

## Step 4: Testing with Vitest Browser Mode

### Angular → React mapping

| Angular                                            | React + Vitest Browser Mode                                                      |
| -------------------------------------------------- | -------------------------------------------------------------------------------- |
| `ng test` (Karma in a browser, or Vitest + jsdom)  | `vp test` → Vitest running tests inside **real Chromium** via Playwright         |
| `karma.conf.js` / `angular.json` test target       | `test: { browser: { … } }` block in `vite.config.ts`                             |
| `TestBed.configureTestingModule({ imports: [X] })` | Nothing. A component is a function, so just render it                            |
| `fixture = TestBed.createComponent(X)`             | `const screen = await render(<X />)` (`vitest-browser-react`)                    |
| `fixture.detectChanges()`                          | Not needed. React renders synchronously inside `render`/events                   |
| `fixture.nativeElement.querySelector('.logo')`     | `screen.getByText(…)`, `getByRole('link', { name })`: user-facing locators       |
| `expect(el.textContent).toContain(…)`              | `await expect.element(locator).toBeVisible()`: **retries** until true or timeout |
| `fakeAsync` / `tick` / `whenStable`                | Mostly unnecessary: `expect.element` polls the real DOM                          |
| `import { … } from 'vitest'`                       | `import { … } from 'vite-plus/test'` (enforced by the `vite-plus` lint rule)     |
| `@Input` set via `fixture.componentRef.setInput()` | Pass props directly: `render(<HomeLayout><p>x</p></HomeLayout>)`                 |

### What I learned

- **Browser Mode runs tests in a real browser engine** (not jsdom's DOM simulation). CSS,
  layout, focus, `visible`, and accessibility roles behave exactly like in production. It's
  fast too: 3 tests in ~0.5 s after the first run.
- Packages: `vite-plus` bundles Vitest and the browser runtime. Browser Mode adds a
  direct `vitest` (pinned to the version Vite+ bundles, so there's one copy),
  `@vitest/browser-playwright` + `playwright` (the provider that drives Chromium), and
  `vitest-browser-react` (the `render()` helper). Chromium is a one-time download:
  `npx playwright install chromium`.
- **Query like a user, not like the DOM.** `getByRole('link', { name: 'VIEW_ALL' })` finds
  elements the way assistive technology sees them. My first Nav test **failed** because the
  link's accessible name was `▶ NEW_TOURNAMENT`. The decorative arrow was being read out.
  Adding `aria-hidden="true"` to the icon fixed both the test and the real accessibility bug.
  Vitest 5 locators match the **full** name exactly by default.
- **`expect.element()` is async and auto-retrying.** That's why tests are `async` and every
  assertion is `await`ed. This replaces Angular's `fixture.detectChanges()` + `whenStable()` dance.
- **No TestBed, no module setup.** Angular tests must recreate the DI/module context
  (`providers`, `imports`). React components only depend on their props (and later, context
  providers you wrap them in), so a test is just "render with props → assert on screen".
- Failure screenshots land in `.vitest/` (git-ignored). Open them to see exactly what the browser
  rendered when a test failed.
- `vp test` runs once. `vp test watch` re-runs affected tests on save.
