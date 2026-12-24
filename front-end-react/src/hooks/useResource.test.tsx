import { describe, expect, it, vi } from 'vite-plus/test';
import { renderHook } from 'vitest-browser-react';
import { useResource } from './useResource';

describe('useResource', () => {
  it('starts loading, then exposes the value', async () => {
    const loader = vi.fn(() => Promise.resolve(['a']));
    const { result } = await renderHook(() => useResource(loader, [] as string[]));

    await expect.poll(() => result.current.isLoading).toBe(false);
    expect(result.current.value).toEqual(['a']);
  });

  it('keeps the last value and exposes the error when the loader fails', async () => {
    const loader = vi
      .fn<() => Promise<string>>()
      .mockResolvedValueOnce('first')
      .mockRejectedValueOnce(new Error('boom'));
    const { result } = await renderHook(() => useResource(loader, ''));
    await expect.poll(() => result.current.value).toBe('first');

    result.current.reload();

    await expect.poll(() => result.current.error).toEqual(new Error('boom'));
    expect(result.current.value).toBe('first');
  });

  it('aborts the request on unmount (effect cleanup)', async () => {
    let signal: AbortSignal | undefined;
    const loader = (s: AbortSignal) => {
      signal = s;
      return new Promise<never>(() => {});
    };
    const { unmount } = await renderHook(() => useResource(loader, null));

    await unmount();

    expect(signal?.aborted).toBe(true);
  });
});
