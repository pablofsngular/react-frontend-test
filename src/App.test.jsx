import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { App } from './App.jsx';

describe('App shell', () => {
  it('renders the store brand, catalog heading and initial cart counter', () => {
    render(<App />);

    expect(screen.getByText('MobileStore')).toBeInTheDocument();
    expect(screen.getByTestId('cart-count')).toHaveTextContent('0');
    expect(
      screen.getByRole('heading', { name: /catálogo de dispositivos móviles/i }),
    ).toBeInTheDocument();
  });
});
