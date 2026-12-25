import { QueryClient, type QueryClientConfig } from '@tanstack/react-query';

export function createQueryClient(config?: QueryClientConfig): QueryClient {
  return new QueryClient({
    ...config,
    defaultOptions: {
      ...config?.defaultOptions,
      queries: {
        staleTime: 30_000,
        ...config?.defaultOptions?.queries,
      },
    },
  });
}
