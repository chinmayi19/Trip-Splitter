import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import BalanceList from '../components/BalanceList';
import ExpenseTable from '../components/ExpenseTable';
import { calculateBalances } from '../logic/balances';
import { formatINR } from '../logic/money';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { deleteExpense } from '../store/tripSlice';
import { CATEGORIES, isCategory } from '../types';
import type { Category } from '../types';

type Filter = 'All' | Category;

// The "expense added" message arrives through the router's location state.
function readMessage(state: unknown): string | null {
  if (typeof state === 'object' && state !== null && 'message' in state && typeof state.message === 'string') {
    return state.message;
  }
  return null;
}

export default function ExpensesPage() {
  const dispatch = useAppDispatch();
  const members = useAppSelector((state) => state.trip.members);
  const expenses = useAppSelector((state) => state.trip.expenses);

  // The filter only matters on this page, so it is local state, not Redux.
  const [filter, setFilter] = useState<Filter>('All');

  const location = useLocation();
  const navigate = useNavigate();
  const [message] = useState(() => readMessage(location.state));

  // Clear the message from the history so it does not come back on reload.
  useEffect(() => {
    if (message) navigate('.', { replace: true, state: null });
  }, [message, navigate]);

  // Balances always use ALL expenses. The filter only changes the table.
  const balances = calculateBalances(members, expenses);

  const shown = expenses
    .filter((expense) => filter === 'All' || expense.category === filter)
    .sort((a, b) => b.date.localeCompare(a.date));
  const shownTotal = shown.reduce((sum, expense) => sum + expense.amount, 0);

  function handleFilterChange(value: string) {
    if (value === 'All' || isCategory(value)) setFilter(value);
  }

  return (
    <section>
      <h1>Expenses</h1>

      {message && (
        <p role="status" className="notice">
          {message}
        </p>
      )}

      <BalanceList balances={balances} />

      <h2>All expenses</h2>
      <div className="toolbar">
        <label>
          Category{' '}
          <select value={filter} onChange={(event) => handleFilterChange(event.target.value)}>
            <option value="All">All</option>
            {CATEGORIES.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
        </label>
        <p className="total">
          Total shown: <strong>{formatINR(shownTotal)}</strong>
        </p>
      </div>

      {expenses.length === 0 ? (
        <p className="empty">
          No expenses yet. <Link to="/expenses/new">Add the first expense</Link>.
        </p>
      ) : shown.length === 0 ? (
        <p className="empty">No expenses in the {filter} category.</p>
      ) : (
        <ExpenseTable expenses={shown} members={members} onDelete={(id) => dispatch(deleteExpense(id))} />
      )}
    </section>
  );
}
