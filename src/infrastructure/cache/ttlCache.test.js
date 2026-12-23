import { describe, expect, it, vi } from 'vitest';
import { createTtlCache, ONE_HOUR_MS } from './ttlCache.js';

function createMockStorage() {
  const store = new Map();

  return {
    get length() {
      return store.size;
    },
    key(index) {
      return Array.from(store.keys())[index] ?? null;
    },
    getItem(key) {
      return store.has(key) ? store.get(key) : null;
    },
    setItem(key, value) {
      store.set(key, String(value));
    },
    removeItem(key) {
      store.delete(key);
    },
    clear() {
      store.clear();
    },
  };
}

describe('ttlCache', () => {
  it('returns cached values before the 1-hour TTL expires and evicts once expired', () => {
    let currentTime = 1_000_000;
    const storage = createMockStorage();
    const cache = createTtlCache({
      storage,
      defaultTtlMs: ONE_HOUR_MS,
      now: () => currentTime,
    });

    cache.set('products:list', [{ id: '1' }]);

    // 59 minutes and 59 seconds later: still valid
    currentTime += ONE_HOUR_MS - 1_000;
    expect(cache.get('products:list')).toEqual([{ id: '1' }]);

    // Exactly at 1 hour: expired and removed from storage
    currentTime += 1_000;
    expect(cache.get('products:list')).toBeNull();
    expect(storage.getItem('mobilestore:cache:products:list')).toBeNull();
  });

  it('revalidates via loader only after TTL expiration in getOrLoad', async () => {
    let currentTime = 5_000_000;
    const storage = createMockStorage();
    const cache = createTtlCache({
      storage,
      defaultTtlMs: ONE_HOUR_MS,
      now: () => currentTime,
    });

    const loader = vi
      .fn()
      .mockResolvedValueOnce(['initial'])
      .mockResolvedValueOnce(['refreshed']);

    const first = await cache.getOrLoad('products:list', loader);
    expect(first).toEqual(['initial']);
    expect(loader).toHaveBeenCalledTimes(1);

    // Within 1 hour: served from cache without calling loader
    currentTime += 30 * 60 * 1000;
    const second = await cache.getOrLoad('products:list', loader);
    expect(second).toEqual(['initial']);
    expect(loader).toHaveBeenCalledTimes(1);

    // Past 1 hour: revalidated from loader
    currentTime += 31 * 60 * 1000;
    const third = await cache.getOrLoad('products:list', loader);
    expect(third).toEqual(['refreshed']);
    expect(loader).toHaveBeenCalledTimes(2);
  });

  it('deduplicates concurrent in-flight requests for the same key', async () => {
    const storage = createMockStorage();
    const cache = createTtlCache({ storage });

    let resolveLoader;
    const deferred = new Promise((resolve) => {
      resolveLoader = resolve;
    });
    const loader = vi.fn(() => deferred);

    const p1 = cache.getOrLoad('products:list', loader);
    const p2 = cache.getOrLoad('products:list', loader);

    resolveLoader([{ id: '0001' }]);
    const [r1, r2] = await Promise.all([p1, p2]);

    expect(loader).toHaveBeenCalledTimes(1);
    expect(r1).toEqual([{ id: '0001' }]);
    expect(r2).toEqual([{ id: '0001' }]);
  });

  it('invalidates single keys and clears only its own namespace', () => {
    const storage = createMockStorage();
    storage.setItem('mobilestore:cart:count', '{"count":3}');

    const cache = createTtlCache({ storage });
    cache.set('products:list', ['a']);
    cache.set('products:detail:1', { id: '1' });

    cache.invalidate('products:list');
    expect(cache.get('products:list')).toBeNull();
    expect(cache.get('products:detail:1')).toEqual({ id: '1' });

    cache.clear();
    expect(cache.get('products:detail:1')).toBeNull();
    expect(storage.getItem('mobilestore:cart:count')).toBe('{"count":3}');
  });

  it('recovers from corrupted JSON and falls back to memory when storage throws', () => {
    const storage = createMockStorage();
    storage.setItem('mobilestore:cache:bad', '{invalid-json');

    const cache = createTtlCache({ storage });
    expect(cache.get('bad')).toBeNull();
    expect(storage.getItem('mobilestore:cache:bad')).toBeNull();

    const failingStorage = {
      getItem: () => {
        throw new Error('SecurityError');
      },
      setItem: () => {
        throw new Error('QuotaExceededError');
      },
      removeItem: () => {
        throw new Error('SecurityError');
      },
    };

    const fallbackCache = createTtlCache({ storage: failingStorage });
    fallbackCache.set('k1', { ok: true });
    expect(fallbackCache.get('k1')).toEqual({ ok: true });
  });
});
