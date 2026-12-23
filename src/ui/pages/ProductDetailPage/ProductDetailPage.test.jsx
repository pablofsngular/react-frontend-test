import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { CartProvider, createCartStorage } from '../../../state/index.js';
import { Header } from '../../components/Header/Header.jsx';
import { ProductDetailPage } from './ProductDetailPage.jsx';

const BASE_DETAIL = {
  id: '0001',
  brand: 'Acer',
  model: 'Iconia Talk S',
  price: 170,
  imgUrl: 'https://example.com/iconia.jpg',
  cpu: 'Quad-core 1.3 GHz Cortex-A53',
  ram: '2 GB RAM',
  os: 'Android 6.0 (Marshmallow)',
  displayResolution: '7.0 inches · 720 x 1280 pixels',
  battery: 'Non-removable Li-Ion 3400 mAh',
  cameras: 'Principal: 13 MP | Frontal: 2 MP',
  dimensions: '191.7 x 101 x 9.4 mm',
  weight: '260 g',
};

function renderDetail({ product, cartApiImpl }) {
  const repository = {
    getProductById: vi.fn().mockResolvedValue(product),
  };
  const cartStorage = createCartStorage({ storage: null });

  return render(
    <MemoryRouter initialEntries={[`/product/${product.id}`]}>
      <CartProvider cartApiImpl={cartApiImpl} cartStorage={cartStorage}>
        <Header />
        <Routes>
          <Route
            path="/product/:id"
            element={<ProductDetailPage repository={repository} />}
          />
        </Routes>
      </CartProvider>
    </MemoryRouter>,
  );
}

describe('ProductDetailPage', () => {
  it('renders all technical specs and auto-selects single storage and color options', async () => {
    const user = userEvent.setup();
    const cartApiImpl = {
      addToCart: vi.fn().mockResolvedValue({ count: 1 }),
    };

    renderDetail({
      product: {
        ...BASE_DETAIL,
        options: {
          storages: [{ code: 2000, name: '16 GB' }],
          colors: [{ code: 1000, name: 'Black' }],
        },
      },
      cartApiImpl,
    });

    expect(
      await screen.findByRole('heading', { name: 'Iconia Talk S' }),
    ).toBeInTheDocument();

    // Verify back link and key required specifications
    expect(screen.getByRole('link', { name: /volver al listado/i })).toHaveAttribute(
      'href',
      '/',
    );
    expect(screen.getByText('Quad-core 1.3 GHz Cortex-A53')).toBeInTheDocument();
    expect(screen.getByText('2 GB RAM')).toBeInTheDocument();
    expect(screen.getByText('Android 6.0 (Marshmallow)')).toBeInTheDocument();
    expect(screen.getByText('7.0 inches · 720 x 1280 pixels')).toBeInTheDocument();
    expect(screen.getByText('Non-removable Li-Ion 3400 mAh')).toBeInTheDocument();
    expect(screen.getByText('Principal: 13 MP | Frontal: 2 MP')).toBeInTheDocument();
    expect(screen.getByText('191.7 x 101 x 9.4 mm')).toBeInTheDocument();
    expect(screen.getByText('260 g')).toBeInTheDocument();

    // Single options are pre-selected by default
    expect(screen.getByRole('radio', { name: '16 GB' })).toHaveAttribute(
      'aria-checked',
      'true',
    );
    expect(screen.getByRole('radio', { name: 'Black' })).toHaveAttribute(
      'aria-checked',
      'true',
    );

    const addButton = screen.getByRole('button', { name: /^añadir$/i });
    expect(addButton).toBeEnabled();

    await user.click(addButton);

    expect(cartApiImpl.addToCart).toHaveBeenCalledWith({
      id: '0001',
      colorCode: 1000,
      storageCode: 2000,
    });
    expect(await screen.findByText(/producto añadido a la cesta/i)).toBeInTheDocument();
    expect(screen.getByTestId('cart-count')).toHaveTextContent('1');
  });

  it('requires explicit selection when multiple variants exist before enabling Añadir', async () => {
    const user = userEvent.setup();
    const cartApiImpl = {
      addToCart: vi.fn().mockResolvedValue({ count: 1 }),
    };

    renderDetail({
      product: {
        ...BASE_DETAIL,
        options: {
          storages: [
            { code: 2000, name: '16 GB' },
            { code: 2001, name: '32 GB' },
          ],
          colors: [
            { code: 1000, name: 'Black' },
            { code: 1001, name: 'White' },
          ],
        },
      },
      cartApiImpl,
    });

    const addButton = await screen.findByRole('button', { name: /^añadir$/i });
    expect(addButton).toBeDisabled();

    await user.click(screen.getByRole('radio', { name: '32 GB' }));
    expect(addButton).toBeDisabled();

    await user.click(screen.getByRole('radio', { name: 'White' }));
    expect(addButton).toBeEnabled();

    await user.click(addButton);

    expect(cartApiImpl.addToCart).toHaveBeenCalledWith({
      id: '0001',
      colorCode: 1001,
      storageCode: 2001,
    });
    expect(screen.getByTestId('cart-count')).toHaveTextContent('1');
  });

  it('shows an error alert and keeps cart count unchanged when POST /api/cart fails', async () => {
    const user = userEvent.setup();
    const cartApiImpl = {
      addToCart: vi.fn().mockRejectedValue(new Error('Cart API unavailable')),
    };

    renderDetail({
      product: {
        ...BASE_DETAIL,
        options: {
          storages: [{ code: 2000, name: '16 GB' }],
          colors: [{ code: 1000, name: 'Black' }],
        },
      },
      cartApiImpl,
    });

    const addButton = await screen.findByRole('button', { name: /^añadir$/i });
    await user.click(addButton);

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Cart API unavailable',
    );
    expect(screen.getByTestId('cart-count')).toHaveTextContent('0');
  });
});
