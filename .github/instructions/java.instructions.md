---
applyTo: "**/*.java"
---

# Java Best Practices

## General Principles

- Target **Java 17** language features — this is the project's baseline.
- Follow **SOLID** principles: single responsibility, open/closed, Liskov substitution, interface segregation, dependency inversion.
- Prefer **composition over inheritance** — use interfaces and delegation.
- Write **small, focused methods** (≤ 20 lines ideally). Extract logic into well-named private methods.
- Fail fast: validate preconditions early and throw meaningful exceptions.

## Modern Java Features (use them)

- **Records** for immutable data carriers (DTOs, value objects):
  ```java
  public record TournamentResponse(Long id, String name, int teamCount) {}
  ```
- **Sealed classes/interfaces** to restrict type hierarchies where applicable.
- **Pattern matching for instanceof**:
  ```java
  if (obj instanceof Tournament t) { ... }
  ```
- **Text blocks** for multi-line strings (SQL, JSON templates):
  ```java
  String query = """
      SELECT t FROM Tournament t
      WHERE t.status = :status
      """;
  ```
- **Switch expressions** with pattern matching when appropriate:
  ```java
  return switch (status) {
      case ACTIVE -> "In Progress";
      case FINISHED -> "Completed";
      default -> "Unknown";
  };
  ```
- **`var`** for local variables when the type is obvious from the right-hand side:
  ```java
  var tournaments = tournamentService.getAll(); // clearly a List<Tournament>
  ```

## Naming Conventions

| Element         | Convention                 | Example                       |
|-----------------|---------------------------|-------------------------------|
| Class           | PascalCase, noun           | `TournamentService`           |
| Interface       | PascalCase, adjective/noun | `Scoreable`, `MatchResolver`  |
| Method          | camelCase, verb            | `calculateScore`, `findById`  |
| Variable        | camelCase, meaningful      | `activeMatches`               |
| Constant        | UPPER_SNAKE_CASE           | `MAX_TEAM_SIZE`               |
| Package         | lowercase, dot-separated   | `com.ctw.ffn131330.tournament`|
| Enum value      | UPPER_SNAKE_CASE           | `IN_PROGRESS`                 |
| Generic type    | Single uppercase letter    | `<T>`, `<E>`                  |

- Avoid abbreviations except widely known ones (`id`, `dto`, `url`, `http`).
- Boolean methods/variables: prefix with `is`, `has`, `can`, `should`.

## Null Safety

- **Never return `null`** from methods — use `Optional<T>` for values that may be absent.
- Use `Optional` only as a return type, never as a method parameter or field.
- Use `@NonNull` / `@Nullable` annotations (from `org.springframework.lang`) to document intent.
- Prefer `Objects.requireNonNull(param, "message")` for mandatory constructor/method params.

## Collections & Streams

- Prefer **immutable collections** (`List.of()`, `Map.of()`, `Collections.unmodifiableList()`).
- Use **Streams** for transformations and filtering; prefer `for` loops for side-effect-heavy logic.
- Avoid deeply nested streams — extract intermediate steps into variables or methods.

## Exception Handling

- Create **domain-specific exceptions** extending `RuntimeException` for business rules.
- Include contextual information in exception messages:
  ```java
  throw new EntityNotFoundException("Tournament not found with id: " + id);
  ```
- Never catch `Exception` or `Throwable` broadly — catch the most specific exception.
- Never swallow exceptions silently (empty catch blocks).
- Use try-with-resources for `AutoCloseable` resources.
- Do not use exceptions for flow control.

## Immutability & Thread Safety

- Prefer **immutable objects** — `final` fields, no setters, builder pattern for complex construction.
- Mark fields `final` wherever possible.
- Mark classes `final` if they are not designed for extension.
- Mark utility classes with a private constructor.

## Testing

- Name tests descriptively: `shouldReturnTournament_whenIdExists`.
- Use **AAA pattern**: Arrange → Act → Assert.
- One logical assertion per test (multiple physical asserts on the same object are fine).
- Use `@DisplayName` for human-readable test descriptions.
- Prefer `AssertJ` assertions over JUnit's built-in assertions.

## Code Organization

- One public class per file.
- Order class members: static fields → instance fields → constructors → public methods → private methods.
- Keep classes focused — if a class has more than ~200 lines, consider splitting it.
- Use **packages by feature**, not by layer (this project already follows `tournament`, `user`, `match`, etc.).

