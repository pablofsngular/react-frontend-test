import { createCartApi } from './api/cartApi.js';
import { createProductApi } from './api/productApi.js';
import { createTtlCache, ONE_HOUR_MS } from './cache/ttlCache.js';
import { ApiError, createHttpClient, DEFAULT_API_BASE_URL } from './http/httpClient.js';
import {
  createProductRepository,
  PRODUCT_CACHE_KEYS,
} from './repositories/productRepository.js';

export const httpClient = createHttpClient();
export const ttlCache = createTtlCache();
export const productApi = createProductApi(httpClient);
export const cartApi = createCartApi(httpClient);
export const productRepository = createProductRepository({
  productApi,
  cache: ttlCache,
});

export {
  ApiError,
  createCartApi,
  createHttpClient,
  createProductApi,
  createProductRepository,
  createTtlCache,
  DEFAULT_API_BASE_URL,
  ONE_HOUR_MS,
  PRODUCT_CACHE_KEYS,
};
