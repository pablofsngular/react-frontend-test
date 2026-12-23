import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { cartApi as defaultCartApi } from '../infrastructure/index.js';
import { CartContext } from './cartContextObject.js';
import { createCartStorage, reconcileCartCount } from './cartStorage.js';

export function CartProvider({
  children,
  cartApiImpl = defaultCartApi,
  cartStorage: externalCartStorage,
}) {
  const storageRef = useRef(null);
  if (!storageRef.current) {
    storageRef.current = externalCartStorage ?? createCartStorage();
  }

  const [count, setCount] = useState(() => storageRef.current.readCount());
  const [isAdding, setIsAdding] = useState(false);
  const [error, setError] = useState(null);
  const countRef = useRef(count);

  useEffect(() => {
    countRef.current = count;
  }, [count]);

  useEffect(() => {
    if (typeof window === 'undefined') {
      return undefined;
    }

    function handleStorageSync(event) {
      if (event.key === storageRef.current.storageKey) {
        const syncedCount = storageRef.current.readCount();
        countRef.current = syncedCount;
        setCount(syncedCount);
      }
    }

    window.addEventListener('storage', handleStorageSync);
    return () => window.removeEventListener('storage', handleStorageSync);
  }, []);

  const addItem = useCallback(
    async ({ id, colorCode, storageCode }) => {
      setIsAdding(true);
      setError(null);

      try {
        const response = await cartApiImpl.addToCart({
          id,
          colorCode,
          storageCode,
        });

        const nextCount = reconcileCartCount(countRef.current, response?.count);
        countRef.current = nextCount;
        storageRef.current.writeCount(nextCount);
        setCount(nextCount);

        return nextCount;
      } catch (err) {
        const message =
          err instanceof Error
            ? err.message
            : 'No se pudo añadir el producto a la cesta.';
        setError(message);
        throw err;
      } finally {
        setIsAdding(false);
      }
    },
    [cartApiImpl],
  );

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  const value = useMemo(
    () => ({
      count,
      isAdding,
      error,
      addItem,
      clearError,
    }),
    [count, isAdding, error, addItem, clearError],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}
