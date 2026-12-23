import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { AppRoutes } from './AppRoutes.jsx';
import { CartProvider } from './state/index.js';

describe('App routing and breadcrumbs', () => {
  it('navigates between PLP and PDP updating breadcrumbs dynamically', async () => {
    const user = userEvent.setup();
    const mockRepository = {
      getProducts: vi.fn().mockResolvedValue([
        {
          id: '0001',
          brand: 'Acer',
          model: 'Iconia Talk S',
          price: 170,
          imgUrl: 'https://example.com/iconia.jpg',
        },
      ]),
      getProductById: vi.fn().mockResolvedValue({
        id: '0001',
        brand: 'Acer',
        model: 'Iconia Talk S',
        price: 170,
        imgUrl: 'https://example.com/iconia.jpg',
        cpu: 'Quad-core 1.3 GHz',
        ram: '2 GB RAM',
        os: 'Android 6.0',
        displayResolution: '720 x 1280 pixels',
        battery: '3400 mAh',
        cameras: 'Principal: 13 MP | Frontal: 2 MP',
        dimensions: '191.7 x 101 x 9.4 mm',
        weight: '260 g',
        options: {
          colors: [{ code: 1000, name: 'Black' }],
          storages: [{ code: 2000, name: '16 GB' }],
        },
      }),
      peekCachedProduct: vi.fn().mockReturnValue(null),
    };

    render(
      <MemoryRouter initialEntries={['/']}>
        <CartProvider>
          <AppRoutes productRepository={mockRepository} />
        </CartProvider>
      </MemoryRouter>,
    );

    expect(screen.getByText('MobileStore')).toBeInTheDocument();
    expect(screen.getByTestId('cart-count')).toHaveTextContent('0');
    expect(screen.getByText('Catálogo')).toHaveAttribute('aria-current', 'page');

    const productLink = await screen.findByRole('link', {
      name: /ver detalles de acer iconia talk s/i,
    });
    await user.click(productLink);

    expect(
      await screen.findByRole('heading', { name: 'Iconia Talk S' }),
    ).toBeInTheDocument();
    expect(screen.getByText('Acer Iconia Talk S')).toHaveAttribute(
      'aria-current',
      'page',
    );
    expect(screen.getByRole('link', { name: 'Catálogo' })).toHaveAttribute(
      'href',
      '/',
    );
  });
});
