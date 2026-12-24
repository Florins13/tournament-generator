import { afterEach, describe, expect, it, vi } from 'vite-plus/test';
import { createRoutesStub } from 'react-router';
import { render } from 'vitest-browser-react';
import type { Tournament } from '../../models/Tournament';
import { TournamentsProvider } from '../../store/TournamentsProvider';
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
          resultOne: 2,
          resultTwo: 1,
          complete: true,
        },
      ],
    },
  ],
});

// The REAL provider + a mocked fetch: tests the page and the store together.
function renderView() {
  const Stub = createRoutesStub([
    {
      path: '/home/view',
      Component: () => (
        <TournamentsProvider>
          <ViewPage />
        </TournamentsProvider>
      ),
    },
    { path: '/home/new-tournament', Component: () => <p>new page</p> },
    { path: '/home/editTournament/:id', Component: () => <p>edit page</p> },
  ]);
  return render(<Stub initialEntries={['/home/view']} />);
}

const respondWith = (data: unknown) =>
  vi.spyOn(window, 'fetch').mockImplementation(() => Promise.resolve(Response.json(data)));

describe('ViewPage', () => {
  afterEach(() => vi.restoreAllMocks());

  it('shows the Suspense fallback, then the list', async () => {
    let resolve!: (r: Response) => void;
    vi.spyOn(window, 'fetch').mockReturnValue(new Promise((r) => (resolve = r)));
    const screen = await renderView();

    await expect.element(screen.getByRole('status')).toHaveTextContent('$fetching records_');

    resolve(Response.json([tournament(1, 'Ana'), tournament(2, 'Cid')]));
    await expect.element(screen.getByText('2 tournament(s) found')).toBeVisible();
    await expect.element(screen.getByText('Ana vs Bob')).toBeVisible();
  });

  it('expands one card at a time (accordion) and navigates with NEXT', async () => {
    respondWith([tournament(1, 'Ana'), tournament(2, 'Cid')]);
    const screen = await renderView();
    const first = screen.getByRole('button', { name: /tournament_1/ });
    const second = screen.getByRole('button', { name: /tournament_2/ });

    await first.click();
    await expect.element(first).toHaveAttribute('aria-expanded', 'true');
    await expect.element(screen.getByLabelText('Ana score')).toBeDisabled(); // read-only bracket

    await screen.getByRole('button', { name: '[ NEXT ]' }).click();
    await expect.element(first).toHaveAttribute('aria-expanded', 'false');
    await expect.element(second).toHaveAttribute('aria-expanded', 'true');

    await second.click();
    await expect.element(second).toHaveAttribute('aria-expanded', 'false');
  });

  it('links to the edit page', async () => {
    respondWith([tournament(5, 'Ana')]);
    const screen = await renderView();
    await screen.getByRole('button', { name: /tournament_1/ }).click();

    await screen.getByRole('link', { name: '[ EDIT ]' }).click();

    await expect.element(screen.getByText('edit page')).toBeVisible();
  });

  it('shows the empty state', async () => {
    respondWith([]);
    const screen = await renderView();

    await expect.element(screen.getByText('// no tournaments found')).toBeVisible();
    await expect.element(screen.getByRole('link', { name: '[ CREATE_FIRST ]' })).toBeVisible();
  });

  it('shows the error from the ErrorBoundary and recovers with RETRY', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {}); // React logs caught errors
    const fetchSpy = vi
      .spyOn(window, 'fetch')
      .mockImplementation(() => Promise.resolve(new Response(null, { status: 500 })));
    const screen = await renderView();

    await expect.element(screen.getByRole('alert')).toHaveTextContent('HTTP 500 [ RETRY ]');

    fetchSpy.mockImplementation(() => Promise.resolve(Response.json([tournament(1, 'Ana')])));
    await screen.getByRole('button', { name: '[ RETRY ]' }).click();

    await expect.element(screen.getByText('1 tournament(s) found')).toBeVisible();
  });
});
