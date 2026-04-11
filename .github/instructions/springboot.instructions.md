---
applyTo: "Back-End/**/*.java"
---

# Spring Boot Best Practices

## Project Stack

This project uses:
- **Spring Boot 4.0.5** with **Java 17**
- **Spring Data JPA** with MySQL (production) and H2 (testing)
- **Spring Security** with JWT authentication (jjwt 0.13.x)
- **Spring Validation** (Bean Validation / Jakarta)
- **Spring Actuator** for monitoring
- **Maven** for build management

## Dependency Injection

- Always use **constructor injection** — never field injection (`@Autowired` on fields).
  ```java
  // ✅ Correct
  private final TournamentRepository repository;
  public TournamentService(TournamentRepository repository) {
      this.repository = repository;
  }

  // ❌ Avoid
  @Autowired
  private TournamentRepository repository;
  ```
- Mark injected fields as `final`.
- If a class has a single constructor, `@Autowired` is not needed (Spring auto-detects it).
- For optional dependencies, use `ObjectProvider<T>` or `@Lazy`.

## Layered Architecture

Follow the standard layered pattern per feature package:

```
com.ctw.ffn131330.tournament/
├── Tournament.java              // Entity
├── TournamentRepository.java    // Data access
├── TournamentService.java       // Business logic
├── TournamentController.java    // REST endpoints
├── payload/
│   ├── CreateTournamentRequest.java  // Input DTO
│   └── TournamentResponse.java       // Output DTO
```

- **Controller** → thin, delegates to Service. No business logic. Returns `ResponseEntity`.
- **Service** → contains business logic. Annotated `@Service`. Transaction boundaries live here.
- **Repository** → extends `JpaRepository` or project's `BaseRepository`. Only data access.
- **Entity** → JPA model. Never exposed directly in API responses — map to DTOs.

## Entity Design

- Extend `BaseEntity` for common `id` handling.
- Use Jakarta Persistence annotations (`jakarta.persistence.*`).
- Always specify `@Table(name = "...")` explicitly.
- Use `@Enumerated(EnumType.STRING)` for enums — never `ORDINAL`.
- Define relationships carefully:
  - Default `FetchType.LAZY` for `@OneToMany` and `@ManyToMany`.
  - Use `@ManyToOne(fetch = FetchType.LAZY)` explicitly.
  - Always specify `mappedBy` on the non-owning side.
- Add Bean Validation annotations (`@NotNull`, `@Size`, `@Email`) on entity fields.
- Override `equals()` and `hashCode()` based on the business key or entity ID — not on all fields.

## DTOs and Mapping

- Use Java **records** for DTOs:
  ```java
  public record CreateTournamentRequest(
      @NotBlank String name,
      @Min(2) int teamCount
  ) {}
  ```
- Map between entities and DTOs in the **Service** layer (or a dedicated mapper class).
- Never pass JPA entities to or from the Controller layer.

## Repository Layer

- Extend `JpaRepository<T, Long>` (or project's `BaseRepository<T>`).
- Use **derived query methods** for simple queries:
  ```java
  List<Tournament> findByStatus(PhaseStatusEnum status);
  Optional<User> findByEmail(String email);
  ```
- Use `@Query` with JPQL for complex queries.
- Return `Optional<T>` for single-entity lookups.
- Use `Page<T>` and `Pageable` for paginated queries.

## Service Layer

- Annotate with `@Service`.
- Use `@Transactional` on methods that modify data (or at class level for read-heavy services with `@Transactional(readOnly = true)`).
- Throw **domain-specific exceptions** (not generic `RuntimeException`):
  ```java
  throw new EntityNotFoundException("Tournament not found with id: " + id);
  ```
- Keep services focused — one service per aggregate root.

## Controller Layer

- Annotate with `@RestController` and `@RequestMapping("/api/v1/{resource}")`.
- Use proper HTTP method annotations: `@GetMapping`, `@PostMapping`, `@PutMapping`, `@PatchMapping`, `@DeleteMapping`.
- Validate request bodies with `@Valid`:
  ```java
  @PostMapping
  public ResponseEntity<TournamentResponse> create(@Valid @RequestBody CreateTournamentRequest request) {
      var tournament = tournamentService.create(request);
      return ResponseEntity.status(HttpStatus.CREATED).body(tournament);
  }
  ```
- Return `ResponseEntity<T>` to control HTTP status codes.
- Use `@PathVariable` for resource identifiers, `@RequestParam` for filters/pagination.
- Keep controller methods ≤ 5 lines — delegate everything to the service.

## Exception Handling

- Use `@RestControllerAdvice` for global exception handling.
- Map specific exceptions to HTTP statuses with `@ExceptionHandler`:
  ```java
  @RestControllerAdvice
  public class GlobalExceptionHandler {

      @ExceptionHandler(EntityNotFoundException.class)
      public ResponseEntity<ErrorResponse> handleNotFound(EntityNotFoundException ex, HttpServletRequest req) {
          var error = new ErrorResponse(HttpStatus.NOT_FOUND, ex.getMessage(), req.getRequestURI());
          return ResponseEntity.status(HttpStatus.NOT_FOUND).body(error);
      }

      @ExceptionHandler(MethodArgumentNotValidException.class)
      public ResponseEntity<ErrorResponse> handleValidation(MethodArgumentNotValidException ex, HttpServletRequest req) {
          var message = ex.getBindingResult().getFieldErrors().stream()
              .map(e -> e.getField() + ": " + e.getDefaultMessage())
              .collect(Collectors.joining(", "));
          var error = new ErrorResponse(HttpStatus.BAD_REQUEST, message, req.getRequestURI());
          return ResponseEntity.badRequest().body(error);
      }
  }
  ```
- Use `ProblemDetail` (RFC 7807) from Spring 4.x for standardized error responses when possible.


## Testing

- **Unit tests**: test services with mocked repositories using `@ExtendWith(MockitoExtension.class)`.
- **Integration tests**: use `@SpringBootTest` with `@AutoConfigureMockMvc`.
  - Use `@Transactional` on integration tests to auto-rollback database changes.
- **Repository tests**: use `@DataJpaTest` for JPA slice tests.
- **Controller tests**: use `@WebMvcTest(TournamentController.class)` for web slice tests.
- Use `@WithMockUser` or custom security test annotations for secured endpoint tests.
- Test with H2 in-memory database for speed.
- Name test classes: `{Class}Test` (unit) or `{Class}IntegrationTest` (integration).

## Actuator & Monitoring

- Expose health and info endpoints: `/actuator/health`, `/actuator/info`.
- Add custom health indicators for external dependencies (database connectivity, etc.).

## Performance

- Use `@Transactional(readOnly = true)` for read-only service methods.
- Beware of **N+1 queries** — use `@EntityGraph` or `JOIN FETCH` in JPQL.
- Use pagination for all list endpoints — never return unbounded collections.
- Enable Spring Cache (`@Cacheable`) for frequently read, rarely changed data.
