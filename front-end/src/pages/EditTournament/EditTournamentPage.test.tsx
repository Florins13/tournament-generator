import { afterEach, describe, expect, it, vi } from 'vite-plus/test';
import { createRoutesStub } from 'react-router';
import { render } from 'vitest-browser-react';
import type { Tournament } from '../../models/Tournament';
import { TournamentsProvider } from '../../store/TournamentsProvider';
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

function renderEdit(id: number) {
  const Stub = createRoutesStub([
    {
      path: '/home/editTournament/:id',
      Component: () => (
        <TournamentsProvider>
          <EditTournamentPage />
        </TournamentsProvider>
      ),
    },
  ]);
  return render(<Stub initialEntries={[`/home/editTournament/${id}`]} />);
}

/** GET returns the list; POST echoes the body back (like the backend's update endpoint). */
function mockApi(postStatus = 200) {
  return vi.spyOn(window, 'fetch').mockImplementation((_url, init) => {
    if (init?.method === 'POST') {
      return Promise.resolve(
        postStatus === 200
          ? new Response(init.body as string, { headers: { 'content-type': 'application/json' } })
          : new Response(null, { status: postStatus }),
      );
    }
    return Promise.resolve(Response.json([tournament]));
  });
}

describe('EditTournamentPage', () => {
  afterEach(() => vi.restoreAllMocks());

  it('edits a local copy and POSTs it on save', async () => {
    const fetchSpy = mockApi();
    const screen = await renderEdit(42);

    await screen.getByLabelText('Ana score').fill('3');
    await screen.getByRole('button', { name: '[ SAVE_CHANGES ]' }).click();

    await expect.element(screen.getByRole('status')).toHaveTextContent('SAVED');
    const [url, init] = fetchSpy.mock.calls.find(([, i]) => i?.method === 'POST') ?? [];
    expect(url).toMatch(/\/genericTournament\/update$/);
    const body = JSON.parse(init?.body as string) as Tournament;
    expect(body.phases[0].matches[0].resultOne).toBe(3);
  });

  it('shows SAVE_FAILED when the POST fails, and clears it on the next edit', async () => {
    mockApi(500);
    const screen = await renderEdit(42);

    await screen.getByRole('button', { name: '[ SAVE_CHANGES ]' }).click();
    await expect.element(screen.getByRole('alert')).toHaveTextContent('SAVE_FAILED');

    await screen.getByLabelText('Ana score').fill('1');
    await expect.element(screen.getByRole('alert')).not.toBeInTheDocument();
  });

  it('shows TOURNAMENT_NOT_FOUND for an unknown id', async () => {
    mockApi();
    const screen = await renderEdit(999);

    await expect.element(screen.getByRole('alert')).toHaveTextContent('TOURNAMENT_NOT_FOUND');
  });
});
