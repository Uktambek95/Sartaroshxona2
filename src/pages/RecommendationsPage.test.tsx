import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import RecommendationsPage from './RecommendationsPage';

const MATERIALS = [
  {
    id: 1,
    category: 'brick',
    name: 'Gazoblok',
    unit: 'm³',
    min_price: 100,
    max_price: 300,
    avg_price: 200,
    recommendation: 'Gisht tavsiya',
    alternative: 'Gisht alternativa',
    icon: '🧱',
  },
  {
    id: 2,
    category: 'floor',
    name: 'Laminat',
    unit: 'm²',
    min_price: 50,
    max_price: 150,
    avg_price: 100,
    recommendation: 'Pol tavsiya',
    alternative: 'Pol alternativa',
    icon: '🪵',
  },
];

function renderPage() {
  return render(
    <MemoryRouter>
      <RecommendationsPage />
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

describe('RecommendationsPage', () => {
  it('renders every material with its recommendation and alternative', async () => {
    mockFetchOk(MATERIALS);
    renderPage();

    expect(await screen.findByText('Gazoblok')).toBeInTheDocument();
    expect(screen.getByText('Gisht tavsiya')).toBeInTheDocument();
    expect(screen.getByText('Pol alternativa')).toBeInTheDocument();
  });

  it('filters the list to the selected category', async () => {
    mockFetchOk(MATERIALS);
    renderPage();
    await screen.findByText('Gazoblok');

    await userEvent.click(screen.getByRole('button', { name: 'Pol' }));

    expect(screen.queryByText('Gazoblok')).not.toBeInTheDocument();
    expect(screen.getByText('Laminat')).toBeInTheDocument();
  });

  it('restores the full list when "Barchasi" is selected', async () => {
    mockFetchOk(MATERIALS);
    renderPage();
    await screen.findByText('Gazoblok');

    await userEvent.click(screen.getByRole('button', { name: 'Pol' }));
    expect(screen.queryByText('Gazoblok')).not.toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'Barchasi' }));
    expect(screen.getByText('Gazoblok')).toBeInTheDocument();
    expect(screen.getByText('Laminat')).toBeInTheDocument();
  });

  it('shows an error message when the fetch rejects', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(() => Promise.reject(new Error('tarmoq xatosi'))),
    );
    renderPage();
    expect(await screen.findByText(/tarmoq xatosi/)).toBeInTheDocument();
  });
});
