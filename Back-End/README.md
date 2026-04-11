# Tournament Generator

A full-stack web application for creating and managing tournaments between players. Built with Spring Boot on the back end and a JavaScript front end.

---

## What it does

- **User management** — register, authenticate (JWT), and manage player accounts
- **Tournament creation** — generate single or multi-phase tournaments from a list of teams/players
- **Match tracking** — record match results, scores, and game types (e.g. Ping Pong, Pool)
- **Leaderboards** — track per-player score statistics across matches
- **Secure API** — all endpoints protected with Spring Security and JWT tokens

---

## Tech Stack

| Layer      | Technology                                                    |
|------------|---------------------------------------------------------------|
| Back end   | Java 17, Spring Boot 4, Spring Security, Spring Data JPA      |
| Database   | MySQL (production), H2 (development/testing)                  |
| Auth       | JWT (jjwt 0.13)                                               |
| Build      | Maven                                                         |
| Front end  | JavaScript (separate module)                                  |

---

## Getting Started

### Prerequisites

- Java 17+
- Maven 3.8+
- MySQL (for production profile)

### Run in development mode (H2 in-memory database)

```bash
./mvnw spring-boot:run -Dspring-boot.run.profiles=dev
```

The API will be available at `http://localhost:8200`.  
H2 console at `http://localhost:8200/h2-console`.

### Run against MySQL

Update `Back-End/src/main/resources/application.properties` with your MySQL credentials, then:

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
├── Back-End/        # Spring Boot REST API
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
│       └── exceptions/         # Global error handling
└── Front-End/       # JavaScript front end
```

---

## API Reference

All endpoints except `/registration` and `/login` require a valid JWT token in the `Authorization: Bearer <token>` header.

### Authentication

| Method | Path            | Body                                          | Description                          |
|--------|-----------------|-----------------------------------------------|--------------------------------------|
| POST   | `/registration` | `{ userName, password, email }`               | Register a new user account          |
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

### Generic Tournament
Represents a full bracket tournament with multiple phases. Each phase contains a list of matches (GenericMatch) between teams. The tournament advances through phases as results are recorded.


