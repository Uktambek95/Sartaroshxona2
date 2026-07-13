import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import LoadingSpinner from './LoadingSpinner';

describe('LoadingSpinner', () => {
  it('shows the default label when none is provided', () => {
    render(<LoadingSpinner />);
    expect(screen.getByText('Yuklanmoqda...')).toBeInTheDocument();
  });

  it('shows a custom label when provided', () => {
    render(<LoadingSpinner label="Materiallar yuklanmoqda..." />);
    expect(screen.getByText('Materiallar yuklanmoqda...')).toBeInTheDocument();
  });
});
