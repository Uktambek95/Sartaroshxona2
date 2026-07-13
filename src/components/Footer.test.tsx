import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import Footer from './Footer';

function renderFooter() {
  return render(
    <MemoryRouter>
      <Footer />
    </MemoryRouter>,
  );
}

describe('Footer', () => {
  it('renders the brand name and copyright', () => {
    renderFooter();
    expect(screen.getByText('QurilishNarx')).toBeInTheDocument();
    expect(screen.getByText(/© 2025 QurilishNarx/)).toBeInTheDocument();
  });

  it('links to the calculator and material sections', () => {
    renderFooter();
    const calcLink = screen.getByRole('link', { name: 'Narx kalkulyatori' });
    expect(calcLink).toHaveAttribute('href', '/calculator');
    const brickLink = screen.getByRole('link', { name: /isht turlari/ });
    expect(brickLink).toHaveAttribute('href', '/materials/brick');
  });
});
