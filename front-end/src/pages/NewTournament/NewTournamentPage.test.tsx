import { afterEach, describe, expect, it, vi } from 'vite-plus/test';
import { userEvent } from 'vite-plus/test/browser';
import type { NewTournament } from '../../models/NewTournament';
import { tournamentKeys } from '../../query/tournamentQueries';
import { createTestQueryClient, renderWithQuery } from '../../query/testUtils';
import { NewTournamentPage } from './NewTournamentPage';

const generated: NewTournament = {
  id: 7,
  gameType: 'POOL',
  initialMatches: 1,
  tournamentNumberPhases: 1,
  phases: [
    {
      id: 1,
      status: 'IN_PROGRESS',
      matches: [
        {
          id: 1,
          matchNumber: 1,
          playerOne: 'Nuno',
          playerTwo: 'Andre',
          resultOne: null,
          resultTwo: null,
          complete: false,
        },
      ],
    },
  ],
};

const routes = [{ path: '/home/new-tournament', Component: NewTournamentPage }];

describe('NewTournamentPage', () => {
  afterEach(() => vi.restoreAllMocks());

  it('adds a player when pressing Enter', async () => {
    const screen = await renderWithQuery(routes, '/home/new-tournament');

    await screen.getByLabelText('player name').fill('Rita');
    await userEvent.keyboard('{Enter}');

    await expect.element(screen.getByRole('listitem').getByText('Rita')).toBeVisible();
    await expect.element(screen.getByLabelText('player name')).toHaveValue('');
  });

  it('ignores blank names and rejects duplicates', async () => {
    const screen = await renderWithQuery(routes, '/home/new-tournament');
    const before = screen.getByRole('listitem').elements().length;

    await screen.getByRole('button', { name: '[ ADD ]' }).click();
    await screen.getByLabelText('player name').fill('Nuno');
    await screen.getByRole('button', { name: '[ ADD ]' }).click();

    await expect.element(screen.getByText('PLAYER_ALREADY_ADDED')).toBeVisible();
    expect(screen.getByRole('listitem').elements()).toHaveLength(before);
  });

  it('POSTs the players, renders the bracket and invalidates the cached list', async () => {
    const fetchSpy = vi
      .spyOn(window, 'fetch')
      .mockImplementation(() => Promise.resolve(Response.json(generated)));
    const queryClient = createTestQueryClient();
    queryClient.setQueryData(tournamentKeys.list(), []);
    const screen = await renderWithQuery(routes, '/home/new-tournament', queryClient);

    await screen.getByRole('button', { name: '[ GENERATE_TOURNAMENT ]' }).click();

    await expect.element(screen.getByLabelText('Nuno score')).toBeVisible();
    const body: unknown = JSON.parse(fetchSpy.mock.calls[0][1]?.body as string);
    expect(body).toMatchObject({ gameType: 'POOL', listOfPlayers: expect.arrayContaining(['Ze']) });
    expect(queryClient.getQueryState(tournamentKeys.list())?.isInvalidated).toBe(true);
  });

  it('lets you edit a generated match', async () => {
    vi.spyOn(window, 'fetch').mockImplementation(() => Promise.resolve(Response.json(generated)));
    const screen = await renderWithQuery(routes, '/home/new-tournament');
    await screen.getByRole('button', { name: '[ GENERATE_TOURNAMENT ]' }).click();

    await screen.getByLabelText('Nuno score').fill('4');

    await expect.element(screen.getByLabelText('Nuno score')).toHaveValue(4);
  });

  it('shows the mutation error', async () => {
    vi.spyOn(window, 'fetch').mockResolvedValue(new Response(null, { status: 500 }));
    const screen = await renderWithQuery(routes, '/home/new-tournament');

    await screen.getByRole('button', { name: '[ GENERATE_TOURNAMENT ]' }).click();

    await expect.element(screen.getByRole('alert')).toHaveTextContent('HTTP 500');
  });
});
