# Angular → React: What I Learned

A running log written while migrating this app from Angular 21 to React 19.
Each step adds a comparison table plus a few takeaway sentences.

- **Short on time?** Jump to [The big picture](#the-big-picture): one master table and the
  mental-model differences that matter most.
- **Visual map of the app:** [`COMPONENT-TREE.md`](./COMPONENT-TREE.md) shows the component tree,
  who owns which state, and the SAVE sequence.
- **Step 11 (Legumes: signals ↔ hooks deep dive)** lives on the `legumes-practice` branch only.
  It covers `computed` → derived values / `useMemo`, `effect` → `useEffect`, `linkedSignal` →
  "adjust state during render", and `httpResource` → a custom `useResource()` hook.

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
  properties). An `enum` becomes an `as const` object + union type (see Step 6).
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

### Q&A: "Are we doing E2E tests with Playwright?"

No. These are **component unit tests**. Playwright has two separate parts:

| Package                     | What it is                                     | Used here? |
| --------------------------- | ---------------------------------------------- | ---------- |
| `playwright` (library)      | Launches and drives a browser (Chromium, etc.) | ✅ Yes     |
| `@playwright/test` (runner) | Full E2E test runner: real app + real backend  | ❌ No      |

Vitest only borrows the **library** to open a headless Chromium, then renders **one component
in isolation** in it. There's no running app, no backend, and no navigation between real pages.

| Kind of test              | Angular world                   | React world                                                |
| ------------------------- | ------------------------------- | ---------------------------------------------------------- |
| Pure logic (no DOM)       | Jest/Vitest                     | Vitest in Node (`*.test.ts`, the `unit` project)           |
| Component, simulated DOM  | Jest + jsdom + TestBed          | Vitest + jsdom + React Testing Library (classic)           |
| Component, real browser   | Karma (old) / Vitest browser    | **Vitest Browser Mode** (`*.test.tsx`, what we use)        |
| E2E (whole app + backend) | Protractor (old) / Cypress / PW | Playwright Test / Cypress (same tools, framework-agnostic) |

So yes: React has unit tests just like Angular with Jest. The "classic" React combo is Jest or
Vitest + jsdom + `@testing-library/react`. Browser Mode is the modern successor: same idea,
same locator style, but a real DOM instead of a simulated one.

---

## Step 5: Routing with React Router

### Angular → React mapping

| Angular                                                      | React Router (v8)                                                         |
| ------------------------------------------------------------ | ------------------------------------------------------------------------- |
| `export const routes: Routes = [...]`                        | `createRoutes(): RouteObject[]` (plain objects, almost identical shape)   |
| `provideRouter(routes)` in `bootstrapApplication`            | `createBrowserRouter(routes)` + `<RouterProvider router={router} />`      |
| `loadComponent: () => import('./x').then(m => m.X)`          | `lazy: { Component: () => import('./x').then(m => m.X) }`                 |
| `<router-outlet />`                                          | `<Outlet />`                                                              |
| `routerLink="view"` + `routerLinkActive="active"`            | `<NavLink to="view" className={({ isActive }) => …}>`                     |
| `ActivatedRoute.snapshot.paramMap.get('id')`                 | `const { id } = useParams()`                                              |
| `canActivate: [authGuard]` (`CanActivateFn` returns UrlTree) | `middleware: [authMiddleware]` that does `throw redirect('/login')`       |
| `{ path: '**', redirectTo: 'login' }`                        | `{ path: '*', loader: () => redirect('/login') }`                         |
| `Router.navigate([...])`                                     | `useNavigate()` (comes in Step 7)                                         |
| `RouterTestingHarness` / `provideRouter` in TestBed          | `createRoutesStub` (component tests), `createMemoryRouter` (route config) |

### What I learned

- **React has no built-in router.** Angular ships `@angular/router`. React is only a UI library,
  so routing is a library choice. React Router is the de-facto standard, and v8 merged
  `react-router-dom` into `react-router` (DOM-only bits are imported from `react-router/dom`).
- **The config looks almost the same as Angular's** `Routes[]`: `path`, `children`, lazy
  components, redirects. The difference is that pages are referenced as components
  (`Component`) instead of `component:` classes.
- **Guard → middleware.** A middleware is a plain function that runs before the route's
  loaders. Throwing `redirect('/login')` cancels the navigation, the same way a guard returning a
  `UrlTree` does. It also protects every child route, like `canActivate` on a parent.
- **The token logic moved out of the guard** into `auth/token.ts`. It's pure functions
  (`getToken`, `isTokenValid(token, nowMs)`), so it's tested in plain Node (the `unit` Vitest
  project) without a browser. Passing `nowMs` in makes time-based logic testable.
- **Two Vitest projects** in `vite.config.ts`: `unit` (`*.test.ts`, Node, fast) and `browser`
  (`*.test.tsx`, Chromium). The file extension decides where a test runs.
- **Gotcha I hit:** React Router **mutates route objects** when a lazy property loads
  (`route.lazy.Component = undefined`). With a shared `const routes`, the first test's router
  "used up" the lazy functions and every later test got a 404. The fix was a
  `createRoutes()` factory, so each router gets fresh objects. Angular's router never mutates
  your config, so this was surprising.
- **`HydrateFallback`.** On the first page load, the lazy chunk isn't there yet, so React Router
  needs something to show. A pathless root route (no `path`, just `children`) is a
  neat way to set shared settings like `HydrateFallback: Loading` for the whole app.
- **Code splitting comes for free.** `vp build` emits one small JS chunk per lazy page
  (`LoginPage-*.js`, `ViewPage-*.js`, …), exactly like Angular's lazy chunks.
- **Two ways to test routing:** `createRoutesStub` renders a component with a fake router
  (unit test for `Nav`, `HomeLayout`). `createMemoryRouter(createRoutes())` runs the **real**
  route config with in-memory history (guard redirect, params, catch-all).
