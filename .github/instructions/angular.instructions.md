---
applyTo: "front-end/**/*.ts"
---

# Angular Best Practices (Angular 19+)

## Project Stack

This project uses:
- **Angular 19+** with **TypeScript 5.x**
- **Standalone components** (no NgModules)
- **Signals** for reactive state management
- **Angular Material** for UI components
- **RxJS 7** where needed (prefer signals for new code)
- **SASS** (indented syntax) for styling
- **Jasmine + Karma** for testing
- **JWT authentication** with localStorage + functional HttpInterceptor

## Standalone Components (No NgModules)

- **Always use standalone components** — NgModules are legacy.
- Do **NOT** set `standalone: true` in decorators — it is the default in Angular 19+.
- Import dependencies directly in the component decorator:
  ```typescript
  @Component({
    selector: 'app-view',
    templateUrl: './view.component.html',
    styleUrl: './view.component.sass',
    imports: [MatchBoxComponent, PhaseComponent],
    changeDetection: ChangeDetectionStrategy.OnPush,
  })
  export class ViewComponent { }
  ```
- Bootstrap the application with `bootstrapApplication` and functional providers:
  ```typescript
  // main.ts
  bootstrapApplication(AppComponent, {
    providers: [
      provideRouter(routes),
      provideHttpClient(withInterceptors([authInterceptor])),
      provideAnimations(),
    ],
  });
  ```

## Component Architecture

### Smart vs Presentational Components

- **Smart (container) components** — fetch data via `inject()`, manage state with signals.
- **Presentational (dumb) components** — receive data via `input()`, emit via `output()`. No service injection.

### Modern Component APIs

- Use `input()` and `output()` functions — **not** `@Input()` / `@Output()` decorators:
  ```typescript
  // ✅ Modern signal-based inputs and outputs
  export class MatchBoxComponent {
    game = input.required<GenericMatch>();
    scoreUpdated = output<GenericMatch>();
  }

  // ❌ Legacy decorators
  export class MatchBoxComponent {
    @Input() game!: GenericMatch;
    @Output() scoreUpdated = new EventEmitter<GenericMatch>();
  }
  ```
- Use `computed()` for derived state — never compute values in templates:
  ```typescript
  export class PhaseComponent {
    phase = input.required<Phase>();
    completedMatches = computed(() =>
      this.phase().matches.filter(m => m.complete).length
    );
  }
  ```
- Always set `changeDetection: ChangeDetectionStrategy.OnPush`.
- Prefer inline templates for small components (< 10 lines of HTML).
- Keep component `.ts` files under 100 lines. Extract logic into services.
- One component per file. One feature per directory.
- Do **NOT** use `@HostBinding` or `@HostListener` — use the `host` property in the decorator instead:
  ```typescript
  @Component({
    selector: 'app-match-box',
    host: {
      '[class.complete]': 'game().complete',
      '(click)': 'onSelect()',
    },
  })
  ```

## Signals & State Management

- Use **signals** for local component state — prefer over BehaviorSubject/Observable for new code:
  ```typescript
  export class ViewComponent {
    private tournamentService = inject(TournamentService);

    tournaments = signal<Tournament[]>([]);
    selectedTournament = signal<Tournament | null>(null);
    tournamentCount = computed(() => this.tournaments().length);
  }
  ```
- Use `computed()` for derived state — it auto-tracks dependencies.
- Use `linkedSignal()` for state that depends on other state but can also be set manually:
  ```typescript
  shippingOptions = signal<ShippingMethod[]>([]);
  selectedOption = linkedSignal(() => this.shippingOptions()[0]);
  ```
- Use `effect()` sparingly — only for side effects (logging, localStorage sync). Not for state derivation.
- Do **NOT** use `mutate` on signals — use `update()` or `set()`.

## Services & Dependency Injection

- Use the **`inject()` function** — not constructor injection:
  ```typescript
  // ✅ Modern inject function
  export class ViewComponent {
    private store = inject(StoreService);
    private router = inject(Router);
  }

  // ❌ Legacy constructor injection
  export class ViewComponent {
    constructor(private store: StoreService, private router: Router) {}
  }
  ```
- Annotate services with `@Injectable({ providedIn: 'root' })` for tree-shakable singletons.
- Keep services focused: one service per API domain (`TournamentService`, `AuthService`).
- Services own HTTP calls and business logic — components should not use `HttpClient` directly.

## HTTP & API Communication

### httpResource (Preferred for GET Requests)

- Use `httpResource` for reactive data fetching — it returns signals automatically:
  ```typescript
  export class UserDetailComponent {
    userId = input.required<string>();

    user = httpResource<User>(() => `/api/v1/users/${this.userId()}`);
  }
  ```
  ```html
  @if (user.hasValue()) {
    <user-details [user]="user.value()" />
  } @else if (user.error()) {
    <div>Could not load user</div>
  } @else if (user.isLoading()) {
    <div>Loading...</div>
  }
  ```
- `httpResource` auto-cancels pending requests when signals change.
- Use `httpResource` for **reads only** (GET). For mutations (POST, PUT, DELETE), use `HttpClient` directly.

### HttpClient (For Mutations)

- Centralise the base URL in `environment.ts`.
- Always type HTTP responses:
  ```typescript
  this.http.post<Tournament>(`${this.apiUrl}/tournaments`, request);
  ```
- Handle errors with RxJS `catchError`:
  ```typescript
  createTournament(request: CreateTournament): Observable<Tournament> {
    return this.http.post<Tournament>(this.url, request).pipe(
      catchError(error => {
        console.error('Failed to create tournament', error);
        return throwError(() => error);
      })
    );
  }
  ```

### Interceptors (Functional)

