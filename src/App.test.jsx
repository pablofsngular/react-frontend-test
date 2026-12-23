import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { App } from './App.jsx';

describe('App shell', () => {
  it('renders the store brand, initial cart counter and product list', async () => {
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
    };

    render(<App productRepository={mockRepository} />);

    expect(screen.getByText('MobileStore')).toBeInTheDocument();
    expect(screen.getByTestId('cart-count')).toHaveTextContent('0');
    expect(
      screen.getByRole('heading', { name: /catálogo de dispositivos/i }),
    ).toBeInTheDocument();

    expect(await screen.findByText('Iconia Talk S')).toBeInTheDocument();
    expect(screen.getByText('170 €')).toBeInTheDocument();
  });
});
