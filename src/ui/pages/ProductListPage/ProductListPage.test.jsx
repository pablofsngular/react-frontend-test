import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { ProductListPage } from './ProductListPage.jsx';

const SAMPLE_PRODUCTS = [
  {
    id: '0001',
    brand: 'Acer',
    model: 'Iconia Talk S',
    price: 170,
    imgUrl: 'https://example.com/iconia.jpg',
  },
  {
    id: '0002',
    brand: 'Samsung',
    model: 'Galaxy S23',
    price: 799,
    imgUrl: 'https://example.com/s23.jpg',
  },
  {
    id: '0003',
    brand: 'Alcatel',
    model: 'Idol 4',
    price: null,
    imgUrl: 'https://example.com/idol4.jpg',
  },
];

function renderListPage(repository) {
  return render(
    <MemoryRouter>
      <ProductListPage repository={repository} />
    </MemoryRouter>,
  );
}

describe('ProductListPage', () => {
  it('renders products and filters in real time by brand and model', async () => {
    const user = userEvent.setup();
    const repository = {
      getProducts: vi.fn().mockResolvedValue(SAMPLE_PRODUCTS),
    };

    renderListPage(repository);

    expect(await screen.findByText('Iconia Talk S')).toBeInTheDocument();
    expect(screen.getByText('170 €')).toBeInTheDocument();
    expect(screen.getByText('Consultar precio')).toBeInTheDocument();

    const searchInput = screen.getByRole('searchbox', {
      name: /buscar por marca o modelo/i,
    });

    // Filter by brand
    await user.type(searchInput, 'samsung');
    expect(screen.getByText('Galaxy S23')).toBeInTheDocument();
    expect(screen.queryByText('Iconia Talk S')).not.toBeInTheDocument();
    expect(screen.getByText(/mostrando 1 de 3 dispositivos/i)).toBeInTheDocument();

    // Filter by combined brand + model
    await user.clear(searchInput);
    await user.type(searchInput, 'acer talk');
    expect(screen.getByText('Iconia Talk S')).toBeInTheDocument();
    expect(screen.queryByText('Galaxy S23')).not.toBeInTheDocument();

    // No matches -> empty search state with reset action
    await user.clear(searchInput);
    await user.type(searchInput, 'nokia 3310');
    expect(
      screen.getByRole('heading', { name: /sin resultados para tu búsqueda/i }),
    ).toBeInTheDocument();

    const emptyStatus = screen.getByRole('status');
    await user.click(
      within(emptyStatus).getByRole('button', { name: /limpiar búsqueda/i }),
    );
    expect(screen.getByText('Iconia Talk S')).toBeInTheDocument();
    expect(screen.getByText('Galaxy S23')).toBeInTheDocument();
    expect(screen.getByText('Idol 4')).toBeInTheDocument();
  });

  it('shows error feedback and retries with forceRefresh when clicking Reintentar', async () => {
    const user = userEvent.setup();
    const repository = {
      getProducts: vi
        .fn()
        .mockRejectedValueOnce(new Error('Network down'))
        .mockResolvedValueOnce([SAMPLE_PRODUCTS[0]]),
    };

    renderListPage(repository);

    expect(
      await screen.findByRole('heading', {
        name: /no pudimos cargar los dispositivos/i,
      }),
    ).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /reintentar/i }));

    expect(await screen.findByText('Iconia Talk S')).toBeInTheDocument();
    expect(repository.getProducts).toHaveBeenCalledTimes(2);
    expect(repository.getProducts).toHaveBeenLastCalledWith(
      expect.objectContaining({ forceRefresh: true }),
    );
  });
});
