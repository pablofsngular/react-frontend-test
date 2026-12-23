function isMissingCode(value) {
  return value === undefined || value === null || value === '';
}

export function createCartApi(httpClient) {
  return {
    async addToCart({ id, colorCode, storageCode } = {}, options) {
      const normalizedId = String(id ?? '').trim();

      if (!normalizedId || isMissingCode(colorCode) || isMissingCode(storageCode)) {
        throw new Error(
          'id, colorCode and storageCode are required to add a product to cart.',
        );
      }

      const response = await httpClient.post(
        '/api/cart',
        {
          id: normalizedId,
          colorCode,
          storageCode,
        },
        options,
      );

      const parsedCount = Number(response?.count);

      return {
        count: Number.isFinite(parsedCount) && parsedCount >= 0 ? parsedCount : 0,
      };
    },
  };
}
