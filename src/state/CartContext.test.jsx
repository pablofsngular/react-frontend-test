import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import {
  CartProvider,
  createCartStorage,
  reconcileCartCount,
  useCart,
} from './index.js';

function createMemoryBackedStorage() {
  const map = new Map();
  return {
    getItem: (key) => (map.has(key) ? map.get(key) : null),
    setItem: (key, value) => map.set(key, String(value)),
    removeItem: (key) => map.delete(key),
  };
}

function CartTestHarness() {
  const { count, addItem } = useCart();

  return (
    <div>
      <span data-testid="count">{count}</span>
      <button
        type="button"
        onClick={() =>
          addItem({ id: '0001', colorCode: 1000, storageCode: 2000 })
        }
      >
        Add item
      </button>
    </div>
  );
}

describe('CartContext and persistence', () => {
  it('reconciles both stateful totals and stateless count=1 responses', () => {
    expect(reconcileCartCount(0, 1)).toBe(1);
    expect(reconcileCartCount(1, 1)).toBe(2);
    expect(reconcileCartCount(2, 1)).toBe(3);
    expect(reconcileCartCount(1, 5)).toBe(5);
  });

  it('persists cart count across remounts and accumulates stateless API responses', async () => {
    const user = userEvent.setup();
    const rawStorage = createMemoryBackedStorage();
    const cartStorage = createCartStorage({ storage: rawStorage });
    const cartApiImpl = {
      addToCart: vi.fn().mockResolvedValue({ count: 1 }),
    };

    const { unmount } = render(
      <CartProvider cartApiImpl={cartApiImpl} cartStorage={cartStorage}>
        <CartTestHarness />
      </CartProvider>,
    );

    expect(screen.getByTestId('count')).toHaveTextContent('0');

    await user.click(screen.getByRole('button', { name: 'Add item' }));
    expect(screen.getByTestId('count')).toHaveTextContent('1');

    await user.click(screen.getByRole('button', { name: 'Add item' }));
    expect(screen.getByTestId('count')).toHaveTextContent('2');

    unmount();

    // Simulate page reload with a fresh CartStorage reading the same persisted storage
    const reloadedStorage = createCartStorage({ storage: rawStorage });
    render(
      <CartProvider cartApiImpl={cartApiImpl} cartStorage={reloadedStorage}>
        <CartTestHarness />
      </CartProvider>,
    );

    expect(screen.getByTestId('count')).toHaveTextContent('2');
  });
});