- Use **functional interceptors** — not class-based `HttpInterceptor`:
  ```typescript
  // ✅ Functional interceptor
  export const authInterceptor: HttpInterceptorFn = (req, next) => {
    const token = localStorage.getItem('authenticationData');
    if (token) {
      req = req.clone({
        setHeaders: { Authorization: `Bearer ${token}` },
      });
    }
    return next(req);
  };

  // Register in bootstrapApplication
  provideHttpClient(withInterceptors([authInterceptor]));
  ```

## Templates — Modern Control Flow

- Use **native control flow** (`@if`, `@for`, `@switch`) — not `*ngIf`, `*ngFor`, `*ngSwitch`:
  ```html
  <!-- ✅ Modern control flow -->
  @if (tournaments(); as list) {
    @for (t of list; track t.id) {
      <app-tournament-card [tournament]="t" />
    } @empty {
      <p>No tournaments found.</p>
    }
  } @else {
    <p>Loading...</p>
  }

  <!-- ❌ Legacy structural directives -->
  <div *ngIf="tournaments$ | async as list">
    <div *ngFor="let t of list; trackBy: trackById">...</div>
  </div>
  ```
- `@for` **requires** a `track` expression — use the item's unique identifier.
- Use `@defer` for lazy loading heavy sections:
  ```html
  @defer (on viewport) {
    <app-heavy-chart [data]="chartData()" />
  } @placeholder {
    <p>Chart will load when scrolled into view</p>
  }
  ```
- Do **NOT** use `ngClass` — use `class` bindings instead:
  ```html
  <div [class.active]="isActive()" [class.complete]="match().complete">
  ```
- Do **NOT** use `ngStyle` — use `style` bindings instead:
  ```html
  <div [style.width.%]="progress()">
  ```

## Forms

- Use **Reactive Forms** — avoid Template-driven Forms for anything non-trivial.
- Use **typed `FormBuilder`** (never `UntypedFormBuilder`):
  ```typescript
  private fb = inject(FormBuilder);

  form = this.fb.group({
    name: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
  });
  ```
- Extract custom validators into standalone functions:
  ```typescript
  export function confirmedValidator(controlName: string, matchingControlName: string): ValidatorFn {
    return (group: AbstractControl): ValidationErrors | null => { ... };
  }
  ```
- Display validation errors next to form fields — use a helper method or directive for consistency.

## Routing

- Use **functional guards** — not class-based `CanActivate`:
  ```typescript
  // ✅ Functional guard
  export const authGuard: CanActivateFn = (route, state) => {
    const router = inject(Router);
    const token = localStorage.getItem('authenticationData');

    if (token && !isTokenExpired(token)) {
      return true;
    }
    return router.createUrlTree(['/login']);
  };

  // In routes
  { path: 'home', component: HomeComponent, canActivate: [authGuard] }
  ```
- Use **lazy loading** with `loadComponent` for standalone components:
  ```typescript
  {
    path: 'tournaments',
    loadComponent: () => import('./view/view.component').then(c => c.ViewComponent),
    canActivate: [authGuard],
  }
  ```
- Define route constants — avoid magic strings scattered across components.
- Use `ActivatedRoute` and signal-based `input()` for route params (Angular 19+ supports route params as inputs).

## Images

- Use `NgOptimizedImage` for all static images:
  ```typescript
  import { NgOptimizedImage } from '@angular/common';

  @Component({
    imports: [NgOptimizedImage],
    template: `<img ngSrc="/assets/logo.png" width="200" height="100" />`,
  })
  ```
- `NgOptimizedImage` does **not** work for inline base64 images.

## Authentication

- Store JWT tokens in `localStorage`.
- Validate token expiration in the `authGuard` before allowing navigation.
- Attach tokens via functional `authInterceptor`.
- **Never** store sensitive data (passwords, secrets) in localStorage or component state.
- On 401 responses, redirect to login and clear stored tokens.

## Error Handling

- Implement a global error interceptor for consistent HTTP error handling.
- Show user-friendly error messages — never display raw server errors or stack traces.
- Log errors to the console in development, to a logging service in production.
- Use `catchError` in service methods to provide fallback values or rethrow with context.

## Performance

- Use `ChangeDetectionStrategy.OnPush` on all components.
- Use `@for` with `track` to prevent unnecessary DOM re-renders.
- Use `computed()` for derived values — avoid function calls in templates.
- Lazy-load routes with `loadComponent` / `loadChildren`.
- Use `@defer` to lazy-load heavy sections below the fold.
- Use `httpResource` — it auto-cancels stale requests.

## File & Directory Structure

Follow feature-based organization:

```
src/app/
├── feature-name/
│   ├── feature-name.component.ts
│   ├── feature-name.component.html
│   ├── feature-name.component.sass
│   ├── feature-name.component.spec.ts
│   ├── services/
│   │   └── feature-name.service.ts
│   └── models/
│       └── feature-name.model.ts
├── auth/                          // Functional guards, interceptors
├── shared/                        // Reusable pipes, directives, components
│   ├── models/                    // Shared interfaces/types
│   ├── pipes/
│   └── components/
```

- Place shared interfaces and models in a `shared/models/` directory — avoid duplicating types across features.
- Co-locate component tests (`.spec.ts`) next to their source files.

## Testing

- Use `provideHttpClient` + `provideHttpClientTesting` (not `HttpClientTestingModule`):
  ```typescript
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
  });
  ```
- Test components with `ComponentFixture` — verify template bindings and user interactions.
- Mock services in component tests — do not make real HTTP calls.
- Test guards and interceptors independently.
- Use descriptive `describe` / `it` blocks:
  ```typescript
  describe('ViewComponent', () => {
    it('should display tournament list when data is available', () => { ... });
    it('should show empty state when no tournaments exist', () => { ... });
  });
  ```
