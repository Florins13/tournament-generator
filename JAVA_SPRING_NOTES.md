# Java & Spring Boot — Concepts Q&A

---

## 1. Abstract Class vs Interface

### Interface
- A **contract**: it says _"whoever implements me must have these methods"_.
- All methods are implicitly `public abstract` (no implementation) — unless using `default` methods (Java 8+).
- A class can implement **multiple** interfaces.
- No state (no instance fields).

```java
interface Animal {
    void makeSound(); // no body — must be implemented by the class
}
```

### Abstract Class
- A **partial implementation**: it says _"I provide some behaviour, but subclasses must fill in the rest"_.
- Can have both **implemented** methods and **abstract** (no body) methods.
- A class can only extend **one** abstract class (single inheritance).
- Can have instance fields and constructors.

```java
abstract class Animal {
    abstract void makeSound();   // subclass MUST implement this

    void breathe() {             // subclass gets this for free
        System.out.println("breathing...");
    }
}
```

### Quick rule of thumb

| | Interface | Abstract Class |
|---|---|---|
| Multiple inheritance | ✅ Yes | ❌ No (one only) |
| Fields / state | ❌ No | ✅ Yes |
| Partial implementation | ⚠️ Only via `default` | ✅ Yes |
| Use when... | Defining a capability/contract | Sharing code between related classes |

---

## 2. Why is `BaseService` an Abstract Class?

```java
// BaseService.java
public abstract class BaseService<T extends BaseEntity> {

    public abstract BaseRepository<T> getRepository();  // ← subclass MUST provide this

    public T save(T entity) {
        return this.getRepository().save(entity);       // ← shared code, uses getRepository()
    }
    // ... delete, getById, getAll — all free for every subclass
}
```

```java
// GenericTournamentService.java
public class GenericTournamentService extends BaseService<GenerateTournament> {

    @Autowired
    GenericTournamentRepository genericTournamentRepository;

    @Override
    public BaseRepository<GenerateTournament> getRepository() {
        return genericTournamentRepository;             // ← provides the concrete repo
    }
}
```

**Why abstract and not an interface?**

Because `BaseService` already has **real implemented methods** (`save`, `delete`, `getById`, `getAll`).
Every service in the project gets these for free without duplicating code.
The only thing that changes per service is _which repository_ it uses — hence the single abstract method `getRepository()`.

An interface couldn't hold the implemented `save()`/`delete()` logic.
A concrete (non-abstract) class would need to know the repository upfront, which is impossible generically.
Abstract class is the perfect middle ground here.

---

## 3. What is a Bean?

A **Bean** is simply an object that Spring creates, manages, and injects for you.

Normally in Java you create objects manually:
```java
MyService service = new MyService(); // you manage its lifecycle
```

With Spring, you annotate a class and Spring handles instantiation, wiring, and lifecycle:
```java
@Service                             // ← tells Spring: "manage this class as a bean"
public class GenericTournamentService extends BaseService<GenerateTournament> { ... }
```

Then anywhere you need it:
```java
@Autowired
GenericTournamentService genericTournamentService; // Spring injects it automatically
```

Spring keeps **one shared instance** (singleton by default) of each bean and re-uses it everywhere.

### Common annotations that create beans

| Annotation | Used for |
|---|---|
| `@Component` | Generic bean |
| `@Service` | Business logic layer |
| `@Repository` | Database layer |
| `@Controller` / `@RestController` | HTTP layer |
| `@Configuration` + `@Bean` | Manual bean creation (like `PasswordEncoder`) |

In your project, `BaseService` itself has `@Service` on it. Spring sees all the subclasses that extend it and registers them as beans too.

---

## 4. Spring IoC Container (you said "Quarkus" but you're using Spring Boot)

> ⚠️ Your project uses **Spring Boot**, not Quarkus. Quarkus is a competing framework. The concept of beans/injection is the same in both, but the annotations differ. This explanation is about Spring.

### The Problem Beans Solve

