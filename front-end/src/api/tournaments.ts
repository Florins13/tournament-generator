import type { CreateGenericTournament } from '../models/CreateGenericTournament';
import type { NewTournament } from '../models/NewTournament';
import type { Tournament } from '../models/Tournament';
import { apiFetch } from './http';

export function getTournaments(signal?: AbortSignal): Promise<Tournament[]> {
  return apiFetch<Tournament[]>('/genericTournament/getAllTournaments', { signal });
}

export function createTournament(
  tournament: CreateGenericTournament,
  signal?: AbortSignal,
): Promise<NewTournament> {
  return apiFetch<NewTournament>('/genericTournament/createSinglePlayers', {
    method: 'POST',
    body: tournament,
    signal,
  });
}

export function updateTournament(tournament: Tournament): Promise<Tournament> {
  return apiFetch<Tournament>('/genericTournament/update', { method: 'POST', body: tournament });
}
