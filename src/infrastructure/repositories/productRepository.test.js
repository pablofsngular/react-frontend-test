import { describe, expect, it, vi } from 'vitest';
import { createTtlCache, ONE_HOUR_MS } from '../cache/ttlCache.js';
import { createProductRepository } from './productRepository.js';

describe('productRepository', () => {
  it('caches product list and detail for 1 hour and revalidates after expiration', async () => {
    let now = 10_000;
    const cache = createTtlCache({
      storage: null,
      defaultTtlMs: ONE_HOUR_MS,
      now: () => now,
    });

    const productApi = {
      fetchProducts: vi.fn().mockResolvedValue([
        { id: '0001', brand: 'Acer', model: 'Iconia Talk S', price: 170, imgUrl: '' },
      ]),
      fetchProductById: vi.fn().mockResolvedValue({
        id: '0001',
        brand: 'Acer',
        model: 'Iconia Talk S',
        price: 170,
        imgUrl: '',
      }),
    };

    const repository = createProductRepository({ productApi, cache });

    await repository.getProducts();
    await repository.getProducts();
    expect(productApi.fetchProducts).toHaveBeenCalledTimes(1);

    // peekCachedProduct resolves immediately from cached list
    expect(repository.peekCachedProduct('0001')).toMatchObject({
      brand: 'Acer',
      model: 'Iconia Talk S',
    });

    await repository.getProductById('0001');
    await repository.getProductById('0001');
    expect(productApi.fetchProductById).toHaveBeenCalledTimes(1);

    // Force refresh bypasses valid cache
    await repository.getProducts({ forceRefresh: true });
    expect(productApi.fetchProducts).toHaveBeenCalledTimes(2);

    // Advance clock past 1 hour -> revalidates detail
    now += ONE_HOUR_MS + 1;
    await repository.getProductById('0001');
    expect(productApi.fetchProductById).toHaveBeenCalledTimes(2);
  });
});
