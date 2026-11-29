import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderApp } from '../test/renderApp';

describe('Add expense form', () => {
  it('shows an error next to every broken field and saves nothing', async () => {
    const user = userEvent.setup();
    const store = renderApp('/expenses/new');
    const countBefore = store.getState().trip.expenses.length;

    await user.click(screen.getByRole('button', { name: 'Save' }));

    expect(screen.getByText('Description is required')).toBeInTheDocument();
    expect(screen.getByText('Amount is required')).toBeInTheDocument();
    expect(screen.getByText('Choose who paid')).toBeInTheDocument();
    expect(screen.getByText('Choose a category')).toBeInTheDocument();
    expect(screen.getByLabelText('Description')).toHaveAccessibleDescription('Description is required');
    expect(store.getState().trip.expenses).toHaveLength(countBefore);
    expect(screen.getByRole('heading', { name: 'Add expense' })).toBeInTheDocument();
  });

  it('shows the negative amount message', async () => {
    const user = userEvent.setup();
    renderApp('/expenses/new');

    await user.type(screen.getByLabelText('Amount (₹)'), '-20');
    await user.click(screen.getByRole('button', { name: 'Save' }));

    expect(screen.getByText('Amount must be more than ₹0')).toBeInTheDocument();
  });

  it('shows how much is left to assign for exact amounts', async () => {
    const user = userEvent.setup();
    const store = renderApp('/expenses/new');
    const countBefore = store.getState().trip.expenses.length;

    await user.type(screen.getByLabelText('Description'), 'Dinner');
    await user.type(screen.getByLabelText('Amount (₹)'), '100');
    await user.selectOptions(screen.getByLabelText('Paid by'), 'Aarav');
    await user.selectOptions(screen.getByLabelText('Category'), 'Food');
    await user.selectOptions(screen.getByLabelText('Split'), 'exact');
    await user.type(screen.getByLabelText('Aarav'), '50');
    await user.type(screen.getByLabelText('Diya'), '37.50');
    await user.click(screen.getByRole('button', { name: 'Save' }));

    expect(screen.getByText('₹12.50 left to assign')).toBeInTheDocument();
    expect(store.getState().trip.expenses).toHaveLength(countBefore);
  });

  it('saves a valid expense, goes to Expenses and shows a message', async () => {
    const user = userEvent.setup();
    const store = renderApp('/expenses/new');
    const countBefore = store.getState().trip.expenses.length;

    await user.type(screen.getByLabelText('Description'), 'Fish thali');
    await user.type(screen.getByLabelText('Amount (₹)'), '1250.50');
    await user.selectOptions(screen.getByLabelText('Paid by'), 'Diya');
    await user.selectOptions(screen.getByLabelText('Category'), 'Food');
    await user.click(screen.getByLabelText('Rohan')); // untick Rohan
    await user.click(screen.getByRole('button', { name: 'Save' }));

    const expenses = store.getState().trip.expenses;
    expect(expenses).toHaveLength(countBefore + 1);
    const saved = expenses[expenses.length - 1];
    expect(saved.description).toBe('Fish thali');
    expect(saved.amount).toBe(125050);
    expect(saved.paidBy).toBe('m2');
    expect(saved.split).toEqual({ type: 'equal', memberIds: ['m1', 'm2', 'm3', 'm4'] });

    expect(screen.getByRole('heading', { name: 'Expenses' })).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent('was added');
    expect(screen.getByText('Fish thali')).toBeInTheDocument();
  });

  it('goes back without saving when Cancel is pressed', async () => {
    const user = userEvent.setup();
    const store = renderApp('/expenses/new');
    const countBefore = store.getState().trip.expenses.length;

    await user.type(screen.getByLabelText('Description'), 'Never saved');
    await user.click(screen.getByRole('button', { name: 'Cancel' }));

    expect(store.getState().trip.expenses).toHaveLength(countBefore);
  });
});
