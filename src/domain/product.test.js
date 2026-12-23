import { describe, expect, it } from 'vitest';
import {
  FALLBACK_PRICE_LABEL,
  FALLBACK_SPEC,
  formatPrice,
  mapProductDetail,
  mapProductSummary,
} from './product.js';

describe('product domain mappers', () => {
  it('handles missing or empty prices safely', () => {
    const emptyPriceProduct = mapProductSummary({
      id: '0002',
      brand: 'Acer',
      model: 'Liquid Z6',
      price: '',
      imgUrl: 'https://example.com/z6.jpg',
    });

    expect(emptyPriceProduct.price).toBeNull();
    expect(formatPrice(emptyPriceProduct.price)).toBe(FALLBACK_PRICE_LABEL);
    expect(formatPrice(170)).toBe('170 €');
  });

  it('normalizes ITX API inconsistencies (dimentions, secondaryCmera, arrays, weight)', () => {
    const detail = mapProductDetail({
      id: '0001',
      brand: 'Acer',
      model: 'Iconia Talk S',
      price: '170',
      imgUrl: 'https://example.com/iconia.jpg',
      cpu: 'Quad-core 1.3 GHz',
      ram: '2 GB RAM',
      os: '-',
      displayResolution: '7.0 inches',
      displaySize: '720 x 1280 pixels',
      battery: '3400 mAh',
      primaryCamera: ['13 MP', 'autofocus'],
      secondaryCmera: ['2 MP', '720p'],
      dimentions: '191.7 x 101 x 9.4 mm',
      weight: '260',
      options: {
        colors: [{ code: 1000, name: 'Black' }],
        storages: [
          { code: 2000, name: '16 GB' },
          { code: 2001, name: '32 GB' },
        ],
      },
    });

    expect(detail.os).toBe(FALLBACK_SPEC);
    expect(detail.displayResolution).toBe('7.0 inches · 720 x 1280 pixels');
    expect(detail.cameras).toBe('Principal: 13 MP, autofocus | Frontal: 2 MP, 720p');
    expect(detail.dimensions).toBe('191.7 x 101 x 9.4 mm');
    expect(detail.weight).toBe('260 g');
    expect(detail.options.colors).toEqual([{ code: 1000, name: 'Black' }]);
    expect(detail.options.storages).toHaveLength(2);
  });
});
