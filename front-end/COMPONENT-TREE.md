# Component tree and state ownership

> Preview with VS Code's Markdown preview (Mermaid needs the
> "Markdown Preview Mermaid Support" extension) or on GitHub, which renders Mermaid natively.

## 1. The tree when you are on `/home/view`

```mermaid
flowchart TD
    main["main.tsx<br/>createRoot().render()"] --> SM["&lt;StrictMode&gt;"]
    SM --> RP["&lt;RouterProvider router&gt;<br/><i>owns: current URL / matched routes</i>"]
    RP --> HL["HomeLayout<br/>(route /home, guarded by authMiddleware)"]
    HL --> NAV["Nav"]
    HL --> HDR["Header"]
    HL --> TP["TournamentsProvider<br/><b>STATE: tournaments (Promise)</b><br/>exposes: refresh(), save()"]
    TP --> OUT["&lt;Outlet/&gt;<br/>(renders the matched child route)"]

    OUT --> VP["ViewPage<br/>reads: refresh"]
    VP --> CL1["CommandLine"]
    VP --> AB1["AsyncBoundary"]
    AB1 --> EB1["ErrorBoundary<br/><b>STATE: error</b>"]
    EB1 --> SU1["Suspense<br/>(shows Loading while pending)"]
    SU1 --> TL["TournamentList<br/>reads: use(tournaments)<br/><b>STATE: openIndex</b>"]
    TL --> BR1["Bracket (read-only)"]
    BR1 --> PH1["Phase"] --> MB1["MatchBox"]

    TP -. "Context value<br/>{ tournaments, refresh, save }" .-> VP
    TP -. "Context value" .-> TL

    classDef state fill:#12391f,stroke:#00ff88,color:#fff;
    class TP,EB1,TL state;
```

## 2. The other two pages under the same Provider

```mermaid
flowchart TD
    TP["TournamentsProvider<br/><b>STATE: tournaments</b>"] --> OUT["&lt;Outlet/&gt;"]

    OUT -->|"/home/editTournament/:id"| EP["EditTournamentPage<br/>reads: useParams().id, refresh"]
    EP --> AB2["AsyncBoundary → ErrorBoundary → Suspense"]
    AB2 --> TE["TournamentEditor key={id}<br/>reads: use(tournaments), save<br/><b>STATE: draft, result, isPending</b>"]
    TE --> BR2["Bracket (editable)"] --> PH2["Phase"] --> MB2["MatchBox<br/>(no state: calls onChange)"]

    OUT -->|"/home/new-tournament"| NP["NewTournamentPage<br/>reads: refresh<br/><b>STATE: players, tournament, error, isPending</b><br/>REF: abortController"]
    NP --> BR3["Bracket (editable)"] --> PH3["Phase"] --> MB3["MatchBox"]

    MB2 -. "onChange(match) ↑" .-> TE
    TE -. "save(draft) ↑" .-> TP
    NP -. "refresh() ↑" .-> TP

    classDef state fill:#12391f,stroke:#00ff88,color:#fff;
    class TP,TE,NP state;
```

**Rule of thumb:** data flows **down** as props/context; changes flow **up** as callbacks.
Green boxes own state. Everything else only receives props and re-renders.

## 3. Who owns what

| State                             | Owner                                      | Who reads it                         | Who changes it                       |
| --------------------------------- | ------------------------------------------ | ------------------------------------ | ------------------------------------ |
| Current URL / route params        | `RouterProvider`                           | `HomeLayout`, `useParams()`          | `<Link>`, `navigate()`               |
| `tournaments` (Promise)           | `TournamentsProvider`                      | `TournamentList`, `TournamentEditor` | `refresh()`, `save()` via Context    |
| Error caught from a child         | `ErrorBoundary`                            | its `fallback`                       | a thrown error / `reset()`           |
| `openIndex` (accordion)           | `TournamentList`                           | itself                               | card buttons, PREV/NEXT              |
| `draft`, `result`                 | `TournamentEditor`                         | itself → `Bracket` as props          | `MatchBox.onChange` → `replaceMatch` |
| `players`, generated `tournament` | `NewTournamentPage`                        | itself → `Bracket` as props          | form submit, `MatchBox.onChange`     |
| Score inputs                      | **nobody local**: `MatchBox` is controlled | —                                    | parent through `onChange`            |

