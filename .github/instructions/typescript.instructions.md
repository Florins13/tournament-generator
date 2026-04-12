---
applyTo: "front-end/**/*.ts"
---

# TypeScript Best Practices (TypeScript 5.x)

## General Principles

- Target **TypeScript 5.x** with strict mode enabled.
- Enable and respect **all strict flags** (`"strict": true` in tsconfig.json).
- Write code that is self-documenting — prefer clear names over comments.
- Keep functions small and focused (≤ 20 lines). Extract complex logic into well-named helpers.

## Type System

### Always Type Explicitly Where It Matters

- **Always** type function parameters and return types:
  ```typescript
  // ✅ Explicit
  function calculateScore(matchId: number): Observable<number> { ... }

  // ❌ Implicit — callers cannot see the contract
  function calculateScore(matchId) { ... }
  ```
- Use **type inference** for local variables when the type is obvious:
  ```typescript
  const name = 'Tournament A';          // ✅ string is obvious
  const matches: GenericMatch[] = [];    // ✅ explicit when empty array
  ```

### Prefer Interfaces Over Type Aliases for Object Shapes

```typescript
// ✅ Interface — extendable, mergeable, clear intent
export interface Tournament {
  id: number;
  gameType: string;
  phases: Phase[];
}

// ❌ Type alias for simple object shapes
export type Tournament = { id: number; gameType: string; };
```

Use type aliases for unions, intersections, and mapped types:
```typescript
type GameType = 'SINGLE_ELIMINATION' | 'DOUBLE_ELIMINATION' | 'ROUND_ROBIN';
type TournamentState = Loading | Success | Error;
```

### Use Discriminated Unions for State

```typescript
interface Loading  { status: 'loading'; }
interface Success  { status: 'success'; data: Tournament[]; }
interface Error    { status: 'error'; message: string; }

type TournamentState = Loading | Success | Error;
```

### Enums & Constants

- Prefer **string literal unions** or **const objects** over plain `enum`:
  ```typescript
  // ✅ String literal union — no runtime overhead
  type GameType = 'SINGLE_ELIMINATION' | 'DOUBLE_ELIMINATION' | 'ROUND_ROBIN';

  // ✅ Const object when you need runtime values
  const GameType = {
    SINGLE_ELIMINATION: 'SINGLE_ELIMINATION',
    ROUND_ROBIN: 'ROUND_ROBIN',
  } as const;
  type GameType = typeof GameType[keyof typeof GameType];
  ```

### Using `satisfies` for Type Validation

- Use `satisfies` to validate a value matches a type while preserving the narrower inferred type:
  ```typescript
  const config = {
    apiUrl: 'http://localhost:8200',
    timeout: 5000,
  } satisfies Record<string, string | number>;
  // config.apiUrl is still inferred as string (not string | number)
  ```

## Null Safety

- **Never** use `any` — use `unknown` if the type is truly unknown, then narrow with type guards.
- Avoid `null` and `undefined` ambiguity — pick one and be consistent. Prefer `undefined`.
- Use **optional chaining** (`?.`) and **nullish coalescing** (`??`):
  ```typescript
  const playerName = match.playerOne ?? 'TBD';
  const phase = tournament?.phases?.[0];
  ```
- Use **non-null assertion** (`!`) sparingly and only when you are certain the value exists (e.g., Angular `input.required()`).

## Naming Conventions

| Element            | Convention            | Example                            |
|--------------------|-----------------------|------------------------------------|
| Interface          | PascalCase, noun      | `Tournament`, `GenericMatch`       |
| Class              | PascalCase, noun      | `ViewService`, `AuthGuard`         |
| Function / method  | camelCase, verb       | `getTournaments`, `validateToken`  |
| Variable           | camelCase             | `matchCount`, `isLoggedIn`         |
| Constant           | UPPER_SNAKE_CASE      | `MAX_PLAYERS`, `API_URL`           |
| Signal             | camelCase (no suffix) | `tournaments`, `selectedUser`      |
| Observable         | suffixed with `$`     | `tournaments$`, `user$`            |
| File name          | kebab-case            | `match-box.component.ts`           |
| Interface file     | kebab-case `.model.ts`| `tournament.model.ts`              |

- Boolean variables/properties: prefix with `is`, `has`, `can`, `should`.
- Observable variables: suffix with `$`. Signal variables: **no suffix** (they read like regular properties).

## Functions

- Prefer **arrow functions** for callbacks and short inline functions:
  ```typescript
  const names = players.map(p => p.name);
  ```
- Use **named functions** for top-level and exported functions (better stack traces).
- Avoid side effects in pure transformation functions.
- Use **default parameters** instead of `||` fallbacks:
  ```typescript
  // ✅
  function getMatches(page: number = 1): Observable<Match[]> { ... }

  // ❌
  function getMatches(page?: number) { page = page || 1; ... }
  ```

## Collections & Iteration

- Prefer **immutable patterns** — use `map`, `filter`, `reduce` over mutating loops.
- Use **spread** (`...`) to create new arrays/objects instead of mutating:
  ```typescript
  const updated = { ...tournament, name: 'New Name' };
  const withNew = [...matches, newMatch];
  ```
- Use `readonly` for arrays/properties that should not be mutated:
  ```typescript
  interface Tournament {
    readonly id: number;
    readonly phases: readonly Phase[];
  }
  ```

## Imports & Modules

- Use **barrel exports** (`index.ts`) for feature directories to simplify imports.
- Order imports: Angular → third-party → project-local, separated by blank lines:
  ```typescript
  import { Component, inject, signal, computed } from '@angular/core';
  import { Observable } from 'rxjs';

  import { Tournament } from '../models/tournament.model';
  import { ViewService } from '../services/view.service';
  ```
- Avoid circular imports — if A imports B and B imports A, extract the shared type into a third file.

## Error Handling

- Use `try/catch` sparingly — prefer RxJS `catchError` for Observable streams.
- Always type caught errors as `unknown`, then narrow:
  ```typescript
  try { ... } catch (error: unknown) {
    if (error instanceof HttpErrorResponse) { ... }
  }
  ```
- Never silently swallow errors — log or rethrow with context.

## Code Organization

- One class/interface per file (exception: small related types can share a file).
- Keep files under 200 lines — split if larger.
- Export only what consumers need — keep internal helpers private or unexported.
- Use `readonly` for class properties that should not change after construction.
