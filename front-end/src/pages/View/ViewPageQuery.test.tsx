import { afterEach, describe, expect, it, vi } from 'vite-plus/test';
import type { Tournament } from '../../models/Tournament';
import { tournamentKeys } from '../../query/tournamentQueries';
import { createTestQueryClient, renderWithQuery } from '../../query/testUtils';
import { ViewPageQuery } from './ViewPageQuery';

const tournament = (id: number, playerOne: string): Tournament => ({
  id,
  gameType: 'POOL',
  initialMatches: 1,
  totalMatches: 1,
  matchesAsList: [],
  phases: [
    {
      id: id * 10,
      status: 'OPEN',
      matches: [
        {
          id: id * 100,
          matchNumber: 1,
          playerOne,
          playerTwo: 'Bob',
          resultOne: null,
          resultTwo: null,
          complete: false,
        },
      ],
    },
  ],
});

const routes = [
  { path: '/home/query/view', Component: ViewPageQuery },
  { path: '/home/query/editTournament/:id', Component: () => <p>query edit page</p> },
];

describe('ViewPageQuery (useQuery)', () => {
  afterEach(() => vi.restoreAllMocks());

  it('shows the loading state from `isPending`, then the list', async () => {
    let resolve!: (r: Response) => void;
    vi.spyOn(window, 'fetch').mockReturnValue(new Promise((r) => (resolve = r)));
    const screen = await renderWithQuery(routes, '/home/query/view');

    await expect.element(screen.getByText('fetching records')).toBeVisible();

    resolve(Response.json([tournament(1, 'Ana'), tournament(2, 'Cid')]));
    await expect.element(screen.getByText('2 tournament(s) found')).toBeVisible();
  });

  it('shows the error from `isError` and recovers with RETRY (refetch)', async () => {
    const fetchSpy = vi
      .spyOn(window, 'fetch')
      .mockImplementation(() => Promise.resolve(new Response(null, { status: 500 })));
    const screen = await renderWithQuery(routes, '/home/query/view');

    await expect.element(screen.getByRole('alert')).toHaveTextContent('HTTP 500 [ RETRY ]');

    fetchSpy.mockImplementation(() => Promise.resolve(Response.json([tournament(1, 'Ana')])));
    await screen.getByRole('button', { name: '[ RETRY ]' }).click();

    await expect.element(screen.getByText('1 tournament(s) found')).toBeVisible();
  });

  it('renders cached data instantly, without a request, while it is fresh', async () => {
    const fetchSpy = vi.spyOn(window, 'fetch');
    const queryClient = createTestQueryClient();
    queryClient.setQueryData(tournamentKeys.list(), [tournament(1, 'Ana')]);

    const screen = await renderWithQuery(routes, '/home/query/view', queryClient);

    await expect.element(screen.getByText('1 tournament(s) found')).toBeVisible();
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it('links to the TanStack edit route', async () => {
    vi.spyOn(window, 'fetch').mockImplementation(() =>
      Promise.resolve(Response.json([tournament(5, 'Ana')])),
    );
    const screen = await renderWithQuery(routes, '/home/query/view');
    await screen.getByRole('button', { name: /tournament_1/ }).click();

    await screen.getByRole('link', { name: '[ EDIT ]' }).click();

    await expect.element(screen.getByText('query edit page')).toBeVisible();
  });
});
