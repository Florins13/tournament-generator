import { createContext, use } from 'react';
import type { Tournament } from '../models/Tournament';

export interface TournamentsStore {
  /** Read it with `use(store.tournaments)` inside a <Suspense> boundary. */
  tournaments: Promise<Tournament[]>;
  /** Re-fetch the list (e.g. after creating a tournament, or to retry after an error). */
  refresh: () => void;
  /** POST the tournament, then replace it in the cached list. */
  save: (tournament: Tournament) => Promise<void>;
}

/** `null` default = "no provider above me", which the hook turns into a clear error. */
export const TournamentsContext = createContext<TournamentsStore | null>(null);

/** The `inject(StoreService)` of this app. */
export function useTournaments(): TournamentsStore {
  const store = use(TournamentsContext);
  if (!store) throw new Error('useTournaments() must be used inside <TournamentsProvider>');
  return store;
}
