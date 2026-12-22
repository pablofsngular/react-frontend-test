import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { App } from './App.jsx';

describe('App shell', () => {
  it('renders the store brand and catalog heading', () => {
    render(<App />);

    expect(screen.getByText('MobileStore')).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: /catálogo de dispositivos móviles/i }),
    ).toBeInTheDocument();
  });
});
