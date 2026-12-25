import { QueryClient, type QueryClientConfig } from '@tanstack/react-query';

/**
 * The QueryClient holds the CACHE: one entry per query key, shared by every component.
 * It's created once at the app root (like a `providedIn: 'root'` service). Tests create their
 * own, so no cached data leaks between tests.
 */
export function createQueryClient(config?: QueryClientConfig): QueryClient {
  return new QueryClient({
    ...config,
    defaultOptions: {
      ...config?.defaultOptions,
      queries: {
        // Data counts as "fresh" for 30s: navigating View → Edit → View reuses the cache
        // without a request. After that it's "stale": still shown instantly, but refetched
        // in the background on mount / window focus / reconnect.
        staleTime: 30_000,
        ...config?.defaultOptions?.queries,
      },
    },
  });
}