Imagine you have:
```
TournamentController → needs → GenericTournamentService → needs → GenericTournamentRepository → needs → DB connection
```

Without a framework, you'd have to manually wire all of this:
```java
DataSource ds = new DataSource("jdbc:mysql://...");
GenericTournamentRepository repo = new GenericTournamentRepository(ds);
GenericTournamentService svc = new GenericTournamentService(repo);
GenericTournamentController ctrl = new GenericTournamentController(svc);
```

This gets unmaintainable fast. It also means objects are **tightly coupled** — hard to test and change.

### What Spring Does (IoC = Inversion of Control)

Spring scans your code for annotated classes, builds a **dependency graph**, and wires everything automatically:

```
Spring starts up
  → scans all @Component / @Service / @Repository / @Controller classes
  → creates instances (beans) in the right order
  → injects dependencies via @Autowired or constructor injection
  → your app is ready
```

You just declare what you need:
```java
@Autowired
GenericTournamentService genericTournamentService;
// Spring figures out how to create and inject it
```

This is **Dependency Injection (DI)** — you don't create dependencies, they're injected into you.

### Why is this good?
- **Decoupled code** — classes don't create their own dependencies.
- **Testable** — you can inject a mock in tests instead of the real DB service.
- **Singleton management** — one instance shared everywhere, no waste.
- **Less boilerplate** — no manual wiring.

---

## 5. `@Enumerated(EnumType.STRING)`

JPA/Hibernate needs to know how to store an enum in a database column.

There are two options:

### `EnumType.ORDINAL` (default — avoid this)
Stores the **position** of the enum value (0, 1, 2...):
```java
public enum PhaseStatusEnum { IN_PROGRESS, WAITING, DONE }
// Stored as: 0, 1, 2
```
**Problem:** if you ever add or reorder values, all existing DB data becomes wrong.

### `EnumType.STRING` (what you use — correct)
Stores the **name** as a string:
```java
// Stored as: "IN_PROGRESS", "WAITING", "DONE"
```
Safe to reorder, easy to read in the DB, and survives refactors.

In your project:
```java
// Phase.java
@Enumerated(EnumType.STRING)
private PhaseStatusEnum status;  // stored as "IN_PROGRESS", "WAITING", or "DONE"

// GenerateTournament.java
@Enumerated(EnumType.STRING)
GameType gameType;               // stored as e.g. "PING_PONG", "POOL"
```

---

## 6. What Does JWT Stand For?

**JSON Web Token**

A JWT is a **self-contained, signed token** that proves who you are. It's a string with 3 parts separated by dots:

```
eyJhbGciOiJIUzI1NiJ9   ← Header (algorithm used)
.
eyJzdWIiOiJqb2huIiwic2NvcGVzIjpbIlJPTEVfQURNSU4iXX0   ← Payload (your data)
.
SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c   ← Signature (proves it wasn't tampered with)
```

