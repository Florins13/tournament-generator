import { queryOptions, useMutation, useQueryClient } from '@tanstack/react-query';
import { createTournament, getTournaments, updateTournament } from '../api/tournaments';
import type { CreateGenericTournament } from '../models/CreateGenericTournament';
import type { Tournament } from '../models/Tournament';

/**
 * Query keys identify cache entries. Keeping them in one object avoids typos, and the
 * hierarchy lets you invalidate a whole family: `{ queryKey: tournamentKeys.all }` matches
 * `['tournaments']` and anything that starts with it.
 */
export const tournamentKeys = {
  all: ['tournaments'] as const,
  list: () => [...tournamentKeys.all, 'list'] as const,
};

/**
 * One reusable description of "the tournaments list": key + fetcher.
 * Used by `useQuery` (View), `useSuspenseQuery` (Edit) and `invalidateQueries`.
 * TanStack passes an AbortSignal, so leaving the page cancels the request for us.
 */
export const tournamentsQuery = () =>
  queryOptions({
    queryKey: tournamentKeys.list(),
    queryFn: ({ signal }) => getTournaments(signal),
  });

/** POST a new tournament, then mark the list as stale so whoever shows it refetches. */
export function useCreateTournament() {
  const queryClient = useQueryClient();
  return useMutation({
    // Arrow on purpose: TanStack calls mutationFn(variables, context), and passing
    // `createTournament` directly would hand `context` to its `signal` parameter.
    mutationFn: (tournament: CreateGenericTournament) => createTournament(tournament),
    // Returning the promise keeps the mutation "pending" until the refetch has finished.
    onSuccess: () => queryClient.invalidateQueries({ queryKey: tournamentKeys.all }),
  });
}

/** POST the edited tournament, then write the server's answer straight into the cache. */
export function useSaveTournament() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (tournament: Tournament) => updateTournament(tournament),
    onSuccess: (saved) => {
      // We already know the new value, so no refetch needed: patch the cached list.
      queryClient.setQueryData<Tournament[]>(tournamentKeys.list(), (list) =>
        list?.map((tournament) => (tournament.id === saved.id ? saved : tournament)),
      );
    },
  });
}
