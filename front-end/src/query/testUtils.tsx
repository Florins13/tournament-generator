import { QueryClientProvider, type QueryClient } from '@tanstack/react-query';
import { createRoutesStub } from 'react-router';
import { render } from 'vitest-browser-react';
import { createQueryClient } from './queryClient';

export const createTestQueryClient = (): QueryClient =>
  createQueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });

type StubRoutes = Parameters<typeof createRoutesStub>[0];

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
