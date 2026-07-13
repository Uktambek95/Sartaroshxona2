import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import Header from './Header';

function renderAt(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <Header />
    </MemoryRouter>,
  );
}

describe('Header', () => {
  it('renders the brand and all navigation links (desktop + mobile)', () => {
    renderAt('/');
    expect(screen.getByText('QurilishNarx')).toBeInTheDocument();
    // Each nav item appears in both the desktop and mobile navs.
    expect(screen.getAllByRole('link', { name: /Bosh sahifa/ })).toHaveLength(2);
    expect(screen.getAllByRole('link', { name: /Kalkulyator/ })).toHaveLength(2);
  });

  it('marks the calculator link active on the calculator route', () => {
    renderAt('/calculator');
    const links = screen.getAllByRole('link', { name: /Kalkulyator/ });
    expect(links.some((l) => l.className.includes('bg-amber-100'))).toBe(true);
  });

  it('treats nested material routes as active for the brick link', () => {
    renderAt('/materials/brick');
    const links = screen.getAllByRole('link', { name: /G'isht/ });
    expect(links.some((l) => l.className.includes('bg-amber-100'))).toBe(true);
  });

  it('does not mark the home link active on a non-home route', () => {
    renderAt('/calculator');
    const homeLinks = screen.getAllByRole('link', { name: /Bosh sahifa/ });
    expect(homeLinks.every((l) => !l.className.includes('bg-amber-100'))).toBe(true);
  });
});
