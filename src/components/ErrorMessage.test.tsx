import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import ErrorMessage from './ErrorMessage';

describe('ErrorMessage', () => {
  it('renders the provided message', () => {
    render(<ErrorMessage message="Xatolik yuz berdi" />);
    expect(screen.getByText(/Xatolik yuz berdi/)).toBeInTheDocument();
  });

  it('renders a warning icon alongside the message', () => {
    render(<ErrorMessage message="boom" />);
    expect(screen.getByText(/⚠️ boom/)).toBeInTheDocument();
  });
});
