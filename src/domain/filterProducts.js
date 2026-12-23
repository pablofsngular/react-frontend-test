function normalizeText(value) {
  return String(value ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Filters products in real time comparing the search query against brand and model.
 * Supports multi-word queries (e.g. "acer iconia") in any order, case- and accent-insensitive.
 */
export function filterProducts(products, rawQuery) {
  if (!Array.isArray(products)) {
    return [];
  }

  const normalizedQuery = normalizeText(rawQuery);
  if (!normalizedQuery) {
    return products;
  }

  const tokens = normalizedQuery.split(' ').filter(Boolean);

  return products.filter((product) => {
    const searchable = normalizeText(`${product?.brand ?? ''} ${product?.model ?? ''}`);
    return tokens.every((token) => searchable.includes(token));
  });
}
