import { startTransition, useMemo, useState, type ReactNode } from 'react';
import { getTournaments, updateTournament } from '../api/tournaments';
import { TournamentsContext, type TournamentsStore } from './tournamentsContext';

/**
 * A promise nobody has read yet must not trigger "unhandled rejection".
 * Consumers still see the rejection through `use()` + ErrorBoundary.
 */
function handled<T>(promise: Promise<T>): Promise<T> {
  promise.catch(() => {});
  return promise;
}

const fetchTournaments = () => handled(getTournaments());

/**
 * Replaces Angular's `StoreService` (`providedIn: 'root'`). Everything rendered inside this
 * provider shares ONE list, like a service provided in a component's `providers: []`.
 */
export function TournamentsProvider({ children }: { children: ReactNode }) {
  // The PROMISE is the state. It's created once (lazy initializer), not on every render.
  const [tournaments, setTournaments] = useState(fetchTournaments);

  // useMemo keeps the same object between renders, so consumers only re-render when
  // `tournaments` actually changes.
  const store = useMemo<TournamentsStore>(
    () => ({
      tournaments,
      // Not a transition on purpose: after an error, the retry must swap the promise in the
      // SAME render that resets the ErrorBoundary.
      refresh: () => setTournaments(fetchTournaments()),
      save: async (tournament) => {
        const saved = await updateTournament(tournament);
        // A transition keeps showing the current UI (no Suspense fallback flash) while the
        // new list promise resolves.
        startTransition(() =>
          setTournaments((current) =>
            handled(current.then((list) => list.map((t) => (t.id === saved.id ? saved : t)))),
          ),
        );
      },
    }),
    [tournaments],
  );

  // React 19: a context object can be rendered directly as its provider.
  return <TournamentsContext value={store}>{children}</TournamentsContext>;
}
