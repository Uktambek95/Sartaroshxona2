import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import Home from './Home';

const MATERIALS = [
  { id: 1, category: 'brick', name: 'Gazoblok' },
  { id: 2, category: 'brick', name: 'Pishgan gisht' },
  { id: 3, category: 'floor', name: 'Laminat' },
];

function renderHome() {
  return render(
    <MemoryRouter>
      <Home />
    </MemoryRouter>,
  );
}

function mockFetchOk(data: unknown) {
  vi.stubGlobal(
    'fetch',
    vi.fn(() => Promise.resolve({ ok: true, json: () => Promise.resolve(data) })),
  );
}

beforeEach(() => {
  vi.stubGlobal('fetch', vi.fn());
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('Home', () => {
  it('renders a card for each category with links', async () => {
    mockFetchOk(MATERIALS);
    renderHome();

    const brickLink = await screen.findByRole('link', { name: /isht turlari/ });
    expect(brickLink).toHaveAttribute('href', '/materials/brick');
    expect(screen.getByRole('link', { name: /Pol materiallari/ })).toHaveAttribute(
      'href',
      '/materials/floor',
    );
  });

  it('computes total and category stats once materials load', async () => {
    mockFetchOk(MATERIALS);
    renderHome();

    // total = 3
    expect(await screen.findByText('3+')).toBeInTheDocument();
    // distinct categories = 2
    const label = screen.getByText('Kategoriya');
    expect(label.previousElementSibling).toHaveTextContent('2');
  });

  it('shows per-category material counts', async () => {
    mockFetchOk(MATERIALS);
    renderHome();

    const brickCard = (await screen.findByRole('link', { name: /isht turlari/ }));
    expect(within(brickCard).getByText('2 ta material')).toBeInTheDocument();
  });

  it('logs and recovers when the fetch fails, still rendering categories', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    vi.stubGlobal(
      'fetch',
      vi.fn(() => Promise.reject(new Error('down'))),
    );
    renderHome();

    expect(await screen.findByRole('link', { name: /isht turlari/ })).toBeInTheDocument();
    // Every category card falls back to a zero count.
    expect(screen.getAllByText('0 ta material')).toHaveLength(3);
  });
});
