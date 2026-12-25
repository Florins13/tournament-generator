# TOURNAMENT.GEN

A full-stack web app to generate and run knockout tournaments (pool, ping pong…) between friends
or colleagues. Add the players, generate a random bracket, then fill in the scores as the games
are played. 

The API sits behind JWT authentication with an UI that has a retro terminal look.

![Tournament list with an expanded bracket](docs/screenshots/view.png)

## Features

- **Accounts**: register and sign in; the API is protected with Spring Security + JWT and the
  front-end guards every `/home/*` route.
- **Bracket generation**: enter any list of players and the back-end shuffles them into a
  multi-phase knockout bracket.
- **Score tracking**: edit match scores on a local draft and save it.
- **Tournament history**: browse every tournament in an accordion list, with a read-only bracket
  preview and a link to edit it.
- **Responsive data layer**: lists are cached with TanStack Query, so navigating between pages is
  instant; creating a tournament invalidates the list, saving one updates the cache in place.

## Screenshots

| Sign in                                   | Register                                        |
| ----------------------------------------- | ----------------------------------------------- |
| ![Sign in](docs/screenshots/login.png)    | ![Register](docs/screenshots/register.png)      |
| **New tournament**                        | **Edit scores**                                 |
| ![New tournament](docs/screenshots/new-tournament.png) | ![Edit tournament](docs/screenshots/edit.png) |

## Tech stack

| Area           | Technologies                                                                                   |
| -------------- | ---------------------------------------------------------------------------------------------- |
| Front-end      | React 19, TypeScript, React Router 8, TanStack Query 5, CSS Modules                            |
| Front tooling  | [Vite+](https://viteplus.dev): Vite, Vitest (Browser Mode with Playwright), Oxlint, Oxfmt     |
| Back-end       | Java 17, Spring Boot 4, Spring Web, Spring Security, Spring Data JPA, Validation, Actuator     |
| Auth           | JWT (jjwt 0.13), BCrypt password hashing                                                       |
| Database       | MySQL 8.4 (Docker / production), H2 (local development and tests)                             |
| Build & deploy | Maven, Docker multi-stage builds, Docker Compose, nginx (serves the SPA)                       |

## Architecture

```
┌──────────────────────────┐   JSON + Bearer JWT   ┌──────────────────────────┐   JPA   ┌─────────┐
│  front-end (React SPA)   │ ────────────────────▶ │  back-end (Spring Boot)  │ ──────▶ │  MySQL  │
│  nginx :4200 / vp :4200  │                       │  REST API :8080          │         │  / H2   │
└──────────────────────────┘                       └──────────────────────────┘         └─────────┘
```

- **front-end**: route-level pages (`Login`, `Register`, `NewTournament`, `View`, `EditTournament`),
  an auth middleware on the router, a small `fetch` wrapper that adds the token, and TanStack Query
  for server state (query keys, `useQuery`, `useMutation` with cache invalidation).
- **back-end**: feature packages (`genericTournament`, `match`, `user`, `registration`, `login`,
  `security`, …) with controller → service → repository layers.

## Getting started

### Option 1: Docker Compose (everything)

```sh
docker compose up --build
```

Open http://localhost:4200, create an account on the register page, then sign in.

### Option 2: local development

Requirements: Java 17+, Node 24+.

```sh
# back-end on http://localhost:8080 (H2 file database, no MySQL needed)
cd back-end
./mvnw spring-boot:run -Dspring-boot.run.profiles=dev

# front-end on http://localhost:4200 (in another terminal)
cd front-end
npm install
npm run dev
```

### Tests

```sh
cd back-end && ./mvnw test                                    # Spring Boot tests
cd front-end && npx playwright install chromium && npm test   # Vitest: Node + real Chromium
```

## Project structure

```
tournament-generator/
├── back-end/            Spring Boot REST API  → see back-end/README.md (endpoints, data models)
├── front-end/           React single-page app → see front-end/README.md (scripts, structure)
├── docs/screenshots/    images used in this README
├── docker-compose.yml   MySQL + back-end + front-end (nginx)
└── pom.xml              Maven parent (back-end module)
```
