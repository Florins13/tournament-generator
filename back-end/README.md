# Tournament Generator — Back-End

Spring Boot REST API for creating and managing tournaments between players. The React front-end
lives in [`../front-end`](../front-end); see the [root README](../README.md) for the full picture.

---

## What it does

- **User management** — register, authenticate (JWT), and manage player accounts
- **Tournament creation** — generate single or multi-phase tournaments from a list of teams/players
- **Match tracking** — record match results, scores, and game types (e.g. Ping Pong, Pool)
- **Leaderboards** — track per-player score statistics across matches
- **Secure API** — all endpoints protected with Spring Security and JWT tokens

---

## Tech Stack

| Layer      | Technology                                               |
|------------|----------------------------------------------------------|
| Back end   | Java 17, Spring Boot 4, Spring Security, Spring Data JPA |
| Database   | MySQL, H2 (development/testing)                          |
| Auth       | JWT (jjwt 0.13)                                          |
| Build      | Maven                                                    |
| Front end  | React 19 + TanStack Query (see `../front-end`)           |

---

## Getting Started

### Prerequisites

- Java 17+
- Maven 3.8+
- MySQL (for production profile)

### Run in development mode (H2 file database)

```bash
./mvnw spring-boot:run -Dspring-boot.run.profiles=dev
```

The API will be available at `http://localhost:8080`.  
Data is stored in `./data/devdb` (git-ignored); H2 console at `http://localhost:8080/h2-console`.

### Run against MySQL

Start MySQL (e.g. `docker compose up db` from the repository root), check the credentials in
`src/main/resources/application.properties`, then:

```bash
./mvnw spring-boot:run
```

### Run tests

```bash
./mvnw test
```

---

## Project Structure

```
tournament-generator/
├── back-end/        # Spring Boot REST API
│   └── src/main/java/com/tournament/
│       ├── user/               # User management
│       ├── tournament/         # Basic tournament logic
│       ├── genericTournament/  # Multi-phase tournament engine
│       ├── match/              # Match tracking
│       ├── scoreStats/         # Score & statistics
│       ├── security/           # JWT & Spring Security config
│       ├── registration/       # User registration flow
│       ├── login/              # Authentication
│       ├── game/               # Game types (PingPong, Pool)
│       ├── base/               # Shared base classes
│       ├── utils/              # Helpers
│       └── exceptions/         # Global error handling
└── front-end/       # React single-page app
```

---

## API Reference

All endpoints except `/registration` and `/login` require a valid JWT token in the `Authorization: Bearer <token>` header.

### Authentication

| Method | Path            | Body                                          | Description                          |
|--------|-----------------|-----------------------------------------------|--------------------------------------|
| POST   | `/registration` | `{ username, password, email }`               | Register a new user account (201)    |
| POST   | `/login`        | `{ username, password }`                      | Authenticate and receive a JWT token |

---

### Users `/api/v1/users`

| Method | Path                    | Body                        | Description                         |
|--------|-------------------------|-----------------------------|-------------------------------------|
| GET    | `/api/v1/users`         | —                           | List all users                      |
| GET    | `/api/v1/users/{id}`    | —                           | Get a user by ID                    |
| POST   | `/api/v1/users`         | `{ name, username, password, email, userRole }` | Create a new user    |
| PATCH  | `/api/v1/users/{id}`    | `{ name, email }`           | Update a user's name and email      |
| DELETE | `/api/v1/users/{id}`    | —                           | Delete a user by ID                 |
| GET    | `/api/v1/users/{id}/matches` | —                      | Get all matches for a user          |

---

### Matches `/match`

| Method | Path                     | Body                  | Description              |
|--------|--------------------------|-----------------------|--------------------------|
| POST   | `/match/create`          | `CreateMatchPayload`  | Create a new match       |
| GET    | `/match/getById/{id}`    | —                     | Get a match by ID        |
| GET    | `/match/getAll`          | —                     | List all matches         |
| DELETE | `/match/deleteById/{id}` | —                     | Delete a match by ID     |

---

### Tournaments `/tournament`

| Method | Path                          | Body         | Description                     |
|--------|-------------------------------|--------------|---------------------------------|
| POST   | `/tournament/create`          | —            | Create a new tournament         |
| GET    | `/tournament/getById/{id}`    | —            | Get a tournament by ID          |
| GET    | `/tournament/getAll`          | —            | List all tournaments            |
| DELETE | `/tournament/deleteById/{id}` | —            | Delete a tournament by ID       |
| POST   | `/tournament/update`          | `Tournament` | Update a tournament             |

---

### Generic Tournament (multi-phase) `/genericTournament`

Represents a full bracket tournament with multiple phases. Each phase contains a list of matches (GenericMatch) between teams. The tournament advances through phases as results are recorded.

| Method | Path                                    | Body                          | Description                                 |
|--------|-----------------------------------------|-------------------------------|---------------------------------------------|
| POST   | `/genericTournament/createSinglePlayers`| `CreateGenericTournamentDTO`  | Generate a full multi-phase tournament      |
| GET    | `/genericTournament/getAllTournaments`  | —                             | List all generic tournaments                |
| POST   | `/genericTournament/update`             | `GenericTournamentDTO`        | Update a generic tournament's phase/results |

---

### Score Stats `/scoreStats`

> Score stats are created automatically when matches are created. No direct write endpoints are exposed.

---

## Data Models

### User
| Field      | Type       | Description                    |
|------------|------------|--------------------------------|
| id         | Long       | Auto-generated primary key     |
| name       | String     | Display name                   |
| userName   | String     | Unique login username          |
| email      | String     | Unique email address           |
| userRole   | Enum       | `USER` or `ADMIN`              |

### Match
| Field          | Type    | Description                              |
|----------------|---------|------------------------------------------|
| id             | Long    | Auto-generated primary key               |
| gameType       | Enum    | `PING_PONG` or `POOL`                    |
| matchStatus    | Enum    | `PENDING`, `IN_PROGRESS`, `FINISHED`     |
| scheduledDate  | Long    | Unix timestamp of scheduled match        |
| scoreTeamOne   | Integer | Score for team one                       |
| scoreTeamTwo   | Integer | Score for team two                       |
| numberWinnerTeam | Integer | Winning team number (1 or 2)           |



