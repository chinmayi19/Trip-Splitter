import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderApp } from '../test/renderApp';

describe('Expenses page', () => {
  it('shows balances and expenses with the newest date first', () => {
    renderApp('/');

    expect(screen.getAllByRole('listitem').length).toBeGreaterThanOrEqual(5);
    const rows = screen.getAllByRole('row');
    // rows[0] is the header row
    expect(within(rows[1]).getByText('Airport cab')).toBeInTheDocument();
    expect(within(rows[rows.length - 1]).getByText('Beach shack dinner')).toBeInTheDocument();
  });

  it('filters by category and shows the total of what is shown', async () => {
    const user = userEvent.setup();
    renderApp('/');

    await user.selectOptions(screen.getByLabelText('Category'), 'Food');

    // Beach shack dinner ₹3,250.00 + Groceries ₹1,000.00
    expect(screen.getByText('₹4,250.00')).toBeInTheDocument();
    expect(screen.queryByText('Villa booking')).not.toBeInTheDocument();
  });

  it('shows an empty state for a category with no expenses', async () => {
    const user = userEvent.setup();
    renderApp('/');

    await user.selectOptions(screen.getByLabelText('Category'), 'Other');

    expect(screen.getByText('No expenses in the Other category.')).toBeInTheDocument();
  });

  it('deletes an expense only after confirmation and updates the balances', async () => {
    const user = userEvent.setup();
    const store = renderApp('/');

    await user.click(screen.getByRole('button', { name: 'Delete Villa booking' }));
    expect(store.getState().trip.expenses).toHaveLength(6); // not deleted yet

    await user.click(screen.getByRole('button', { name: 'Yes, delete Villa booking' }));
    expect(store.getState().trip.expenses).toHaveLength(5);
    expect(screen.queryByText('Villa booking')).not.toBeInTheDocument();
  });

  it('shows "settled up" and an empty state when there are no expenses', () => {
    renderApp('/', { members: [{ id: 'm1', name: 'Aarav' }], expenses: [] });

    expect(screen.getByText(/No expenses yet/)).toBeInTheDocument();
    expect(screen.getByText(/settled up/)).toBeInTheDocument();
  });
});
