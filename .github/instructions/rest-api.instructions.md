---
applyTo: "**/*Controller.java"
---

# REST API Best Practices

## URL Design

- Use **nouns**, not verbs, in endpoint paths. The HTTP method already conveys the action.
  - ✅ `GET /tournaments` · `POST /tournaments` · `DELETE /tournaments/{id}`
  - ❌ `GET /getAll` · `POST /create` · `DELETE /deleteById/{id}`
- Use **plural nouns** for collection resources: `/tournaments`, `/users`, `/matches`.
- Use **kebab-case** for multi-word segments: `/score-stats`, not `/scoreStats`.
- Express hierarchy through nesting: `/tournaments/{tournamentId}/matches`.
- Keep URLs ≤ 3 levels deep. Beyond that, consider top-level resources with query filters.

## HTTP Methods & Semantics

| Method  | Purpose              | Idempotent | Request Body | Success Status |
|---------|----------------------|------------|--------------|----------------|
| GET     | Read resource(s)     | Yes        | No           | 200            |
| POST    | Create resource      | No         | Yes          | 201            |
| PUT     | Full replace         | Yes        | Yes          | 200            |
| PATCH   | Partial update       | No*        | Yes          | 200            |
| DELETE  | Remove resource      | Yes        | No           | 204            |

- Return `201 Created` with a `Location` header for POST that creates a resource.
- Return `204 No Content` for DELETE with no response body.
- Use `ResponseEntity<T>` to control HTTP status codes explicitly.

## Request & Response

- Accept and return **JSON** (`application/json`) exclusively.
- Use DTOs (Data Transfer Objects) for request and response payloads — never expose JPA entities directly.
  - Prefer Java **records** for immutable DTOs: `public record TournamentResponse(Long id, String name) {}`.
- Validate all incoming DTOs with Bean Validation (`@Valid`, `@NotNull`, `@Size`, etc.).
- Use wrapper response objects for collections when you need metadata:
  ```java
  public record PagedResponse<T>(List<T> content, int page, int size, long totalElements) {}
  ```

## Pagination, Filtering & Sorting

- Support pagination on all list endpoints using query params: `?page=0&size=20`.
- Accept `Spring Data Pageable` directly in controller methods.
- Support sorting: `?sort=createdAt,desc`.
- Return pagination metadata in the response body (totalElements, totalPages, currentPage).

## Error Handling

- Return a **consistent error body** across all endpoints:
  ```json
  {
    "timestamp": "2026-04-11T13:00:00Z",
    "status": 404,
    "error": "Not Found",
    "message": "Tournament with id 42 not found",
    "path": "/api/tournaments/42"
  }
  ```
- Use `@RestControllerAdvice` (not `@ControllerAdvice` + `@ResponseBody`) for global exception handling.
- Map domain exceptions to appropriate HTTP statuses:
  - `404 Not Found` — resource does not exist.
  - `400 Bad Request` — validation failure or malformed input.
  - `409 Conflict` — duplicate or state conflict.
  - `403 Forbidden` — authenticated but not authorized.
  - `401 Unauthorized` — missing or invalid authentication.
  - `500 Internal Server Error` — unexpected server-side failure (never leak stack traces).
- Never return `200 OK` with an error in the body.

## Versioning

- If API versioning is needed, use URL prefix: `/api/v1/tournaments`.
- Apply a base `@RequestMapping("/api/v1")` on controllers or via a shared constant.

[//]: # (## Interesting ----> HATEOAS & Discoverability &#40;optional but encouraged&#41;)

[//]: # ()
[//]: # (- For public APIs, consider Spring HATEOAS to add `_links` to responses.)

## Security

- Protect endpoints with Spring Security — use method-level `@PreAuthorize` or `@Secured`.
- Never trust client-supplied IDs for authorization; always validate ownership server-side.
- Do not expose internal error details (stack traces, SQL errors) in production responses.
- Use HTTPS in production.

## Documentation

- Document REST APIs with **SpringDoc OpenAPI** (`@Operation`, `@ApiResponse`, `@Schema`).
- Keep OpenAPI annotations close to the controller methods they describe.
