import { afterEach, describe, expect, it, vi } from 'vite-plus/test';
import type { Tournament } from '../../models/Tournament';
import { tournamentKeys } from '../../query/tournamentQueries';
import { createTestQueryClient, renderWithQuery } from '../../query/testUtils';
import { EditTournamentPageQuery } from './EditTournamentPageQuery';

const tournament: Tournament = {
  id: 42,
  gameType: 'POOL',
  initialMatches: 1,
  totalMatches: 1,
  matchesAsList: [],
  phases: [
    {
      id: 1,
      status: 'OPEN',
      matches: [
        {
          id: 7,
          matchNumber: 1,
          playerOne: 'Ana',
          playerTwo: 'Bob',
          resultOne: null,
          resultTwo: null,
          complete: false,
        },
      ],
    },
  ],
};

const routes = [{ path: '/home/query/editTournament/:id', Component: EditTournamentPageQuery }];

/** POST echoes the body back (like the backend's update endpoint). */
const echoPost = () =>
  vi
    .spyOn(window, 'fetch')
    .mockImplementation((_url, init) =>
      Promise.resolve(
        new Response(init?.body as string, { headers: { 'content-type': 'application/json' } }),
      ),
    );

describe('EditTournamentPageQuery (useSuspenseQuery + useMutation)', () => {
  afterEach(() => vi.restoreAllMocks());

  it('reads the tournament from the cache View already filled, then saves into it', async () => {
    const fetchSpy = echoPost();
    const queryClient = createTestQueryClient();
    queryClient.setQueryData(tournamentKeys.list(), [tournament]);
    const screen = await renderWithQuery(routes, '/home/query/editTournament/42', queryClient);

    await screen.getByLabelText('Ana score').fill('3');
    await screen.getByRole('button', { name: '[ SAVE_CHANGES ]' }).click();

    await expect.element(screen.getByRole('status')).toHaveTextContent('SAVED');
    // Only the POST went out: no GET, the list came from the cache.
    expect(fetchSpy).toHaveBeenCalledOnce();
    expect(fetchSpy.mock.calls[0][1]?.method).toBe('POST');
    // `setQueryData` in onSuccess patched the cached list with the server's answer.
    const cached = queryClient.getQueryData<Tournament[]>(tournamentKeys.list());
    expect(cached?.[0].phases[0].matches[0].resultOne).toBe(3);
  });

  it('suspends while loading, shows the error, and RETRY (reset) fetches again', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {}); // React logs caught errors
    const fetchSpy = vi
      .spyOn(window, 'fetch')
      .mockImplementation(() => Promise.resolve(new Response(null, { status: 500 })));
    const screen = await renderWithQuery(routes, '/home/query/editTournament/42');

    await expect.element(screen.getByRole('alert')).toHaveTextContent('HTTP 500 [ RETRY ]');

    fetchSpy.mockImplementation(() => Promise.resolve(Response.json([tournament])));
    await screen.getByRole('button', { name: '[ RETRY ]' }).click();

    await expect.element(screen.getByLabelText('Ana score')).toBeVisible();
  });

  it('shows TOURNAMENT_NOT_FOUND when `select` finds nothing', async () => {
    const queryClient = createTestQueryClient();
    queryClient.setQueryData(tournamentKeys.list(), [tournament]);
    const screen = await renderWithQuery(routes, '/home/query/editTournament/999', queryClient);

    await expect.element(screen.getByRole('alert')).toHaveTextContent('TOURNAMENT_NOT_FOUND');
  });
});
