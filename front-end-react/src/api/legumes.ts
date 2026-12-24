import type { Legume } from '../models/Legume';
import { apiFetch } from './http';

// Angular hardcoded 'http://localhost:8080/legumes'. Now it uses `environment.apiUrl` like the rest.
const BASE = '/legumes';

export function getLegumes(signal?: AbortSignal): Promise<Legume[]> {
  return apiFetch<Legume[]>(BASE, { signal });
}

export function createLegume(legume: Omit<Legume, 'id'>): Promise<Legume> {
  return apiFetch<Legume>(BASE, { method: 'POST', body: legume });
}

export function patchLegume(id: number, legume: Partial<Legume>): Promise<Legume> {
  return apiFetch<Legume>(`${BASE}/${id}`, { method: 'PATCH', body: legume });
}