- An alternative guard style is a `<RequireAuth>` wrapper component that renders
  `<Navigate to="/login" />`. That works, but it runs _after_ rendering starts. Middleware runs
  _before_ anything loads, which is closer to Angular's `canActivate`.

---

## Step 6: HTTP layer (no HttpClient, no DI)

### Angular → React mapping

| Angular                                                     | React (plain TypeScript)                                              |
| ----------------------------------------------------------- | --------------------------------------------------------------------- |
| `HttpClient` (`provideHttpClient()`)                        | Browser `fetch`, wrapped once in `api/http.ts` → `apiFetch<T>()`      |
| `HttpInterceptorFn` (`withInterceptors([authInterceptor])`) | Inside `apiFetch`: reads the token and adds `Authorization: Bearer …` |
| `http.get<T>(url)`                                          | `apiFetch<T>(path)`                                                   |
| `http.post<T>(url, body, { headers })`                      | `apiFetch<T>(path, { method: 'POST', body, headers })`                |
| `HttpErrorResponse` on 4xx/5xx                              | `ApiError` (`status`, `body`), which we throw ourselves               |
| `Observable<T>` (cold, lazy, needs `subscribe()`)           | `Promise<T>` (runs immediately, `await` it)                           |
| `subscription.unsubscribe()` / `takeUntilDestroyed()`       | `AbortController` + `signal` passed to `fetch`                        |
| `@Injectable({ providedIn: 'root' }) class XService`        | A module exporting functions: `api/auth.ts`, `api/tournaments.ts`, …  |
| `private http = inject(HttpClient)`                         | `import { apiFetch } from './http'`                                   |
| `HttpTestingController` / `provideHttpClientTesting()`      | `vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response(…))`    |
| `enum GameType { … }`                                       | `const GameType = { … } as const` + `type GameType = …` (see below)   |

### What I learned

- **React has no HTTP client.** You use the platform's `fetch`. Raw `fetch` has two
  differences from HttpClient that matter: it **does not reject on 404/500** (only on network
  failure) and it doesn't do JSON for you. A ~50-line wrapper fixes both, and it's also the
  natural place for interceptor logic.
- **No DI container.** An ES module is already a singleton: it's evaluated once, and every
  `import` gets the same instance. So `providedIn: 'root'` services become plain modules of
  functions. For things that should be **scoped** or swappable (like the tournaments store), React
  uses **Context** (Step 10), which is the closest thing to a component-level `providers: []`.
- **Promises vs Observables.** An HTTP call emits one value, so a Promise fits perfectly.
  No `subscribe`, no forgetting to unsubscribe. The catch: a Promise starts _immediately_,
  while an Observable waits until subscribed. Cancellation is explicit with `AbortController`.
  That matters in React to ignore responses for a component that's gone (Step 9–10).
- **Interceptors become function composition.** Instead of a chain registered at bootstrap,
  every request goes through `apiFetch`, which adds the base URL, headers and token. In my
  wrapper an explicit `Authorization` header (Basic auth on login) wins over the stored token.
- **`erasableSyntaxOnly`** (in the Vite+ tsconfig) forbids TypeScript features that emit
  JavaScript: `enum`, `namespace`, and constructor **parameter properties**
  (`constructor(readonly status: number)`). That's why `ApiError` declares its fields explicitly
  and the enum became an `as const` object + union type. The upside is that the code stays
  "TypeScript = JavaScript + types", which Node and browsers can run with types stripped.
- **Testing without TestBed.** Services are just functions, so tests call them directly and
  replace `fetch` with `vi.spyOn`. Responses are real `Response` objects (`Response.json(…)`).
  Node has no `localStorage`, so `vi.stubGlobal` provides a fake. `vi.unstubAllGlobals()`
  and `vi.restoreAllMocks()` clean up afterwards.
- **Small cleanup while porting:** the "update tournament" POST, which was inlined in a
  component, now lives in `api/tournaments.ts` next to the other tournament calls.

---

## Step 7: Forms (Login and Register)

React has **no forms module**. There are two idiomatic ways, and I used one per page to compare them.

### Angular → React mapping

| Angular (Reactive Forms)                                | React                                                                                |
| ------------------------------------------------------- | ------------------------------------------------------------------------------------ |
| `fb.group({ username: ['', Validators.required] })`     | Login: nothing (uncontrolled inputs). Register: `useState<RegisterValues>({...})`    |
| `formControlName="username"`                            | Login: `name="username"`. Register: `value` + `onChange` (a "controlled input")      |
| `(ngSubmit)="onSubmit()"`                               | Login: `<form action={formAction}>`. Register: `onSubmit` + `event.preventDefault()` |
| `this.loginForm.value`                                  | Login: `formData.get('username')`. Register: the `values` state                      |
| `Validators.required/email`                             | Plain `if` checks, returning error strings                                           |
| Cross-field `ValidatorFn` (`confirmedValidator`)        | Just another line in `validateRegister()` (it already sees all values)               |
| `control.touched` / `markAllAsTouched()`                | A `touched` state object set in `onBlur` / on submit (by hand)                       |
| `@if (control.touched && control.errors?.['required'])` | `{error && <div role="alert">{error}</div>}`                                         |
| Loading flag + `finalize()`                             | `isPending` from `useActionState` / `useTransition`                                  |
| `router.navigate(['/home/view'])` (`inject(Router)`)    | `const navigate = useNavigate(); navigate('/home/view')`                             |
| `routerLink="/register"`                                | `<Link to="/register">`                                                              |
| Repeated label/input/error markup in the template       | A `TextField` component (props + `{...rest}` forwarded to `<input>`)                 |
| `@use "app/app.component"` to share styles              | Both pages import the same `AuthForm.module.css`                                     |

### What I learned

- **Controlled vs uncontrolled inputs.** _Controlled_ (Register): React state holds the value
  and every keystroke calls `setValues`. That's most like a `FormGroup`: you always know the
  current value, so live validation is easy. _Uncontrolled_ (Login): the DOM keeps the value, and
  React only reads it on submit through `FormData`. Less code, fewer re-renders.
