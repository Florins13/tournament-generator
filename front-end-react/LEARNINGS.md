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
