import { afterEach, describe, expect, it, vi } from 'vite-plus/test';
import { render } from 'vitest-browser-react';
import { LegumeType, type Legume } from '../../models/Legume';
import { LegumesPage } from './LegumesPage';

/** A tiny in-memory backend: GET lists, POST adds, PATCH updates. */
function mockBackend(initial: Legume[]) {
  let legumes = [...initial];
  const spy = vi.spyOn(window, 'fetch').mockImplementation((input, init) => {
    const url = typeof input === 'string' ? input : '';
    const method = init?.method ?? 'GET';
    const body = init?.body ? (JSON.parse(init.body as string) as Partial<Legume>) : {};
    if (method === 'POST') {
      legumes = [...legumes, { ...(body as Legume), id: legumes.length + 1 }];
    } else if (method === 'PATCH') {
      const id = Number(url.split('/').pop());
      legumes = legumes.map((l) => (l.id === id ? { ...l, ...body } : l));
    }
    return Promise.resolve(Response.json(method === 'GET' ? legumes : {}));
  });
  return spy;
}

const lentils: Legume = {
  id: 1,
  name: 'Lentils',
  description: 'Red',
  price: 2,
  legumeType: LegumeType.LENTILS,
};
const lupins: Legume = {
  id: 2,
  name: 'Lupins',
  description: 'Yellow',
  price: 4,
  legumeType: LegumeType.LUPINS,
};

describe('LegumesPage', () => {
  afterEach(() => vi.restoreAllMocks());

  it('loads the list and shows the derived stats', async () => {
    mockBackend([lentils, lupins]);
    const screen = await render(<LegumesPage />);

    await expect.element(screen.getByRole('cell', { name: 'Lentils' })).toBeVisible();
    await expect.element(screen.getByText('€3.00')).toBeVisible(); // average
    await expect.element(screen.getByText('Lupins (€4)')).toBeVisible(); // most expensive
  });

  it('recalculates the stats while typing, and logs each change', async () => {
    mockBackend([lentils, lupins]);
    const screen = await render(<LegumesPage />);
    await expect.element(screen.getByText('€6.00')).toBeVisible(); // total value

    await screen.getByLabelText('Lentils price').fill('10');

    await expect.element(screen.getByText('€14.00')).toBeVisible();
    await expect.element(screen.getByText('Lentils (€10)')).toBeVisible();
    await expect
      .element(screen.getByRole('list', { name: 'effect log' }).getByText(/Top: Lentils \(€10\)/))
      .toBeVisible();
  });

  it('PATCHes the edited price and reloads the list', async () => {
    const fetchSpy = mockBackend([lentils]);
    const screen = await render(<LegumesPage />);

    await screen.getByLabelText('Lentils price').fill('7');
    await screen.getByRole('button', { name: 'Update Lentils price' }).click();

    const gets = () => fetchSpy.mock.calls.filter(([, init]) => (init?.method ?? 'GET') === 'GET');
    await expect.poll(() => gets().length).toBe(2); // reload() after the PATCH
    const patch = fetchSpy.mock.calls.find(([, init]) => init?.method === 'PATCH');
    expect(patch?.[0]).toMatch(/\/legumes\/1$/);
    expect(JSON.parse(patch?.[1]?.body as string)).toEqual({ price: 7 });
    await expect.element(screen.getByRole('cell', { name: '7', exact: true })).toBeVisible();
  });

  it('validates the create form and POSTs a new legume', async () => {
    mockBackend([]);
    const screen = await render(<LegumesPage />);
    const create = screen.getByRole('button', { name: 'Create Legume' });
    await expect.element(screen.getByText('No legumes found.')).toBeVisible();
    await expect.element(create).toBeDisabled();

    await screen.getByLabelText('Name').click();
    await screen.getByLabelText('Description').click(); // blur Name → touched
    await expect.element(screen.getByText('Name is required')).toBeVisible();

    await screen.getByLabelText('Name').fill('Chickpeas');
    await screen.getByLabelText('Description').fill('Hummus');
    await screen.getByLabelText('Type').selectOptions('CHICKPEAS');
    await create.click();

    await expect.element(screen.getByRole('cell', { name: 'Chickpeas' })).toBeVisible();
    await expect.element(screen.getByLabelText('Name')).toHaveValue(''); // form reset
  });

  it('shows the resource error', async () => {
    vi.spyOn(window, 'fetch').mockResolvedValue(new Response(null, { status: 503 }));
    const screen = await render(<LegumesPage />);

    await expect
      .element(screen.getByRole('alert'))
      .toHaveTextContent('useResource error: HTTP 503');
  });
});