- **React 19 Actions** (`useActionState`). You pass a function to `<form action>`, and React calls
  it with the `FormData` and gives you `[state, formAction, isPending]`. The action's return
  value becomes the next state (errors, etc.). It's like a small reducer for one submit, with a
  built-in loading flag. `useFormStatus()` can read the same pending state from a nested child
  (e.g. a reusable submit button).
- **Gotcha:** after an action finishes, React **resets the uncontrolled form**. To keep the
  username after a failed login, the action returns it and the input uses
  `defaultValue={state.username}`.
- **Validation is just a function.** `validateRegister(values)` returns `{ field: 'MESSAGE' }`.
  It's **derived on every render** (like a `computed`), never stored in state, so it can't go
  stale. Being framework-free, it's unit-tested in Node. Angular's `confirmedValidator` needed
  `setErrors` on another control; here it's one `if`.
- **`touched` is your job.** Angular tracks pristine/dirty/touched for you. In React I keep a
  `touched` object, set it in `onBlur`, and set all fields on submit (`markAllAsTouched`).
- **Immutable updates:** `setValues(prev => ({ ...prev, [name]: value }))`. You always create
  a new object, because React compares by reference to decide whether to re-render.
- **`useTransition`** gives `isPending` for any async work started from an event handler
  (Register). `useActionState` already includes it (Login).
- **Props spreading** (`{...bind('email')}`) replaced `formControlName`: a small helper returns
  `name`, `value`, `onChange`, `onBlur` and `error`, and the spread passes them all to `TextField`.
- **`useId()`** generates a stable unique id to connect `<label htmlFor>` and `<input id>`, and
  `aria-describedby` to the error.
- **The linter catches real bugs:** `formData.get()` returns `string | File | null`, and type-aware
  Oxlint flagged `String(value)` as possibly `"[object File]"`, so I narrowed it with `typeof`.
- **Test gotchas:** Playwright's `getByLabel` matches the full label text (my decorative `> `
  span broke it, so it moved outside `<label>`). `toHaveTextContent('x')` compares the **whole**
  text exactly in Vitest 5.
- **Small UX improvements over the Angular version:** the login failure shows
  `INVALID_CREDENTIALS` instead of nothing, the button shows a pending label, register shows a
  success/error message instead of `console.log`, and an invalid email now shows `EMAIL_INVALID`.

---

## Step 8: Presentational components (Phase and MatchBox)

### Angular → React mapping

| Angular                                                | React                                                                      |
| ------------------------------------------------------ | -------------------------------------------------------------------------- |
| `game = input.required<GenericMatch>()`                | `function MatchBox({ match }: { match: GenericMatch })` (required prop)    |
| `phase = input<GenericMatch[]>()`                      | `matches: GenericMatch[]` (optional would be `matches?:`)                  |
| `output()` / `EventEmitter`                            | A callback prop: `onChange?: (match: GenericMatch) => void`                |
| `[(ngModel)]="game().resultOne"` (mutates the input)   | `value={match.resultOne ?? ''}` + `onChange={… onChange({ ...match, … })}` |
| `@for (m of matches; track m.id) { <app-match-box/> }` | `{matches.map(m => <MatchBox key={m.id} match={m} />)}`                    |
| `track m.id`                                           | `key={m.id}`                                                               |
| `{{ game().playerOne ?? 'TBD' }}`                      | `{match.playerOne ?? 'TBD'}`                                               |
| `[disabled]="game().complete"`                         | `disabled={match.complete}`                                                |
| `(blur)="checkIsMatchComplete(game())"`                | `onBlur={() => onChange?.(withCompletion(match))}`                         |
| `:host { display: flex }`                              | No host element: style the component's root `<div>`                        |
| `imports: [MatchBoxComponent]` in Phase                | `import { MatchBox } from '../MatchBox/MatchBox'`                          |

### What I learned

- **Data flows down, events flow up.** The Angular `MatchBox` silently **mutated the object it
  received** (`[(ngModel)]` on `game().resultOne`), so it changed the parent's/store's data
  behind its back. That works in Angular because change detection walks the tree anyway. In React,
  **props are read-only**. The child asks the parent to change things by calling
  `onChange(newMatch)`, and the parent owns the state (**lifting state up**).
- **Why mutation breaks React:** React decides what to re-render by comparing references
  (`Object.is`). If you mutate `match.resultOne = 3`, the object is the same reference, so React
  thinks nothing changed and the UI goes stale. So every update creates a new object:
  `{ ...match, resultOne: 3 }`.
- **Callback props replace `output()`.** No `EventEmitter`, no `(event)="…"` binding syntax. A
  function is passed like any other prop and the child calls it. `Phase` just **forwards**
  `onMatchChange` to each `MatchBox` ("prop drilling"; Context helps when it gets deep).
- **An optional callback = a mode switch.** Without `onChange`, `MatchBox` renders read-only.
  The View page will show matches without being able to edit the shared data by accident
  (which the Angular version could do).
- **`key` = `track`.** It tells React which list item is which between renders, so the
  right input keeps focus and state. Use a stable id, not the array index.
- **Lists are just `.map()`.** No `@for` / `@if` control flow: JSX takes any JavaScript
  expression, so `array.map()`, `&&` and ternaries do the job.
- **Number inputs give strings.** `ngModel` converted `''` to `null` for you. In React,
  `parseScore('')` → `null` does it by hand. I changed the model to `resultOne: number | null`
  so the type tells the truth.
- **Pure helpers are easy to test.** `withScore`, `withCompletion` and `parseScore` are
  framework-free functions (Node tests). The component tests use a tiny stateful `Harness` parent
  to check that typing really flows up and back down.

---

## Step 9: NewTournament page

### Angular → React mapping

