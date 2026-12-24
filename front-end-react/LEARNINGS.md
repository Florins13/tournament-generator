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

| Angular                                                     | React (plain TypeScript)                                                |
| ----------------------------------------------------------- | ----------------------------------------------------------------------- |
| `HttpClient` (`provideHttpClient()`)                        | Browser `fetch`, wrapped once in `api/http.ts` → `apiFetch<T>()`        |
| `HttpInterceptorFn` (`withInterceptors([authInterceptor])`) | Inside `apiFetch`: reads the token and adds `Authorization: Bearer …`   |
| `http.get<T>(url)`                                          | `apiFetch<T>(path)`                                                     |
| `http.post<T>(url, body, { headers })`                      | `apiFetch<T>(path, { method: 'POST', body, headers })`                  |
| `HttpErrorResponse` on 4xx/5xx                              | `ApiError` (`status`, `body`), which we throw ourselves                 |
| `Observable<T>` (cold, lazy, needs `subscribe()`)           | `Promise<T>` (runs immediately, `await` it)                             |
| `subscription.unsubscribe()` / `takeUntilDestroyed()`       | `AbortController` + `signal` passed to `fetch`                          |
| `@Injectable({ providedIn: 'root' }) class XService`        | A module exporting functions: `api/auth.ts`, `api/tournaments.ts`, …    |
| `private http = inject(HttpClient)`                         | `import { apiFetch } from './http'`                                     |
| `HttpTestingController` / `provideHttpClientTesting()`      | `vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response(…))`      |
| `enum LegumesType { … }`                                    | `const LegumeType = { … } as const` + `type LegumeType = …` (see below) |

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
- **Small cleanups while porting:** the legumes URL is no longer hardcoded
  (`http://localhost:8080`) and uses `environment.apiUrl`. The "update tournament" POST, which
  was inlined in a component, now lives in `api/tournaments.ts`.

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
  don't re-render just because the Provider did.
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

## Step 11: Signals ↔ hooks (Legumes demo)

| Angular (signals)                                                | React (hooks)                                                                                               |
| ---------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| `signal(x)` / `.set()` / `.update(fn)`                           | `const [x, setX] = useState(x)` / `setX(v)` / `setX(prev => …)`                                             |
| Reading a signal: `count()`                                      | Reading state: `count` (a plain value for this render)                                                      |
| `computed(() => …)`                                              | A plain `const` computed during render (`legumeStats(rows)`). `useMemo` only if it's expensive              |
| `effect(() => …)` that writes another signal                     | **Not an effect.** Compare with the previous value and update during render (Oxlint: `set-state-in-effect`) |
| `effect()` that talks to the outside world                       | `useEffect(fn, [deps])` + a cleanup function (the fetch inside `useResource`)                               |
| Automatic dependency tracking                                    | An explicit dependency array: `[loader, version]`                                                           |
| `untracked(() => log.update(…))`                                 | `setLog(prev => …)`: the functional updater reads state without making it a dependency                      |
| `linkedSignal(() => resource.value())`                           | `useState(copy)` + "if the source changed, reset the copy" during render (or `key` to remount)              |
| `httpResource(url)` → `.value()/.isLoading()/.error()/.reload()` | A custom hook `useResource(loader, default)` → `{ value, isLoading, error, reload }`                        |
| `form(model, schema)` + `required()` + `[formField]`             | One `useState` model + `touched` + a pure `validateLegume()`; `value` / `onChange` on each input            |
| `form().invalid()` / `field().errors()`                          | `const errors = validateLegume(legume)` derived on every render, never stored                               |
| `BehaviorSubject` + `switchMap` + `async` pipe                   | No equivalent needed: bump a state value (`version`) and the effect re-runs, aborting the previous request  |
| `Object.values(LegumesType)` (enum)                              | `Object.values(LegumeType)` (`as const` object): same, without runtime enum code                            |

### What I learned

- **Signals are fine-grained; React is component-grained.** Changing a signal updates only the
  template bindings that read it. Calling `setState` re-runs the **whole component function**,
  and JSX is diffed against the previous result. That's why a "computed" in React is just a
  variable: it's recalculated each time the function runs.
- **`useMemo` is an optimization, not `computed()`.** Use it for expensive calculations or when
  an object or function must keep the same identity (Step 10's context value). The **React
  Compiler** can add memoization automatically. Oxlint's notes mention when it would skip a
  component.
- **Most Angular `effect()`s are not `useEffect`s.** My first translation,
  `useEffect(() => setLog(…), [summary])`, was flagged by Oxlint. It renders, paints, runs the
  effect, then renders again. Angular warns about the same thing (that's why it needs
  `untracked`). The React fix is to react to the change **during render**:
  `if (summary !== loggedSummary) { setLoggedSummary(summary); setLog(…) }`.
- **`useEffect` is for synchronizing with things outside React**: network, timers,
  subscriptions, the DOM. `useResource` is the textbook case. Start in the effect, cancel in the
  cleanup. The cleanup runs before the next run **and** on unmount, so a fast `reload()` aborts
  the stale request (what `switchMap` did).
- **Dependency arrays are explicit and compared with `Object.is`.** Angular tracks what you
  read. React re-runs when something in `[deps]` is a **different value**. An inline arrow or
  a `[]` literal is a new value every render, so stable references matter: module-level
  functions, module-level constants (`NO_LEGUMES`), and `useCallback` (`reload`).
- **`linkedSignal` = "a writable copy that resets when the source changes".** React has two
  patterns. Use `key={…}` to remount (Step 10's editor), or keep the previous source in state
  and reset when it differs (this page). Both avoid an effect.
- **A custom hook is just a function whose name starts with `use` and calls other hooks.** It's
  how you share **stateful logic** (React has no services that hold per-component state). Each
  component that calls `useResource` gets its own independent state.
- **Two ways to fetch, both core React:**
  - `useEffect` + state (`useResource`): you render `isLoading` and `error` yourself, and it
    works anywhere.
  - `use(promise)` + Suspense + ErrorBoundary (Step 10): loading and error UI live outside the
    component, but the promise must be cached somewhere stable.
- **Signal Forms ↔ controlled forms.** The model is one state object, `onChange` writes it, the
  validation schema is a pure function, and `invalid` is derived. No form library needed for
  this size.
- **Testing a hook:** `renderHook()` from `vitest-browser-react` plus
  `expect.poll(() => result.current.x)` to wait for async state.
- **A tiny in-memory backend in a test** (`mockBackend`: GET lists, POST/PATCH mutate) makes
  "mutate → reload → UI shows the new data" tests realistic without a server.
