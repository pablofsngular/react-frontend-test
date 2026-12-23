export const PRODUCT_CACHE_KEYS = {
  list: 'products:list',
  detail: (id) => `products:detail:${String(id ?? '').trim()}`,
};

function raceWithSignal(promise, signal) {
  if (!signal) {
    return promise;
  }

  if (signal.aborted) {
    return Promise.reject(new DOMException('Aborted', 'AbortError'));
  }

  return new Promise((resolve, reject) => {
    const onAbort = () => {
      reject(new DOMException('Aborted', 'AbortError'));
    };

    signal.addEventListener('abort', onAbort, { once: true });

    promise.then(
      (value) => {
        signal.removeEventListener('abort', onAbort);
        resolve(value);
      },
      (error) => {
        signal.removeEventListener('abort', onAbort);
        reject(error);
      },
    );
  });
}

export function createProductRepository({ productApi, cache }) {
  return {
    getProducts({ forceRefresh = false, signal } = {}) {
      const sharedRequest = cache.getOrLoad(
        PRODUCT_CACHE_KEYS.list,
        () => productApi.fetchProducts(),
        { forceRefresh },
      );

      return raceWithSignal(sharedRequest, signal);
    },

    getProductById(id, { forceRefresh = false, signal } = {}) {
      const normalizedId = String(id ?? '').trim();
      if (!normalizedId) {
        return Promise.reject(
          new Error('Product id is required to load product detail.'),
        );
      }

      const sharedRequest = cache.getOrLoad(
        PRODUCT_CACHE_KEYS.detail(normalizedId),
        () => productApi.fetchProductById(normalizedId),
        { forceRefresh },
      );

      return raceWithSignal(sharedRequest, signal);
    },

    peekCachedProduct(id) {
      const normalizedId = String(id ?? '').trim();
      if (!normalizedId) {
        return null;
      }

      const cachedDetail = cache.get(PRODUCT_CACHE_KEYS.detail(normalizedId));
      if (cachedDetail) {
        return cachedDetail;
      }

      const cachedList = cache.get(PRODUCT_CACHE_KEYS.list);
      if (Array.isArray(cachedList)) {
        return cachedList.find((item) => item.id === normalizedId) ?? null;
      }

      return null;
    },

    invalidateAll() {
      cache.clear();
    },
  };
}

