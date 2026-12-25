# Front-End (React)

React 19 + TypeScript single-page app for the tournament generator, built with
[Vite+](https://viteplus.dev) (`vp`: Vite, Vitest, Oxlint and Oxfmt in one toolchain).
Runtime dependencies: `react`, `react-dom`, `react-router` and `@tanstack/react-query`
(+ `@tanstack/react-query-devtools`, which is dropped from production builds).
The [React Compiler](https://react.dev/learn/react-compiler) runs at build time (Babel pass via
`@rolldown/plugin-babel` + `babel-plugin-react-compiler`) and memoises components automatically.

> Migrated from Angular 21. See [`LEARNINGS.md`](./LEARNINGS.md) for the Angular → React
> comparison and [`COMPONENT-TREE.md`](./COMPONENT-TREE.md) for the component and state diagram.

## Requirements

- Node 24+
- Chromium for the browser tests (one time): `npx playwright install chromium`
- The back-end on `http://localhost:8080` (dev server port 4200 is allowed by its CORS config)

## Scripts

| Command              | What it does                                               |
| -------------------- | ---------------------------------------------------------- |
| `npm run dev`        | Dev server with HMR on http://localhost:4200               |
| `npm run build`      | Type-check (`tsc -b`) and build to `dist/`                 |
| `npm run preview`    | Serve the production build locally                         |
| `npm run check`      | Format check + lint + type-aware lint (Oxfmt + Oxlint)     |
| `npm run fmt`        | Format all files                                           |
| `npm test`           | Run all tests once (`unit` in Node, `browser` in Chromium) |
| `npm run test:watch` | Tests in watch mode                                        |

## Configuration

The API base URL comes from `VITE_API_URL`:

- `.env` (dev): `http://localhost:8080`
- `.env.production` (build): placeholder production URL
- Docker: build arg `VITE_API_URL` (default `http://localhost:8080`), which overrides `.env.production`

## Project structure

```
src/
  api/          fetch wrapper (apiFetch) + one module per resource
  auth/         token helpers + router auth middleware
  components/   reusable UI (Header, Nav, MatchBox, Phase, Bracket, AsyncBoundary, …)
  layouts/      HomeLayout (nav + header + <Outlet/>)
  models/       TypeScript interfaces shared with the back-end
  pages/        one folder per route (Login, Register, NewTournament, View, EditTournament);
                `*PageQuery.tsx` = the TanStack Query version, served under /home/query/*
  query/        TanStack Query: client factory, query keys/options, mutation hooks, test utils
  router/       route config (createRoutes) + router instance
  store/        TournamentsContext + TournamentsProvider (hand-made shared tournament list)
```

Tests live next to the code: `*.test.ts` runs in Node, `*.test.tsx` runs in a real browser
(Vitest Browser Mode + Playwright).

## Docker

`Dockerfile` builds the app with Node, then serves `dist/` with nginx (`nginx/default.conf`
falls back to `index.html` for client-side routes). From the repository root:

```sh
docker compose up --build frontend
```
