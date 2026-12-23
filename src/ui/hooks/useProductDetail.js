import { useCallback, useEffect, useState } from 'react';
import { productRepository as defaultProductRepository } from '../../infrastructure/index.js';

const SLOW_LOAD_THRESHOLD_MS = 3_000;

export function useProductDetail({ id, repository = defaultProductRepository } = {}) {
  const [product, setProduct] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSlowLoad, setIsSlowLoad] = useState(false);
  const [error, setError] = useState(null);
  const [reloadState, setReloadState] = useState({ token: 0, forceRefresh: false });

  useEffect(() => {
    const normalizedId = String(id ?? '').trim();
    if (!normalizedId) {
      setProduct(null);
      setIsLoading(false);
      setError('No se ha indicado un identificador de producto válido.');
      return undefined;
    }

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
      .getProductById(normalizedId, {
        forceRefresh: reloadState.forceRefresh,
        signal: controller.signal,
      })
      .then((detail) => {
        if (!isActive) {
          return;
        }
        setProduct(detail);
      })
      .catch((err) => {
        if (!isActive || err?.name === 'AbortError') {
          return;
        }
        setProduct(null);
        setError(
          err instanceof Error
            ? err.message
            : 'No se pudieron cargar los detalles del producto.',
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
  }, [id, repository, reloadState]);

  const reload = useCallback(({ forceRefresh = true } = {}) => {
    setReloadState((prev) => ({
      token: prev.token + 1,
      forceRefresh,
    }));
  }, []);

  return {
    product,
    isLoading,
    isSlowLoad,
    error,
    reload,
  };
}
