---
applyTo: "front-end/**/*.{ts,tsx}"
---

# React Best Practices (React 19 + Vite+)

## Stack & Constraints

- **React 19** with function components and hooks only (no class components, except `ErrorBoundary`).
- **Runtime dependencies are limited** to `react`, `react-dom`, `react-router` and `@tanstack/react-query` (+ its devtools). Do not add other state, form, data-fetching or UI libraries (no Redux, axios, Formik, MUI…).
- Toolchain is **Vite+** (`vp`): `vp dev`, `vp check` (Oxfmt + Oxlint + type-check), `vp test` (Vitest), `npm run build`.
- Import test APIs from `vite-plus/test`, not from `vitest`.

## Project Structure

```
src/
  api/          # plain modules exporting async functions (http.ts = fetch wrapper)
  auth/         # token helpers (isTokenValid) + route middleware (guard)
  components/   # reusable components, one folder each: Name/Name.tsx + Name.module.css + Name.test.tsx
  config/       # env access (import.meta.env.VITE_*)
  layouts/      # route layouts that render <Outlet />
  models/       # TypeScript interfaces mirroring backend DTOs
  pages/        # route-level components (`XPage` = Context version, `XPageQuery` = TanStack Query version)
  query/        # TanStack Query: createQueryClient, query keys/options, mutation hooks, test utils
  router/       # route config (createRoutes) + router instance
  store/        # Context + Provider + custom hook for shared state
```

- Component files and folders are **PascalCase** (`MatchBox/MatchBox.tsx`); other modules are camelCase (`tournaments.ts`).
- Use **named exports** (`export function MatchBox`), not default exports. Lazy routes pick the named export: `lazy: { Component: () => import('...').then((m) => m.ViewPage) }`.

## Components

- Type props with an interface named `<Component>Props`; destructure in the signature:
  ```tsx
  interface MatchBoxProps {
    match: GenericMatch;
    onChange: (match: GenericMatch) => void;
  }

  export function MatchBox({ match, onChange }: MatchBoxProps) { ... }
  ```
- **One-way data flow**: never mutate props. Data goes down via props, changes go up via callbacks (`onChange`, `onSave`).
- Keep components small; extract sub-components when JSX grows past ~80 lines.
- Lists: always set a stable `key` from the data (`match.id`), never the array index when items can change.
- Conditionals: `cond && <X />` or a ternary; return `null` to render nothing.
- Use `key` to reset a component's state when its identity changes (e.g. `<EditTournament key={id} />`).

## State & Hooks

- `useState` for local state. Update immutably (spread / `map` / `filter`), never `push` or assign into state.
- **Derive, don't sync**: compute values during render instead of copying them into state with `useEffect`.
- `useEffect` is only for synchronising with external systems (subscriptions, timers, `AbortController` cleanup). Do not call `setState` synchronously inside an effect (Oxlint `set-state-in-effect`).
- `useRef` for mutable values that must not trigger a re-render (e.g. the current `AbortController`).
- `useTransition` / `useActionState` for pending state of async actions.
- Custom hooks start with `use` and live next to the feature that owns them.
- Follow the Rules of Hooks: only call hooks at the top level of components or custom hooks.

## React Compiler

- The React Compiler is enabled (see `vite.config.ts`). Do **not** add `useMemo`, `useCallback` or `memo()` for performance; write plain values and functions. Use them only as an escape hatch when an identity must be stable for an effect dependency.
- Keep components and hooks pure so the compiler can optimise them: no mutating props/state, no reading `ref.current` or calling impure functions (`Math.random`, `Date.now`) during render. Oxlint's `react/*` compiler rules enforce this.

## Shared State (Context)

- Shared state = `createContext` + a `<XProvider>` component + a `useX()` hook that throws outside the provider.
- Keep the context/hook (`tournamentsContext.ts`) and the provider component (`TournamentsProvider.tsx`) in **separate files** so Fast Refresh works (`react/only-export-components`).
- Provide a plain object; the React Compiler memoises it (no `useMemo` needed).

## Data Fetching

- All HTTP goes through `apiFetch<T>()` in `src/api/http.ts` (base URL, JSON, Bearer token, throws on non-2xx).
- API modules export plain async functions that accept an optional `AbortSignal`.
- Read promises with `use(promise)` inside `<Suspense>` + `<ErrorBoundary>` (see `AsyncBoundary`). Create the promise outside render (in state/context), never inline in render.
- After a mutation, invalidate shared data explicitly (e.g. call `refresh()` from the store).

## Server State (TanStack Query)

- Define each query once with `queryOptions({ queryKey, queryFn })` in `src/query/`, and keep keys in a key factory (`tournamentKeys`). Never inline string keys in components.
- Forward TanStack's `signal` to the API function: `queryFn: ({ signal }) => getTournaments(signal)`.
- Wrap API functions in arrows for `mutationFn` (TanStack passes `(variables, context)`).
- Put cache side effects (`invalidateQueries`, `setQueryData`) in the mutation hook's `onSuccess`, not in components.
- `useQuery` + `isPending` / `isError` for inline states; `useSuspenseQuery` inside `<AsyncBoundary>` with `onRetry` = `useQueryErrorResetBoundary().reset`.
- Server data stays in the cache; copy it into `useState` only for local edits (drafts).
- Tests: render with `renderWithQuery` (fresh client, `retry: false`); seed the cache with `setQueryData` instead of mocking a GET when the test is about something else.

## Routing (`react-router`)

- Routes are defined in `router/routes.tsx` via a `createRoutes()` factory (a fresh array each call, safe for tests).
- Guards are route `middleware` (see `auth/authMiddleware.ts`) that `throw redirect('/login')`.
- Use `<NavLink>` for navigation with active state, `useNavigate()` for imperative navigation, `useParams()` for route params.

## Forms

- Prefer `<form onSubmit>` / `<form action>` over `onClick` on buttons so Enter submits.
- Validation is plain functions; show errors only after a field is touched or the form is submitted.
- Every input needs a `<label>` (or `aria-label`).

## Testing (Vitest Browser Mode)

- Tests live next to the code: `Name.test.tsx`. They run in a real Chromium via Playwright.
- Render with `render` from `vitest-browser-react`; query by role/label/text (`getByRole`, `getByLabelText`), not by CSS class.
- Use `expect.element(locator)` assertions (they retry). Interact with `userEvent` from `vite-plus/test/browser/context`.
- Mock HTTP with `vi.spyOn(window, 'fetch')`, returning a **new** `Response` per call; restore mocks in `afterEach`.
- Provide fake context values by wrapping in `<XContext value={fake}>` instead of rendering the real provider.
- Test behaviour visible to the user, not implementation details (state variables, hook calls).
