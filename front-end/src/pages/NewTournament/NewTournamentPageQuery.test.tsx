import { afterEach, describe, expect, it, vi } from 'vite-plus/test';
import type { NewTournament } from '../../models/NewTournament';
import { tournamentKeys } from '../../query/tournamentQueries';
import { createTestQueryClient, renderWithQuery } from '../../query/testUtils';
import { NewTournamentPageQuery } from './NewTournamentPageQuery';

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

const routes = [{ path: '/home/query/new-tournament', Component: NewTournamentPageQuery }];

describe('NewTournamentPageQuery (useMutation)', () => {
  afterEach(() => vi.restoreAllMocks());

  it('renders the generated bracket and invalidates the cached list', async () => {
    vi.spyOn(window, 'fetch').mockImplementation(() => Promise.resolve(Response.json(generated)));
    const queryClient = createTestQueryClient();
    queryClient.setQueryData(tournamentKeys.list(), []);
    const screen = await renderWithQuery(routes, '/home/query/new-tournament', queryClient);

    await screen.getByRole('button', { name: '[ GENERATE_TOURNAMENT ]' }).click();

    await expect.element(screen.getByLabelText('Nuno score')).toBeVisible();
    // The `refresh()` call of the Context version, done by `onSuccess` → `invalidateQueries`.
    expect(queryClient.getQueryState(tournamentKeys.list())?.isInvalidated).toBe(true);
  });

  it('keeps score edits as local state on top of the mutation result', async () => {
    vi.spyOn(window, 'fetch').mockImplementation(() => Promise.resolve(Response.json(generated)));
    const screen = await renderWithQuery(routes, '/home/query/new-tournament');
    await screen.getByRole('button', { name: '[ GENERATE_TOURNAMENT ]' }).click();

    await screen.getByLabelText('Nuno score').fill('4');

    await expect.element(screen.getByLabelText('Nuno score')).toHaveValue(4);
  });

  it('shows the mutation error', async () => {
    vi.spyOn(window, 'fetch').mockResolvedValue(new Response(null, { status: 500 }));
    const screen = await renderWithQuery(routes, '/home/query/new-tournament');

    await screen.getByRole('button', { name: '[ GENERATE_TOURNAMENT ]' }).click();

    await expect.element(screen.getByRole('alert')).toHaveTextContent('HTTP 500');
  });
});
