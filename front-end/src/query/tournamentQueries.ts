import { queryOptions, useMutation, useQueryClient } from '@tanstack/react-query';
import { createTournament, getTournaments, updateTournament } from '../api/tournaments';
import type { CreateGenericTournament } from '../models/CreateGenericTournament';
import type { Tournament } from '../models/Tournament';

export const tournamentKeys = {
  all: ['tournaments'] as const,
  list: () => [...tournamentKeys.all, 'list'] as const,
};

export const tournamentsQuery = () =>
  queryOptions({
    queryKey: tournamentKeys.list(),
    queryFn: ({ signal }) => getTournaments(signal),
  });

export function useCreateTournament() {
  const queryClient = useQueryClient();
  return useMutation({
    // Wrapped: TanStack's second argument (context) must not reach the `signal` parameter.
    mutationFn: (tournament: CreateGenericTournament) => createTournament(tournament),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: tournamentKeys.all }),
  });
}

export function useSaveTournament() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (tournament: Tournament) => updateTournament(tournament),
    onSuccess: (saved) => {
      queryClient.setQueryData<Tournament[]>(tournamentKeys.list(), (list) =>
        list?.map((tournament) => (tournament.id === saved.id ? saved : tournament)),
      );
    },
  });
}