The **payload** is just Base64-encoded JSON — anyone can decode and read it (it's not encrypted). The **signature** is what makes it trustworthy — it's created with a secret key that only the server knows.

### How it works in your project

```
1. User POSTs to /login with {username, password}
       ↓
2. AuthenticationManager verifies credentials against DB (BCrypt check)
       ↓
3. JwtTokenUtil.generateToken(user) creates a signed token
   - Claims: subject = username, scopes = [ROLE_ADMIN]
   - Signed with HS256 + SIGNING_KEY
   - Expires in 5 hours
       ↓
4. Token is returned to the frontend (Angular stores it)
       ↓
5. Every subsequent request includes:
   Authorization: Bearer eyJhbGciOiJIUzI1NiJ9...
       ↓
6. JwtTokenFilter intercepts the request (OncePerRequestFilter)
   - Extracts token from Authorization header
   - Calls JwtTokenUtil.validateToken() — checks signature + expiry
   - Loads user from DB, sets authentication in SecurityContextHolder
       ↓
7. Request proceeds to the controller
```

---

## 7. JWT vs Basic Authentication

### Basic Authentication
Every request sends the username and password encoded in Base64:
```
Authorization: Basic am9objpwYXNzd29yZA==
// which is just: john:password encoded in base64 (NOT encrypted)
```

| Problem | Details |
|---|---|
| Password sent every request | If any request is intercepted, attacker has your password forever |
| Server must verify every time | Every request hits the DB to check credentials |
| No expiry | Credentials are valid until password changes |
| Can't "log out" | Nothing to invalidate |
| Stateful on client | Client must store and re-send credentials constantly |

### JWT Authentication

| Advantage | Details |
|---|---|
| **Password sent once** | Only at `/login` — never again |
| **Stateless** | Server doesn't need to store sessions. It just verifies the signature. |
| **Expiry built-in** | Your token expires in 5 hours (`ACCESS_TOKEN_VALIDITY_SECONDS`) — limited blast radius if stolen |
| **Carries claims** | The token itself contains user info (`username`, `ROLE_ADMIN`) — no DB lookup needed on every request (though your filter does do one lookup to be safe) |
| **Standard** | Works across services, microservices, mobile apps — any HTTP client |

### Summary

```
Basic Auth:   client ──[username:password every request]──→ server checks DB every time
JWT:          client ──[POST /login once]──→ server returns token
              client ──[token on every request]──→ server verifies signature (fast, no DB needed)
```

> In your project the JWT signing key is a plain hardcoded string in `JwtTokenUtil.java`.
> For production this should come from an environment variable or secrets manager.
> 

### 8. What is MapStruct?
1. Add the dependency to Back-End/pom.xml:

 <dependency>
     <groupId>org.mapstruct</groupId>
     <artifactId>mapstruct</artifactId>
     <version>1.6.3</version>
 </dependency>
 <dependency>
     <groupId>org.mapstruct</groupId>
     <artifactId>mapstruct-processor</artifactId>
     <version>1.6.3</version>
     <scope>provided</scope>
 </dependency>

-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------

2. Your records (DTOs):

public record CreateTournamentRequest(@NotBlank String name, @Min(2) int teamCount) {}
public record TournamentResponse(Long id, String name, int teamCount) {}

-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------

3. The Mapper interface:

@Mapper(componentModel = "spring")  // makes it a Spring bean
public interface TournamentMapper {

     Tournament toEntity(CreateTournamentRequest request);
 
     TournamentResponse toResponse(Tournament tournament);
 
     List<TournamentResponse> toResponseList(List<Tournament> tournaments);
}

MapStruct reads the field names at compile time and generates the implementation automatically.

-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------

4. Use it in your Service:

@Service
public class TournamentService {

     private final TournamentRepository repository;
     private final TournamentMapper mapper;  // injected like any Spring bean
 
     public TournamentService(TournamentRepository repository, TournamentMapper mapper) {
         this.repository = repository;
         this.mapper = mapper;
     }
 
     @Transactional
     public TournamentResponse create(CreateTournamentRequest request) {
         Tournament saved = repository.save(mapper.toEntity(request));
         return mapper.toResponse(saved);
     }
}

-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------

What MapStruct generates behind the scenes (you never write this):

// Auto-generated at compile time in target/
@Component
public class TournamentMapperImpl implements TournamentMapper {

     public Tournament toEntity(CreateTournamentRequest request) {
         Tournament tournament = new Tournament();
         tournament.setName(request.name());
         tournament.setTeamCount(request.teamCount());
         return tournament;
     }
 
     public TournamentResponse toResponse(Tournament tournament) {
         return new TournamentResponse(tournament.getId(), tournament.getName(), tournament.getTeamCount());
     }
}

-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------

When field names differ, you tell MapStruct explicitly:

@Mapping(source = "userName", target = "username")
UserResponse toResponse(User user);

MapStruct is essentially compile-time safety — if a field doesn't exist, your build fails, unlike reflection-based mappers (ModelMapper) that fail at runtime.
