export const CART_STORAGE_KEY = 'mobilestore:cart:count';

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
    // Restricted browser context.
  }

  return null;
}

function sanitizeCount(value) {
  const numeric = Number(value);
  if (!Number.isFinite(numeric) || numeric < 0) {
    return 0;
  }

  return Math.trunc(numeric);
}

/**
 * Reconciles the persisted client count with the count returned by POST /api/cart.
 * - If the backend tracks session totals (reported > prev), adopt `reported`.
 * - If the backend is stateless across requests and returns `1` per addition,
 *   accumulate on top of the persisted count so multiple additions are reflected.
 */
export function reconcileCartCount(previousCount, apiResponseCount) {
  const prev = sanitizeCount(previousCount);
  const reported = sanitizeCount(apiResponseCount);

  if (reported > prev) {
    return reported;
  }

  return prev + Math.max(1, reported);
}

export function createCartStorage({
  storage = resolveDefaultStorage(),
  storageKey = CART_STORAGE_KEY,
} = {}) {
  let memoryCount = 0;

  function readCount() {
    if (storage) {
      try {
        const raw = storage.getItem(storageKey);
        if (raw === null) {
          return 0;
        }

        const parsed = JSON.parse(raw);
        if (typeof parsed === 'number') {
          return sanitizeCount(parsed);
        }

        if (parsed && typeof parsed === 'object' && 'count' in parsed) {
          return sanitizeCount(parsed.count);
        }

        return 0;
      } catch {
        return memoryCount;
      }
    }

    return memoryCount;
  }

  function writeCount(nextCount) {
    const normalized = sanitizeCount(nextCount);
    memoryCount = normalized;

    if (storage) {
      try {
        storage.setItem(
          storageKey,
          JSON.stringify({
            count: normalized,
            updatedAt: Date.now(),
          }),
        );
      } catch {
        // Keep in-memory fallback if storage quota or permissions fail.
      }
    }

    return normalized;
  }

  function clear() {
    memoryCount = 0;

    if (storage) {
      try {
        storage.removeItem(storageKey);
      } catch {
        // Ignore removal errors on restricted storage.
      }
    }
  }

  return {
    storageKey,
    readCount,
    writeCount,
    clear,
  };
}
