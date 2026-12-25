import { afterEach, describe, expect, it, vi } from 'vite-plus/test';
import type { Tournament } from '../../models/Tournament';
import { tournamentKeys } from '../../query/tournamentQueries';
import { createTestQueryClient, renderWithQuery } from '../../query/testUtils';
import { ViewPage } from './ViewPage';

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
  { path: '/home/view', Component: ViewPage },
  { path: '/home/editTournament/:id', Component: () => <p>edit page</p> },
];

const respondWith = (list: Tournament[]) =>
  vi.spyOn(window, 'fetch').mockImplementation(() => Promise.resolve(Response.json(list)));

describe('ViewPage', () => {
  afterEach(() => vi.restoreAllMocks());

  it('shows the loading state, then the list', async () => {
    let resolve!: (r: Response) => void;
    vi.spyOn(window, 'fetch').mockReturnValue(new Promise((r) => (resolve = r)));
    const screen = await renderWithQuery(routes, '/home/view');

    await expect.element(screen.getByText('fetching records')).toBeVisible();

    resolve(Response.json([tournament(1, 'Ana'), tournament(2, 'Cid')]));
    await expect.element(screen.getByText('2 tournament(s) found')).toBeVisible();
  });

  it('shows the error and recovers with RETRY', async () => {
    const fetchSpy = vi
      .spyOn(window, 'fetch')
      .mockImplementation(() => Promise.resolve(new Response(null, { status: 500 })));
    const screen = await renderWithQuery(routes, '/home/view');

    await expect.element(screen.getByRole('alert')).toHaveTextContent('HTTP 500 [ RETRY ]');

    fetchSpy.mockImplementation(() => Promise.resolve(Response.json([tournament(1, 'Ana')])));
    await screen.getByRole('button', { name: '[ RETRY ]' }).click();

    await expect.element(screen.getByText('1 tournament(s) found')).toBeVisible();
  });

  it('renders cached data without a request while it is fresh', async () => {
    const fetchSpy = vi.spyOn(window, 'fetch');
    const queryClient = createTestQueryClient();
    queryClient.setQueryData(tournamentKeys.list(), [tournament(1, 'Ana')]);

    const screen = await renderWithQuery(routes, '/home/view', queryClient);

    await expect.element(screen.getByText('1 tournament(s) found')).toBeVisible();
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it('expands one card at a time (accordion) and navigates with NEXT', async () => {
    respondWith([tournament(1, 'Ana'), tournament(2, 'Cid')]);
    const screen = await renderWithQuery(routes, '/home/view');
    const first = screen.getByRole('button', { name: /tournament_1/ });
    const second = screen.getByRole('button', { name: /tournament_2/ });

    await first.click();
    await expect.element(first).toHaveAttribute('aria-expanded', 'true');
    await expect.element(screen.getByLabelText('Ana score')).toHaveAttribute('readonly');

    await screen.getByRole('button', { name: '[ NEXT ]' }).click();
    await expect.element(first).toHaveAttribute('aria-expanded', 'false');
    await expect.element(second).toHaveAttribute('aria-expanded', 'true');

    await second.click();
    await expect.element(second).toHaveAttribute('aria-expanded', 'false');
  });

  it('links to the edit page', async () => {
    respondWith([tournament(5, 'Ana')]);
    const screen = await renderWithQuery(routes, '/home/view');
    await screen.getByRole('button', { name: /tournament_1/ }).click();

    await screen.getByRole('link', { name: '[ EDIT ]' }).click();

    await expect.element(screen.getByText('edit page')).toBeVisible();
  });

  it('shows the empty state', async () => {
    respondWith([]);
    const screen = await renderWithQuery(routes, '/home/view');

    await expect.element(screen.getByText('// no tournaments found')).toBeVisible();
    await expect.element(screen.getByRole('link', { name: '[ CREATE_FIRST ]' })).toBeVisible();
  });
});
