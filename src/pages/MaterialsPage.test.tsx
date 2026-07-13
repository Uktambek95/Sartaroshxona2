import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import MaterialsPage from './MaterialsPage';

const MATERIALS = [
  {
    id: 1,
    category: 'brick',
    name: 'Gazoblok',
    unit: 'm³',
    min_price: 100,
    max_price: 300,
    avg_price: 200,
    recommendation: 'Yaxshi',
    alternative: 'Penoblok',
    icon: '🧱',
  },
  {
    id: 2,
    category: 'brick',
    name: 'Pishgan gisht',
    unit: 'dona',
    min_price: 1000,
    max_price: 3000,
    avg_price: 2000,
    recommendation: 'Chidamli',
    alternative: 'Shlakablok',
    icon: '🧱',
  },
];

function renderPage(category = 'brick') {
  return render(
    <MemoryRouter initialEntries={[`/materials/${category}`]}>
      <Routes>
        <Route path="/materials/:category" element={<MaterialsPage />} />
      </Routes>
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

describe('MaterialsPage', () => {
  it('fetches the category and renders the returned materials', async () => {
    mockFetchOk(MATERIALS);
    renderPage('brick');

    expect(await screen.findByText('Gazoblok')).toBeInTheDocument();
    expect(screen.getByText('Pishgan gisht')).toBeInTheDocument();
    expect(fetch).toHaveBeenCalledWith('/api/materials?category=brick');
  });

  it('shows the category-specific title', async () => {
    mockFetchOk(MATERIALS);
    renderPage('floor');
    expect(await screen.findByRole('heading', { name: 'Pol materiallari' })).toBeInTheDocument();
  });

  it('falls back to the brick title for an unknown category', async () => {
    mockFetchOk([]);
    renderPage('unknown-category');
    expect(await screen.findByRole('heading', { name: "G'isht turlari" })).toBeInTheDocument();
  });

  it('filters materials by the search query (case-insensitive)', async () => {
    mockFetchOk(MATERIALS);
    renderPage('brick');
    await screen.findByText('Gazoblok');

    await userEvent.type(screen.getByPlaceholderText('Material qidirish...'), 'pishgan');

    expect(screen.queryByText('Gazoblok')).not.toBeInTheDocument();
    expect(screen.getByText('Pishgan gisht')).toBeInTheDocument();
  });

  it('shows an empty state when the search matches nothing', async () => {
    mockFetchOk(MATERIALS);
    renderPage('brick');
    await screen.findByText('Gazoblok');

    await userEvent.type(screen.getByPlaceholderText('Material qidirish...'), 'zzz');
    expect(screen.getByText('Material topilmadi')).toBeInTheDocument();
  });

  it('renders an error message when the request fails', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(() => Promise.resolve({ ok: false })),
    );
    renderPage('brick');
    expect(await screen.findByText(/Ma'lumot yuklanmadi/)).toBeInTheDocument();
  });

  it('toggles the recommendation / alternative details', async () => {
    mockFetchOk([MATERIALS[0]]);
    renderPage('brick');
    await screen.findByText('Gazoblok');

    expect(screen.queryByText('Yaxshi')).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: /Tavsiya va alternativa/ }));
    expect(screen.getByText('Yaxshi')).toBeInTheDocument();
    expect(screen.getByText('Penoblok')).toBeInTheDocument();
  });
});
