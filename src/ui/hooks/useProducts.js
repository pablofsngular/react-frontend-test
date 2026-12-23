import { useCallback, useEffect, useState } from 'react';
import { productRepository as defaultProductRepository } from '../../infrastructure/index.js';

const SLOW_LOAD_THRESHOLD_MS = 3_000;

export function useProducts({ repository = defaultProductRepository } = {}) {
  const [products, setProducts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSlowLoad, setIsSlowLoad] = useState(false);
  const [error, setError] = useState(null);
  const [reloadState, setReloadState] = useState({ token: 0, forceRefresh: false });

  useEffect(() => {
    const controller = new AbortController();
    let isActive = true;

    setIsLoading(true);
    setIsSlowLoad(false);
    setError(null);

    const slowTimer = setTimeout(() => {
      if (isActive) {
        setIsSlowLoad(true);
      }
    }, SLOW_LOAD_THRESHOLD_MS);

    repository
      .getProducts({
        forceRefresh: reloadState.forceRefresh,
        signal: controller.signal,
      })
      .then((items) => {
        if (!isActive) {
          return;
        }
        setProducts(Array.isArray(items) ? items : []);
      })
      .catch((err) => {
        if (!isActive || err?.name === 'AbortError') {
          return;
        }
        setError(
          err instanceof Error
            ? err.message
            : 'No se pudo cargar el catálogo de dispositivos.',
        );
      })
      .finally(() => {
        clearTimeout(slowTimer);
        if (isActive) {
          setIsLoading(false);
          setIsSlowLoad(false);
        }
      });

    return () => {
      isActive = false;
      clearTimeout(slowTimer);
      controller.abort();
    };
  }, [repository, reloadState]);

  const reload = useCallback(({ forceRefresh = true } = {}) => {
    setReloadState((prev) => ({
      token: prev.token + 1,
      forceRefresh,
    }));
  }, []);

  return {
    products,
    isLoading,
    isSlowLoad,
    error,
    reload,
  };
}
