import { afterEach, describe, expect, it, vi } from 'vite-plus/test';
import type { Tournament } from '../../models/Tournament';
import { tournamentKeys } from '../../query/tournamentQueries';
import { createTestQueryClient, renderWithQuery } from '../../query/testUtils';
import { EditTournamentPage } from './EditTournamentPage';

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

const routes = [{ path: '/home/editTournament/:id', Component: EditTournamentPage }];

const echoPost = () =>
  vi
    .spyOn(window, 'fetch')
    .mockImplementation((_url, init) =>
      Promise.resolve(
        new Response(init?.body as string, { headers: { 'content-type': 'application/json' } }),
      ),
    );

describe('EditTournamentPage', () => {
  afterEach(() => vi.restoreAllMocks());

  it('reads the tournament from the cache and saves the edited copy', async () => {
    const fetchSpy = echoPost();
    const queryClient = createTestQueryClient();
    queryClient.setQueryData(tournamentKeys.list(), [tournament]);
    const screen = await renderWithQuery(routes, '/home/editTournament/42', queryClient);

    await screen.getByLabelText('Ana score').fill('3');
    await screen.getByRole('button', { name: '[ SAVE_CHANGES ]' }).click();

    await expect.element(screen.getByRole('status')).toHaveTextContent('SAVED');
    expect(fetchSpy).toHaveBeenCalledOnce();
    expect(fetchSpy.mock.calls[0][1]?.method).toBe('POST');
    const cached = queryClient.getQueryData<Tournament[]>(tournamentKeys.list());
    expect(cached?.[0].phases[0].matches[0].resultOne).toBe(3);
  });

  it('shows the load error and RETRY fetches again', async () => {
    const fetchSpy = vi
      .spyOn(window, 'fetch')
      .mockImplementation(() => Promise.resolve(new Response(null, { status: 500 })));
    const screen = await renderWithQuery(routes, '/home/editTournament/42');

    await expect.element(screen.getByRole('alert')).toHaveTextContent('HTTP 500 [ RETRY ]');

    fetchSpy.mockImplementation(() => Promise.resolve(Response.json([tournament])));
    await screen.getByRole('button', { name: '[ RETRY ]' }).click();

    await expect.element(screen.getByLabelText('Ana score')).toBeVisible();
  });

  it('shows TOURNAMENT_NOT_FOUND for an unknown id', async () => {
    const queryClient = createTestQueryClient();
    queryClient.setQueryData(tournamentKeys.list(), [tournament]);
    const screen = await renderWithQuery(routes, '/home/editTournament/999', queryClient);

    await expect.element(screen.getByRole('alert')).toHaveTextContent('TOURNAMENT_NOT_FOUND');
  });

  it('shows SAVE_FAILED when the POST fails, and clears it on the next edit', async () => {
    vi.spyOn(window, 'fetch').mockResolvedValue(new Response(null, { status: 500 }));
    const queryClient = createTestQueryClient();
    queryClient.setQueryData(tournamentKeys.list(), [tournament]);
    const screen = await renderWithQuery(routes, '/home/editTournament/42', queryClient);

    await screen.getByRole('button', { name: '[ SAVE_CHANGES ]' }).click();
    await expect.element(screen.getByRole('alert')).toHaveTextContent('SAVE_FAILED');

    await screen.getByLabelText('Ana score').fill('1');
    await expect.element(screen.getByRole('alert')).not.toBeInTheDocument();
  });
});