| Angular                                                 | React                                                                      |
| ------------------------------------------------------- | -------------------------------------------------------------------------- |
| Class fields `cgt`, `player` + `[(ngModel)]`            | `useState` for `players` and `playerName` (controlled input)               |
| `newTournament = signal<NewTournament \| undefined>()`  | `useState<NewTournament \| null>(null)`                                    |
| `(keyup.enter)="addPlayer()"` + `(click)="addPlayer()"` | One `<form onSubmit>`: Enter and the button both submit it                 |
| `this.cgt.listOfPlayers = [...list, this.player]`       | `setPlayers([...players, name])` (Angular code was already immutable here) |
| `service.createTournament().subscribe(data => …)`       | `const created = await createTournament(…)` inside `startTransition`       |
| `private subscription` field                            | `useRef<AbortController>()`: a mutable value that doesn't trigger renders  |
| `ngOnDestroy() { subscription.unsubscribe() }`          | `useEffect(() => () => abortRef.current?.abort(), [])` (effect cleanup)    |
| `@if (newTournament(); as nt)`                          | `{tournament && (…)}`                                                      |
| `{{ (i + 1).toString().padStart(2, '0') }}`             | `{String(index + 1).padStart(2, '0')}` (it's just JS)                      |
| Same `$ cmd path` header markup copied in 3 templates   | A `<CommandLine cmd args />` component                                     |

### What I learned

- **`useRef` = an instance field that isn't state.** Changing `ref.current` does **not**
  re-render. Use it for things the UI doesn't display (timers, AbortControllers, DOM nodes).
  State (`useState`) is for things that should re-render the screen.
- **Effect cleanup is the `ngOnDestroy`.** `useEffect(fn, [])` runs after the first render. The
  function **returned** by `fn` runs on unmount. Here the cleanup aborts the POST if you leave
  the page mid-request. A test checks this by unmounting and asserting `signal.aborted`.
- **StrictMode double-invokes effects in dev** (mount → cleanup → mount) to expose missing
  cleanups. My effect survives that because aborting a `null` ref is a no-op.
- **Async work in event handlers, not effects.** The POST is triggered by a click, so it lives in
  the click handler. `useEffect` is for **synchronizing** with something external when the
  component renders (Steps 10–11), not for reacting to user events.
- **Aborting a previous request** before starting a new one mimics RxJS `switchMap`: a slow
  first response can't overwrite a newer one.
- **A `<form>` is free keyboard handling.** Enter submits it, so `(keyup.enter)` isn't needed.
  `event.preventDefault()` stops the page reload.
- **Duplicate names break keys.** Angular's `track p` silently misbehaves on duplicate names. In
  React, duplicate `key`s cause a console warning and buggy reuse. I now reject duplicates (and
  blank names), so the name is a valid key.
- **Updating one item in a list immutably:**
  `matches.map(m => (m.id === updated.id ? updated : m))`. That's the pattern for "edit a row",
  using the `onChange` that `MatchBox` emits from Step 8.
- **The functional updater** `setTournament(current => …)` computes the next state from the
  latest one. It's safe even if several updates are queued before the next render.
- **Testing keyboard input:** `userEvent.keyboard('{Enter}')` comes from
  `vite-plus/test/browser/context` (Vitest's browser API). Locators cover `fill` and `click`.

## Step 10: Shared state with Context, `use()` + Suspense, View and Edit

| Angular                                                          | React                                                                                                               |
| ---------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------- |
| `@Injectable({ providedIn: 'root' }) StoreService`               | `TournamentsContext` + a `<TournamentsProvider>` component that owns the state                                      |
| `inject(StoreService)`                                           | `useTournaments()` custom hook (`use(TournamentsContext)` + a "no provider" error)                                  |
| `providers: [StoreService]` on a component (scoped instance)     | Where you place `<TournamentsProvider>` in the tree (here: around `<Outlet/>` in `HomeLayout`)                      |
| `TestBed` `{ provide: StoreService, useValue: fake }`            | `render(<Page/>, { wrapper })` with `<TournamentsContext value={fake}>`                                             |
| `tournaments$ = this.http.get(...)` (cold Observable)            | `useState(() => getTournaments())`: the **Promise** is the state                                                    |
| `@if (tournaments$ \| async; as list) { … } @else { loading }`   | `const list = use(promise)` inside `<Suspense fallback={<Loading/>}>`                                               |
| `catchError` / an error branch in the template                   | `<ErrorBoundary fallback={...}>` (a class component, the only class left in React)                                  |
| Calling `store.reload()` / re-subscribing                        | `refresh()` = `setTournaments(getTournaments())` (a new promise → everything reading it re-suspends)                |
| `step = signal(-1)` + `setStep(i)` (accordion)                   | `const [openIndex, setOpenIndex] = useState(-1)`                                                                    |
| Clickable `<div (click)>` card header                            | A real `<button aria-expanded>`: keyboard + screen reader support for free                                          |
| `ActivatedRoute.snapshot.paramMap.get('id')`                     | `const { id } = useParams()`                                                                                        |
| Re-fetch everything in `ngOnInit` to find one tournament         | Read the **shared** list (`use(store.tournaments)`) and `.find()` it; no extra request                              |
| `[(ngModel)]` mutating the tournament that the store also holds  | A local **draft** in `useState(original)`; `replaceMatch()` returns a new object; the store is updated only on SAVE |
| Component reused when only the route param changes (`:id` 1 → 2) | `<TournamentEditor key={id} />`: a new key **remounts** it, so the draft resets                                     |
| Duplicated phases markup in View and Edit templates              | One `<Bracket phases onMatchChange? />` component (read-only when the callback is missing)                          |

### What I learned

- **Context is React's DI, but only for values, not construction.** There's no injector creating
  services. A Provider component **owns** the state (with `useState`) and puts an object into
  Context. Every component below it reads that object with `use(Context)`. Where you render the
  Provider decides the scope, like `providers: []` on a component.
- **Split the Context and the Provider into two files.** The `react/only-export-components`
  lint rule wants files that export components to export _only_ components, so Fast Refresh
  works. That's why there are `tournamentsContext.ts` (context + hook) and
  `TournamentsProvider.tsx`.
- **`useMemo` on the Provider's value** keeps the same object between renders, so consumers
  don't re-render just because the Provider did. (Removed in
  [Step 15](#step-15-react-compiler-automatic-memoisation): the React Compiler does it.)
- **`use(promise)` + `<Suspense>` replaces the `async` pipe.** The component reads the promise as
  if it were already resolved. While it's pending, React shows the nearest Suspense
  `fallback`. If it rejects, the nearest ErrorBoundary renders instead. The loading and error UI
  lives **outside** the component, in `<AsyncBoundary>`, so `TournamentList` only handles the
  happy path.
- **The promise must be stable.** `use(getTournaments())` directly in render would create a new
  promise on every render and loop forever. Creating it once in the Provider's `useState(fn)`
  lazy initializer (or in a cache or a router loader) is the rule.
- **Unread promises need a `.catch`.** A promise nobody has `use()`d yet that rejects triggers
  "unhandled rejection". `handled()` attaches a no-op catch. Consumers still see the error,
  because `use()` reads the original promise.
- **Error boundaries are still classes.** `static getDerivedStateFromError` has no hook
  equivalent. I wrote one tiny class with a `fallback(error, reset)` render prop and never
  needed another.
- **Retrying = new promise + reset the boundary in the same render.** `refresh()` swaps the
  promise, then `reset()` clears the error, so the children re-render and suspend on the
  **new** request. That's also why `refresh` is a plain `setState` and not a transition:
  a transition would be deferred, so the boundary would re-throw the old error.
- **Transitions avoid flashing the fallback.** After a save, the store swaps in a new list promise
  inside `startTransition`, so React keeps showing the current screen instead of the
  "loading" fallback. `useTransition` in the Edit page gives `isPending` for the SAVE button.
- **Cache invalidation is manual.** After creating a tournament, `NewTournamentPage` calls
  `refresh()` so View doesn't show a stale list. Angular avoided this because each subscription
  re-ran the HTTP call. A library like TanStack Query automates this, but I'm doing it by hand
  to see what it solves.
- **`useState(initial)` only reads `initial` once.** That's why a "draft copied from props" goes
  stale when the props change (Angular's `linkedSignal` problem). The React fix is
  `key={id}`: a different key means a different component instance with fresh state.
- **StrictMode calls `useState` initializers twice in dev** (that's why dev shows 2 GET
  requests). Production does it once.
- **Testing:** View and Edit tests use the **real** Provider with a mocked `fetch`, so they test
  the store too. NewTournament tests inject a fake store via the `wrapper` render option. A
  never-resolving fetch (`new Promise(r => resolve = r)`) lets me assert the Suspense fallback,
  then resolve it by hand.

## Step 12: Swap and deploy

### Angular → React mapping

| Angular                                                      | React (Vite+)                                                                  |
| ------------------------------------------------------------ | ------------------------------------------------------------------------------ |
| `ng build` → `dist/<app>/browser/`                           | `npm run build` (`tsc -b && vp build`) → `dist/`                               |
| `environment.prod.ts` + `fileReplacements` in `angular.json` | `.env.production` + `VITE_*` vars, overridable by a real env var at build time |
| `ng serve` with `proxy.conf.json` / CORS                     | `vp dev` on port 4200 (kept, so the backend's CORS config didn't change)       |
| `.angular/` cache to ignore                                  | `.vitest/` (browser-test screenshots/attachments) to ignore                    |
| `angular.instructions.md` for Copilot                        | `react.instructions.md` (`*.{ts,tsx}`) + CSS Modules `frontend-styling` rules  |

### What I learned

- **Env vars are baked in at build time.** `import.meta.env.VITE_API_URL` is replaced by a string
  literal in the bundle, exactly like Angular's `environment.ts`. Changing the API URL means
  rebuilding the image, so the Dockerfile takes `ARG VITE_API_URL` and `docker-compose.yml`
  passes it under `build.args`. Only `VITE_`-prefixed vars are exposed: anything else stays private.
- **The Docker image is the same shape as before.** Stage 1 (Node) runs `npm ci` + build; stage 2
  (nginx) serves `dist/` with the SPA fallback (`try_files … /index.html`). The runtime image has
  no Node and no React: it's just static files, same as Angular.
- **`devEngines` pins can break CI.** An exact `"npm": "11.6.1"` made `npm ci` fail
  (`EBADDEVENGINES`) inside `node:24-alpine`, which ships a newer npm. A range (`^11.6.1`) fixes it.
- **Mocks lie, the real backend tells the truth.** All tests passed, but generating a tournament
  crashed against the real API: the backend returns `phases`, while the model (copied from
  Angular) said `matches`. Angular hid it because the template read `nt.matches` and an
  `undefined` `@for` just rendered nothing. React crashed on `undefined.map`. Lesson: copy
  fixtures from a **real** response, and run the app end to end before calling a step done.
- **Reuse beats duplication.** The fix made NewTournament render the same `<Bracket>` as Edit, and
  the immutable "replace one match in every phase" logic became a generic
  `replaceMatch<T extends { phases: Phase[] }>` helper shared by both pages.
- **Dark UI needs `color-scheme: dark`.** Without it, Chrome's autofill and native controls use
  light defaults (white input backgrounds). Autofill also ignores `background`, so a long
  `background-color` transition on `:autofill` keeps the input transparent.

---

## Step 14: TanStack Query (server-state cache)

Built **alongside** the Context store, so both versions can be compared on the same screens:
`/home/view` (Context) vs `/home/query/view` (TanStack). The shared UI was extracted first
(`TournamentList`, `TournamentEditor`, `PlayersEditor`), so each `XPage` / `XPageQuery` pair now
differs **only** in how it reads and writes data.

### Angular → hand-made React → TanStack Query

| Need                   | Angular                                 | Context store (Step 10)                                      | TanStack Query (Step 14)                                                              |
| ---------------------- | --------------------------------------- | ------------------------------------------------------------ | ------------------------------------------------------------------------------------- |
| Global cache           | `StoreService` (`providedIn: 'root'`)   | `TournamentsProvider` holding a promise in `useState`        | `QueryClient` + `<QueryClientProvider>` in `main.tsx`                                 |
| Identify data          | A property name (`tournaments$`)        | One hard-coded context field                                 | **Query keys** (`['tournaments', 'list']`), managed in `tournamentKeys`               |
| Describe a fetch       | A service method returning `Observable` | `fetchTournaments()` + `handled()` (unhandled-rejection fix) | `queryOptions({ queryKey, queryFn })`, written once and reused everywhere             |
| Read with flags        | `@if (x$ \| async; as x) … @else`       | Not built (would be `useEffect` + 3 `useState`s)             | `useQuery` → `data`, `isPending`, `isError`, `isFetching`, `refetch`                  |
| Read with Suspense     | N/A                                     | `use(store.tournaments)` + `<AsyncBoundary>`                 | `useSuspenseQuery` + the same `<AsyncBoundary>`                                       |
| Retry after error      | Re-subscribe                            | `refresh()` then `reset()` (order matters)                   | `useQueryErrorResetBoundary().reset` (or `refetch()` with `useQuery`)                 |
| Derive one item        | `map(list => list.find(…))`             | `.find()` after `use()`                                      | `select: (list) => list.find(…)` (re-renders only when the selected item changes)     |
| Write + pending/error  | `subscribe({ next, error })` + flags    | `useTransition` + `useState` error + `AbortController` ref   | `useMutation` → `mutate`, `isPending`, `isError`, `error`, `data`                     |
| Invalidate after write | Each subscription re-fetches anyway     | Remember to call `refresh()` by hand                         | `onSuccess: () => invalidateQueries({ queryKey })`, defined once in the mutation hook |
| Update cache in place  | `BehaviorSubject.next(…)`               | `setTournaments(p => p.then(list => …))` in a transition     | `setQueryData(key, list => …)`                                                        |
| Cancel on leave        | `takeUntilDestroyed()`                  | `AbortController` + effect cleanup, by hand                  | Automatic: forward the `signal` TanStack gives to `queryFn`                           |
| Inspect the state      | Angular DevTools (component tree)       | React DevTools (find the provider's state)                   | **TanStack Query Devtools**: every key, its status, data, freshness                   |
| Test with fake data    | `{ provide: StoreService, useValue }`   | `<TournamentsContext value={fake}>`                          | `queryClient.setQueryData(key, fake)` on a fresh test client                          |

### What it solves in this app

- **Less code that does more.** `NewTournamentPageQuery` dropped `useTransition`, the error
  `useState`, the `AbortController` ref and the effect cleanup. `useMutation` tracks pending,
  error and data, and a component that unmounts mid-request just stops listening.
- **Invalidation lives with the write, not with whoever remembers it.** In the Context version
  each page that changes data must call `refresh()`. Here `useCreateTournament` invalidates
  `['tournaments']` itself, so every future caller gets it for free.
- **"Stale while revalidate" for free.** With `staleTime: 30s`, View → Edit → View costs zero
  requests. After 30s the cached list still shows **instantly**, and a background refetch
  updates it (`isFetching` shows "↻ refreshing…"). It also refetches when the window regains
  focus or the network reconnects. The Context store did none of this.
- **Deduplication.** Two components asking for the same key at the same time = one request.
- **Retries.** Failed queries retry 3 times with exponential backoff by default (turned off in
  tests so errors show up immediately).
- **No `handled()` hack.** The Context store needed a no-op `.catch` so an unread rejected
  promise wasn't reported as "unhandled". The cache owns the promise, so that problem goes away.

### What I learned

- **Server state ≠ client state.** The list of tournaments belongs to the server; the cache is a
  _copy_ with a freshness date. Score edits before SAVE are _client_ state. TanStack only manages
  the first kind, which is why `TournamentEditor` still copies `original` into `useState`, and why
  `NewTournamentPageQuery` keeps `edited` on top of `mutation.data`.
- **`isPending` vs `isFetching`.** `isPending` = "no data yet" (show a spinner). `isFetching` =
  "a request is in flight", which is also true during background refetches while old data is
  on screen. Mixing them up gives you spinners that flash on every refetch.
- **`invalidateQueries` only refetches what's on screen.** After creating a tournament from the
  New page, nobody is watching the list, so it's just _marked stale_. The refetch happens when
  View mounts. Active queries would be refetched right away.
- **`invalidateQueries` vs `setQueryData`.** Create → invalidate (I don't know the new list).
  Save → `setQueryData` with the server's answer (I already know the new value: no extra GET).
- **Query keys are the API.** They play the role of the service property name. A key factory
  (`tournamentKeys.all`, `.list()`) prevents typos and lets one invalidation hit a whole family.
- **`mutationFn: createTournament` was a bug that TypeScript caught.** TanStack calls
  `mutationFn(variables, context)`, so `context` would have landed in the `signal` parameter.
  Point-free style (passing a function directly) is risky when signatures have optional params.
- **StrictMode shows 2 GETs per View visit in dev.** Because `queryFn` uses the `signal`,
  TanStack cancels the request when StrictMode's fake unmount happens, then fetches again.
  Production makes one request.
- **Devtools cost nothing in production.** The package's production export renders `null`, so
  the panel is tree-shaken out. The whole library added ~8 kB gzipped to the main bundle.
- **The two caches don't know each other.** Creating a tournament on a `/home/query/*` page
  doesn't refresh the Context View, and vice versa. In a real app you'd pick one, and this
  shows why a single source of truth matters.
- **Testing got simpler.** Seeding the cache with `setQueryData` replaces mocking a GET when the
  test is about something else ("Edit only sends the POST"). Each test gets a fresh
  `QueryClient`, the same way TestBed gives each test fresh providers.
- **Would I still write the Context store?** For one list, it was a great way to learn what a cache
  has to deal with (promise identity, retry order, transitions, unhandled rejections). For a real
  app with many endpoints, TanStack Query handles all of that in a tested library.

## Step 15: React Compiler (automatic memoisation)

React re-renders a component whenever its parent re-renders, even with the same props. Until now
the fix was manual: `useMemo` for values, `useCallback` for functions, `memo()` for components,
each with a dependency array to keep correct. The **React Compiler** (1.0, stable) does this at
**build time**: it analyses each component and hook and caches every JSX element, object and
callback, recomputing a piece only when the values it depends on change.

Setup: `@vitejs/plugin-react` still handles JSX and Fast Refresh (with Oxc), and
`@rolldown/plugin-babel` runs one extra Babel pass with `reactCompilerPreset()`, the official
compiler. No application code imports anything.

### Angular → React mapping

| Need                        | Angular                                            | React before (manual)          | React Compiler (Step 15)                                     |
| --------------------------- | -------------------------------------------------- | ------------------------------ | ------------------------------------------------------------ |
| Skip work when inputs match | `ChangeDetectionStrategy.OnPush`                   | `memo(Component)`              | Automatic: unchanged JSX is reused, so the child is skipped  |
| Cache a derived value       | `computed()` (tracks its own dependencies)         | `useMemo(() => …, [deps])`     | Plain `const x = …` in the body                              |
| Stable callback identity    | Methods on the class instance never change         | `useCallback(fn, [deps])`      | Plain `const onX = () => …`                                  |
| Stable provided object      | A service instance is created once                 | `useMemo` on the Context value | Plain object literal (removed from `TournamentsProvider`)    |
| Pure template expressions   | Pure pipes                                         | Developer discipline           | Compiler assumes purity; Oxlint's `react/*` rules enforce it |
| Where it happens            | At runtime (signals graph / zone change detection) | At runtime, written by hand    | At **build time**: code is rewritten with a cache array `$`  |

### What I learned

- **It's a compiler, not a library.** Look at a built chunk: components start with
  e.g. `const $ = _c(7)` (a cache with 7 slots, from `react/compiler-runtime`) and code like
  `if ($[0] !== tournaments) { … $[0] = tournaments; $[1] = store } else store = $[1]`. That's
  `useMemo` written for every value, with dependencies that can't be wrong. It's closer to
  Angular's AOT template compiler than to anything in the React runtime.
- **The rules of React become requirements.** The compiler assumes components are pure: same
  props/state → same JSX, no mutating props, no reading `ref.current` or calling `Math.random()`
  during render. Code that breaks a rule isn't optimised (the compiler "bails out" for that
  function and leaves it as it was), so nothing breaks, it just stays slow.
- **The lint rules tell me when that happens.** The compiler's checks exist as lint rules
  (`react/purity`, `react/refs`, `react/immutability`, `react/set-state-in-render`, …). In
  ESLint they come from `eslint-plugin-react-hooks`; Oxlint implements them **natively in Rust**,
  so I enabled them as errors in `vite.config.ts` instead of adding the ESLint plugin.
- **This app was already compiler-ready.** A Babel report over `src/` showed all 29 components
  and hooks compiled, zero bail-outs (the class `ErrorBoundary` is skipped: the compiler only
  handles function components and hooks). Steps 8–10 (immutable updates, lifting state up, no
  mutation of `MatchBox` props) were exactly what the compiler needs.
- **The only manual memoisation went away.** `useMemo` around the Context value in
  `TournamentsProvider` is now a plain object; the compiler caches it on `tournaments`. For new
  code, write plain values and functions and only reach for `useMemo` / `useCallback` as an
  escape hatch (e.g. a value used as an effect dependency that must keep its identity).
- **It costs something.** The JS grew by 9.5 kB (+3.9 kB gzipped) because of the cache code,
  and the production build went from ~0.1 s to ~0.7–0.9 s because Babel is slower than Oxc.
  `@vitejs/plugin-react` also has an experimental Rust port (`react({ compiler: true })`) that
  would remove most of the build cost.
- **The compiler only skips what looks unchanged, so structural sharing matters.** I measured
  renders after typing one score in Edit (2 phases, 3 matches). Before, `replaceMatch` created a
  new object for _every_ phase, so even with the compiler everything re-rendered. I changed it
  to reuse phases that don't contain the edited match:

  | After typing a score in match 1   | Without compiler | With compiler                                     |
  | --------------------------------- | ---------------- | ------------------------------------------------- |
  | `Phase` (both)                    | re-render        | re-render (cheap: returns cached JSX for phase 2) |
  | `MatchBox` 1 and 2 (edited phase) | re-render        | re-render (their phase's `matches` array is new)  |
  | `MatchBox` 3 (untouched phase)    | **re-renders**   | **skipped**                                       |

  Same rule as Angular `OnPush`: it only helps if unchanged data keeps the same reference.

- **How to see it working:** React DevTools marks compiled components with a **Memo ✨** badge,
  and its Profiler ("Highlight updates when components render") shows which ones were skipped.

---

## The big picture

### Master table: every Angular concept used in this app, and its React equivalent

| Area          | Angular                                            | React (this app)                                                                   |
| ------------- | -------------------------------------------------- | ---------------------------------------------------------------------------------- |
| Tooling       | Angular CLI (`ng serve/build/test/lint`)           | Vite+ (`vp dev/build/test/check`): Vite, Vitest, Oxlint, Oxfmt in one package      |
| Bootstrap     | `bootstrapApplication(App, appConfig)`             | `createRoot(el).render(<StrictMode><RouterProvider/></StrictMode>)`                |
| Component     | `@Component` class + template + styles             | A function returning JSX + an optional `.module.css`                               |
| Template      | `@if`, `@for … track`, `{{ }}`, pipes              | `&&` / ternary, `.map()` + `key`, `{}`, plain function calls                       |
| Styles        | Sass + emulated encapsulation, `:host`             | CSS custom properties + CSS Modules; no host element                               |
| Inputs        | `input()` / `input.required()`                     | Props (function parameters), typed with an interface                               |
| Outputs       | `output()` / `EventEmitter`                        | Callback props (`onChange`, `onSave`)                                              |
| Two-way bind  | `[(ngModel)]` (mutates the bound object)           | `value` + `onChange` that creates a **new** object; parent owns the state          |
| Projection    | `<ng-content>`                                     | `children` prop (and more props for more "slots")                                  |
| Local state   | `signal()`, class fields                           | `useState`                                                                         |
| Derived state | `computed()`                                       | Compute during render (the React Compiler caches it; no `useMemo` by hand)         |
| Skip renders  | `OnPush`, pure pipes                               | React Compiler (build time) memoises components, values and callbacks              |
| Side effects  | `effect()`, `ngOnInit`, `ngOnDestroy`              | `useEffect` + cleanup function (for external systems only)                         |
| Mutable field | Private class field                                | `useRef` (changes don't re-render)                                                 |
| DI: root      | `@Injectable({ providedIn: 'root' })`              | A plain ES module (modules are singletons)                                         |
| DI: scoped    | `providers: [X]` + `inject(X)`                     | Context + Provider component + `useX()` hook                                       |
| HTTP          | `HttpClient` + interceptors                        | `fetch` wrapped in `apiFetch()` (base URL, JSON, token, throw on non-2xx)          |
| Async values  | `Observable` + `async` pipe / `subscribe`          | `Promise` + `use()` inside `<Suspense>` + `<ErrorBoundary>`                        |
| Cancellation  | `unsubscribe()` / `takeUntilDestroyed()`           | `AbortController` + effect cleanup                                                 |
| Pending UI    | Loading flags, `finalize()`                        | `useTransition` / `useActionState` → `isPending`                                   |
| Forms         | Reactive Forms (`FormBuilder`, `Validators`)       | `<form action>` + `FormData`, or controlled inputs + plain validation functions    |
| Routing       | `Routes[]`, `loadComponent`, `<router-outlet>`     | React Router `RouteObject[]`, `lazy`, `<Outlet/>`                                  |
| Nav links     | `routerLink` + `routerLinkActive`                  | `<NavLink className={({ isActive }) => …}>`                                        |
| Route params  | `ActivatedRoute`                                   | `useParams()`                                                                      |
| Guards        | `canActivate: [authGuard]`                         | `middleware: [authMiddleware]` that throws `redirect('/login')`                    |
| Navigation    | `inject(Router).navigate()`                        | `useNavigate()`                                                                    |
| Environments  | `environment.ts` + `fileReplacements`              | `.env` files + `import.meta.env.VITE_*` (inlined at build time)                    |
| Server cache  | `StoreService` + `shareReplay` / `BehaviorSubject` | Context store (by hand) or TanStack Query (`useQuery`, `useMutation`, query keys)  |
| Unit tests    | TestBed + `ComponentFixture` + `detectChanges()`   | `render(<X/>)` in a real browser (Vitest Browser Mode) + retrying `expect.element` |
| HTTP mocks    | `HttpTestingController`                            | `vi.spyOn(window, 'fetch')` returning real `Response` objects                      |
| DI in tests   | `{ provide: X, useValue: fake }`                   | Wrap in `<XContext value={fake}>`                                                  |
| Deployment    | `ng build` → nginx                                 | `npm run build` → nginx (same static-files model)                                  |

### The mental-model differences that matter most

1. **Re-render vs change detection.** Angular keeps a component instance alive and updates the
   bindings that changed. React **calls your component function again** whenever its state,
   its parent, or a context it reads changes, and diffs the JSX it returns. So component bodies must be
   cheap and pure: no fetching, no subscriptions, no mutation during render.
2. **Immutability is not a style choice, it's how React sees change.** `setState` compares by
   reference (`Object.is`). Mutating an object and setting it again does nothing. Every update
   is a new array/object (`[...list, x]`, `{ ...match, resultOne }`).
3. **One-way data flow.** Data goes down through props, and changes go up through callbacks. The
   component that owns the state is the only one that changes it ("lifting state up"). Angular's
   `[(ngModel)]` on a shared object hid who was changing what. In React it's always explicit.
4. **No DI container.** Modules give you singletons, and Context gives you scoped, swappable values.
   Hooks (`useX()`) are how a component "injects" something.
5. **JSX is just JavaScript.** There's no template language to learn (`@if`, pipes, `ngClass`). If you can
   write it in TS, you can write it in JSX, and the type checker sees all of it.
6. **Effects are an escape hatch, not a lifecycle.** Most things Angular puts in `ngOnInit`
   (derive data, react to inputs) are just **calculations during render** in React. `useEffect`
   is only for syncing with something outside React (timers, subscriptions, aborting requests).
7. **Promises + Suspense replace Observables for data.** One request = one value = one Promise.
   Loading and error states move out of the component into `<Suspense>` and `<ErrorBoundary>`
   boundaries, much like `@if (x | async) … @else` but composable across the tree.
8. **React is a library, so you assemble the framework.** Steps 0–13 used only `react-router`;
   HTTP, forms, store and testing helpers were web platform APIs plus a few small functions.
   Step 14 then added TanStack Query, once I knew exactly what it replaces, and Step 15 the
   React Compiler (a build step, not a runtime dependency).

### What a "real" project would add next (deliberately left out here)

- ~~**TanStack Query**~~ for caching, deduplication and automatic invalidation: done in
  [Step 14](#step-14-tanstack-query-server-state-cache), alongside the hand-made store.
- ~~**React Compiler**~~ to auto-memoise components and values: done in
  [Step 15](#step-15-react-compiler-automatic-memoisation).
- **Playwright Test E2E** against the real backend. Step 12 showed why: unit tests with mocked
  responses all passed while the real `createSinglePlayers` response had a different shape.
