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
