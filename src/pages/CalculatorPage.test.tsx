import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import CalculatorPage from './CalculatorPage';

const MATERIALS = [
  {
    id: 1,
    category: 'brick',
    name: 'Gazoblok',
    unit: 'm³',
    min_price: 100,
    max_price: 300,
    avg_price: 200,
    recommendation: 'r',
    alternative: 'a',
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
    recommendation: 'r',
    alternative: 'a',
    icon: '🪵',
  },
];

function renderPage() {
  return render(
    <MemoryRouter>
      <CalculatorPage />
    </MemoryRouter>,
  );
}

function mockFetchOk(data: unknown) {
  vi.stubGlobal(
    'fetch',
    vi.fn(() => Promise.resolve({ ok: true, json: () => Promise.resolve(data) })),
  );
}

async function addMaterial(id: string) {
  await userEvent.selectOptions(screen.getByRole('combobox'), id);
  await userEvent.click(screen.getByRole('button', { name: /shish/i }));
}

const EMPTY_CART = /Hozircha material/;

beforeEach(() => {
  mockFetchOk(MATERIALS);
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('CalculatorPage', () => {
  it('shows an empty-cart state after materials load', async () => {
    renderPage();
    expect(await screen.findByText(EMPTY_CART)).toBeInTheDocument();
  });

  it('adds a selected material to the cart and shows the totals panel', async () => {
    renderPage();
    await screen.findByText(EMPTY_CART);

    await addMaterial('1');

    expect(screen.getByRole('heading', { name: 'Gazoblok' })).toBeInTheDocument();
    expect(screen.getByText('Umumiy hisob-kitob')).toBeInTheDocument();
    expect(screen.queryByText(EMPTY_CART)).not.toBeInTheDocument();
  });

  it('merges quantities when the same material is added twice', async () => {
    renderPage();
    await screen.findByText(EMPTY_CART);

    await addMaterial('1');
    await addMaterial('1');

    // Only one cart row for the material.
    expect(screen.getAllByRole('heading', { name: 'Gazoblok' })).toHaveLength(1);
    const row = screen.getByRole('heading', { name: 'Gazoblok' }).closest('div.bg-white')!;
    expect(within(row as HTMLElement).getByText('2')).toBeInTheDocument();
  });

  it('increments and decrements quantity with the +/- controls (min 1)', async () => {
    renderPage();
    await screen.findByText(EMPTY_CART);
    await addMaterial('1');

    const row = screen.getByRole('heading', { name: 'Gazoblok' }).closest('div.bg-white')!;
    const scoped = within(row as HTMLElement);

    await userEvent.click(scoped.getByRole('button', { name: '+' }));
    expect(scoped.getByText('2')).toBeInTheDocument();

    await userEvent.click(scoped.getByRole('button', { name: '−' }));
    await userEvent.click(scoped.getByRole('button', { name: '−' }));
    // Quantity is clamped at a minimum of 1.
    expect(scoped.getByText('1')).toBeInTheDocument();
  });

  it('removes a material from the cart', async () => {
    renderPage();
    await screen.findByText(EMPTY_CART);
    await addMaterial('1');

    const row = screen.getByRole('heading', { name: 'Gazoblok' }).closest('div.bg-white')!;
    const removeBtn = within(row as HTMLElement).getAllByRole('button').at(-1)!;
    await userEvent.click(removeBtn);

    expect(screen.queryByRole('heading', { name: 'Gazoblok' })).not.toBeInTheDocument();
    expect(screen.getByText(EMPTY_CART)).toBeInTheDocument();
  });
});