## 4. What happens when you click `[ SAVE_CHANGES ]`

```mermaid
sequenceDiagram
    participant MB as MatchBox
    participant TE as TournamentEditor
    participant TP as TournamentsProvider
    participant API as api/tournaments.ts
    participant TL as TournamentList (later, on /home/view)

    MB->>TE: onChange(updatedMatch)
    TE->>TE: setDraft(replaceMatch(draft, updatedMatch))  → re-render
    Note over TE: user clicks SAVE
    TE->>TP: store.save(draft)
    TP->>API: updateTournament(draft) (POST)
    API-->>TP: saved tournament
    TP->>TP: setTournaments(new promise with the list patched)
    TP-->>TE: resolves → setResult('saved')
    Note over TP,TL: Context value changed → every consumer re-renders
    TL->>TP: use(tournaments) → already contains the saved version
```

## 5. Reading order for the Step 10 code (top → bottom)

1. `src/api/tournaments.ts`: the HTTP functions (from Step 6). Nothing new.
2. `src/store/tournamentsContext.ts`: the **shape** of the store (`TournamentsStore`), the
   empty "socket" (`createContext`) and the `useTournaments()` hook.
3. `src/store/TournamentsProvider.tsx`: the **implementation**: the state, `refresh`, `save`,
   and `<TournamentsContext value={store}>`.
4. `src/layouts/HomeLayout/HomeLayout.tsx`: **where** the provider is placed (around `<Outlet/>`).
5. `src/components/ErrorBoundary/ErrorBoundary.tsx` → `components/Loading/Loading.tsx` →
   `components/AsyncBoundary/AsyncBoundary.tsx`: the loading/error wrapper.
6. `src/components/Bracket/Bracket.tsx`: phases side by side (reuses `Phase` → `MatchBox`).
7. `src/pages/View/ViewPage.tsx`: read `ViewPage` first (the shell), then `TournamentList`.
8. `src/pages/EditTournament/replaceMatch.ts` → `EditTournamentPage.tsx` (`EditTournamentPage`
   shell, then `TournamentEditor`).
9. `src/pages/NewTournament/NewTournamentPage.tsx`: the `refresh()` call after create, and the `Bracket` + `replaceMatch` reuse (added in Step 12).
10. Tests last, in the same order: `replaceMatch.test.ts`, `ViewPage.test.tsx`,
    `EditTournamentPage.test.tsx`, `NewTournamentPage.test.tsx` (the fake-store `wrapper`).

## 6. The TanStack Query version (Step 14, `/home/query/*`)

Same leaf components, different owner of the server data: the **QueryClient cache** above the
router instead of `TournamentsProvider` inside `HomeLayout`.

```mermaid
flowchart TD
    QC["QueryClientProvider (main.tsx)<br/><b>CACHE: ['tournaments','list'] → Tournament[]</b>"] --> RP["RouterProvider"] --> HL["HomeLayout"]
    HL -->|"/home/query/view"| VQ["ViewPageQuery<br/>useQuery → data / isPending / isError / isFetching"]
    VQ --> TL["TournamentList (pure UI)"]
    HL -->|"/home/query/editTournament/:id"| EQ["EditTournamentPageQuery<br/>AsyncBoundary (onRetry = reset)"]
    EQ --> QTE["QueryTournamentEditor<br/>useSuspenseQuery + select · useSaveTournament"]
    QTE --> TE["TournamentEditor<br/><b>STATE: draft, result</b>"]
    HL -->|"/home/query/new-tournament"| NQ["NewTournamentPageQuery<br/><b>STATE: players, edited</b><br/>useCreateTournament → data / isPending / error"]
    NQ --> PE["PlayersEditor<br/><b>STATE: playerName, playerError</b>"]
    QC -. "useQuery / useSuspenseQuery read" .-> VQ
    QC -. "read" .-> QTE
    QTE -. "save → setQueryData" .-> QC
    NQ -. "create → invalidateQueries" .-> QC
```

Reading order: `query/queryClient.ts` → `query/tournamentQueries.ts` → `main.tsx` →
`ViewPageQuery.tsx` → `EditTournamentPageQuery.tsx` → `NewTournamentPageQuery.tsx`, then their
`*.test.tsx` files (`query/testUtils.tsx` first).
