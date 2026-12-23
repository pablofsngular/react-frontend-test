export const ONE_HOUR_MS = 60 * 60 * 1000;

function resolveDefaultStorage() {
  try {
    if (
      typeof window !== 'undefined' &&
      window.localStorage &&
      typeof window.localStorage.getItem === 'function'
    ) {
      return window.localStorage;
    }
  } catch {
    // Access to localStorage can throw in restricted browser contexts.
  }

  return null;
}

export function createTtlCache({
  storage = resolveDefaultStorage(),
  namespace = 'mobilestore:cache',
  defaultTtlMs = ONE_HOUR_MS,
  now = () => Date.now(),
} = {}) {
  const memoryFallback = new Map();
  const inFlightRequests = new Map();
  const prefix = `${namespace}:`;

  function buildKey(key) {
    return `${prefix}${key}`;
  }

  function readRaw(scopedKey) {
    if (storage) {
      try {
        const stored = storage.getItem(scopedKey);
        if (stored !== null) {
          return stored;
        }
      } catch {
        // Fall back to memory map if storage read fails.
      }
    }

    return memoryFallback.has(scopedKey) ? memoryFallback.get(scopedKey) : null;
  }

  function writeRaw(scopedKey, serialized) {
    if (storage) {
      try {
        storage.setItem(scopedKey, serialized);
        memoryFallback.delete(scopedKey);
        return;
      } catch {
        // QuotaExceededError or restricted storage: fall back to memory.
      }
    }

    memoryFallback.set(scopedKey, serialized);
  }

  function removeRaw(scopedKey) {
    memoryFallback.delete(scopedKey);

    if (storage) {
      try {
        storage.removeItem(scopedKey);
      } catch {
        // Ignore removal errors on restricted storage.
      }
    }
  }

  function get(key) {
    const scopedKey = buildKey(key);
    const raw = readRaw(scopedKey);

    if (raw === null) {
      return null;
    }

    try {
      const parsed = JSON.parse(raw);
      const isValidEntry =
        parsed &&
        typeof parsed === 'object' &&
        typeof parsed.expiresAt === 'number' &&
        'value' in parsed;

      if (!isValidEntry || now() >= parsed.expiresAt) {
        removeRaw(scopedKey);
        return null;
      }

      return parsed.value;
    } catch {
      removeRaw(scopedKey);
      return null;
    }
  }

  function set(key, value, ttlMs = defaultTtlMs) {
    const scopedKey = buildKey(key);

    if (ttlMs <= 0) {
      removeRaw(scopedKey);
      return value;
    }

    const payload = JSON.stringify({
      value,
      expiresAt: now() + ttlMs,
    });

    writeRaw(scopedKey, payload);
    return value;
  }

  function invalidate(key) {
    removeRaw(buildKey(key));
  }

  function clear() {
    memoryFallback.clear();

    if (!storage) {
      return;
    }

    try {
      const keysToRemove = [];
      for (let index = 0; index < storage.length; index += 1) {
        const currentKey = storage.key(index);
        if (currentKey && currentKey.startsWith(prefix)) {
          keysToRemove.push(currentKey);
        }
      }

      keysToRemove.forEach((scopedKey) => storage.removeItem(scopedKey));
    } catch {
      // Ignore iteration errors on restricted storage.
    }
  }

  async function getOrLoad(
    key,
    loader,
    { ttlMs = defaultTtlMs, forceRefresh = false } = {},
  ) {
    if (!forceRefresh) {
      const cached = get(key);
      if (cached !== null) {
        return cached;
      }

      if (inFlightRequests.has(key)) {
        return inFlightRequests.get(key);
      }
    }

    const requestPromise = Promise.resolve()
      .then(() => loader())
      .then((freshData) => {
        set(key, freshData, ttlMs);
        return freshData;
      })
      .finally(() => {
        inFlightRequests.delete(key);
      });

    inFlightRequests.set(key, requestPromise);
    return requestPromise;
  }

  return {
    get,
    set,
    invalidate,
    clear,
    getOrLoad,
  };
}
