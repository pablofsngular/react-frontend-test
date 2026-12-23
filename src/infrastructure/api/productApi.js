import { mapProductDetail, mapProductSummary } from '../../domain/product.js';

export function createProductApi(httpClient) {
  return {
    async fetchProducts(options) {
      const data = await httpClient.get('/api/product', options);
      if (!Array.isArray(data)) {
        return [];
      }

      return data.map(mapProductSummary);
    },

    async fetchProductById(id, options) {
      const normalizedId = String(id ?? '').trim();
      if (!normalizedId) {
        throw new Error('Product id is required to fetch product detail.');
      }

      const data = await httpClient.get(
        `/api/product/${encodeURIComponent(normalizedId)}`,
        options,
      );

      return mapProductDetail(data);
    },
  };
}
