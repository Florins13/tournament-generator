import { useCallback, useEffect, useState } from 'react';

export interface Resource<T> {
  value: T;
  isLoading: boolean;
  error: unknown;
  /** Fetch again (like `httpResource.reload()`). */
  reload: () => void;
}

interface ResourceState<T> {
  value: T;
  isLoading: boolean;
  error: unknown;
}

/**
 * A tiny `httpResource()`: the CLASSIC React way to fetch (useEffect + state), as opposed to
 * Step 10's `use(promise)` + Suspense. Loading and error are plain values you render yourself.
 *
 * `loader` MUST be stable (a module-level function or `useCallback`). It's an effect
 * dependency, and an inline arrow is a new function on every render → refetch → re-render →
 * refetch… forever. Angular's `httpResource(() => url)` tracks signals; here you list deps.
 */
export function useResource<T>(
  loader: (signal: AbortSignal) => Promise<T>,
  defaultValue: T,
): Resource<T> {
  const [state, setState] = useState<ResourceState<T>>({
    value: defaultValue,
    isLoading: true,
    error: undefined,
  });
  // Bumping this number is the only job of reload(): it's an effect dependency, so it re-runs.
  const [version, setVersion] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    loader(controller.signal).then(
      (value) => {
        if (!controller.signal.aborted) setState({ value, isLoading: false, error: undefined });
      },
      (error: unknown) => {
        // Keeps the last good value (like httpResource), only adds the error.
        if (!controller.signal.aborted) setState((s) => ({ ...s, isLoading: false, error }));
      },
    );
    // Cleanup runs before the next fetch and on unmount: the stale request is cancelled,
    // so a slow old response can't overwrite a newer one (switchMap behaviour).
    return () => controller.abort();
  }, [loader, version]);

  // useCallback: same function identity on every render, so it's safe in other deps arrays.
  const reload = useCallback(() => {
    // Set "loading" in the event, not in the effect: one render instead of two.
    setState((s) => ({ ...s, isLoading: true, error: undefined }));
    setVersion((v) => v + 1);
  }, []);

  return { ...state, reload };
}
