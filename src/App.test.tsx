import { screen } from '@testing-library/react';
import { renderApp } from './test/renderApp';

describe('Navigation', () => {
  it('marks the current page in the navbar', () => {
    renderApp('/expenses/new');
    expect(screen.getByRole('link', { name: 'Add expense' })).toHaveAttribute('aria-current', 'page');
    expect(screen.getByRole('link', { name: 'Expenses' })).not.toHaveAttribute('aria-current');
  });

  it('shows "Page not found" with a link back to Expenses', () => {
    renderApp('/nothing-here');
    expect(screen.getByRole('heading', { name: 'Page not found' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Back to Expenses' })).toHaveAttribute('href', '/');
  });
});
