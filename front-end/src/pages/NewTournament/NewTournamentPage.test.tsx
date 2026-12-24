import { afterEach, describe, expect, it, vi } from 'vite-plus/test';
import { userEvent } from 'vite-plus/test/browser/context';
import type { ReactNode } from 'react';
import { render } from 'vitest-browser-react';
import type { NewTournament } from '../../models/NewTournament';
import { TournamentsContext, type TournamentsStore } from '../../store/tournamentsContext';
import { NewTournamentPage } from './NewTournamentPage';

const generated: NewTournament = {
  id: 7,
  gameType: 'POOL',
  initialMatches: 1,
  tournamentNumberPhases: 1,
  // Same shape as the real backend response (checked against the running API).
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

// A fake store via Context: the React version of `providers: [{ provide: StoreService, useValue }]`.
const store: TournamentsStore = {
  tournaments: Promise.resolve([]),
  refresh: vi.fn(),
  save: vi.fn(),
};
const wrapper = ({ children }: { children: ReactNode }) => (
  <TournamentsContext value={store}>{children}</TournamentsContext>
);
const renderPage = () => render(<NewTournamentPage />, { wrapper });

describe('NewTournamentPage', () => {
  afterEach(() => vi.clearAllMocks());
  afterEach(() => vi.restoreAllMocks());

  it('adds a player when pressing Enter', async () => {
    const screen = await renderPage();

    await screen.getByLabelText('player name').fill('Rita');
    await userEvent.keyboard('{Enter}'); // focus is still in the input after fill()

    await expect.element(screen.getByRole('listitem').getByText('Rita')).toBeVisible();
    await expect.element(screen.getByLabelText('player name')).toHaveValue('');
  });

  it('ignores blank names and rejects duplicates', async () => {
    const screen = await renderPage();
    const before = screen.getByRole('listitem').elements().length;

    await screen.getByRole('button', { name: '[ ADD ]' }).click();
    await screen.getByLabelText('player name').fill('Nuno');
    await screen.getByRole('button', { name: '[ ADD ]' }).click();

    await expect.element(screen.getByText('PLAYER_ALREADY_ADDED')).toBeVisible();
    expect(screen.getByRole('listitem').elements()).toHaveLength(before);
  });

  it('POSTs the players and renders the generated matches', async () => {
    const fetchSpy = vi.spyOn(window, 'fetch').mockResolvedValue(Response.json(generated));
    const screen = await renderPage();

    await screen.getByRole('button', { name: '[ GENERATE_TOURNAMENT ]' }).click();

    await expect.element(screen.getByLabelText('Nuno score')).toBeVisible();
    const body: unknown = JSON.parse(fetchSpy.mock.calls[0][1]?.body as string);
    expect(body).toMatchObject({ gameType: 'POOL', listOfPlayers: expect.arrayContaining(['Ze']) });
    expect(store.refresh).toHaveBeenCalledOnce(); // cached list invalidated
  });

  it('lets you edit a generated match (state lifted to the page)', async () => {
    vi.spyOn(window, 'fetch').mockResolvedValue(Response.json(generated));
    const screen = await renderPage();
    await screen.getByRole('button', { name: '[ GENERATE_TOURNAMENT ]' }).click();

    await screen.getByLabelText('Nuno score').fill('4');

    await expect.element(screen.getByLabelText('Nuno score')).toHaveValue(4);
  });

  it('shows an error when generation fails', async () => {
    vi.spyOn(window, 'fetch').mockResolvedValue(new Response(null, { status: 500 }));
    const screen = await renderPage();

    await screen.getByRole('button', { name: '[ GENERATE_TOURNAMENT ]' }).click();

    await expect.element(screen.getByRole('alert')).toHaveTextContent('HTTP 500');
  });

  it('aborts the in-flight request on unmount (the ngOnDestroy/unsubscribe equivalent)', async () => {
    let signal: AbortSignal | undefined;
    vi.spyOn(window, 'fetch').mockImplementation((_url, init) => {
      signal = init?.signal ?? undefined;
      return new Promise(() => {}); // never resolves
    });
    const screen = await renderPage();
    await screen.getByRole('button', { name: '[ GENERATE_TOURNAMENT ]' }).click();

    await screen.unmount();

    expect(signal?.aborted).toBe(true);
  });
});
