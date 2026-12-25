import { QueryClientProvider, type QueryClient } from '@tanstack/react-query';
import { createRoutesStub } from 'react-router';
import { render } from 'vitest-browser-react';
import { createQueryClient } from './queryClient';

/** A fresh cache per test, without automatic retries (failures show up immediately). */
export const createTestQueryClient = (): QueryClient =>
  createQueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });

type StubRoutes = Parameters<typeof createRoutesStub>[0];

/** `provideRouter` + `provideHttpClient` for TestBed, TanStack edition. */
export function renderWithQuery(
  routes: StubRoutes,
  initialEntry: string,
  queryClient = createTestQueryClient(),
) {
  const Stub = createRoutesStub(routes);
  return render(
    <QueryClientProvider client={queryClient}>
      <Stub initialEntries={[initialEntry]} />
    </QueryClientProvider>,
  );
}
