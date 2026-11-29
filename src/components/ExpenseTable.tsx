import { useState } from 'react';
import { formatINR } from '../logic/money';
import { describeSplit } from '../logic/split';
import type { Expense, Member } from '../types';

interface Props {
  expenses: Expense[];
  members: Member[];
  onDelete: (id: string) => void;
}

export default function ExpenseTable({ expenses, members, onDelete }: Props) {
  // Which expense is waiting for "Yes, delete" (null = none)
  const [confirmingId, setConfirmingId] = useState<string | null>(null);

  function memberName(id: string): string {
    return members.find((member) => member.id === id)?.name ?? 'Unknown';
  }

  return (
    <div className="table-wrapper">
      <table>
        <caption className="visually-hidden">Expenses, newest first</caption>
        <thead>
          <tr>
            <th scope="col">Date</th>
            <th scope="col">Description</th>
            <th scope="col">Category</th>
            <th scope="col">Paid by</th>
            <th scope="col" className="number">
              Amount
            </th>
            <th scope="col">Split</th>
            <th scope="col">
              <span className="visually-hidden">Actions</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {expenses.map((expense) => (
            <tr key={expense.id}>
              <td>{expense.date}</td>
              <td>{expense.description}</td>
              <td>{expense.category}</td>
              <td>{memberName(expense.paidBy)}</td>
              <td className="number">{formatINR(expense.amount)}</td>
              <td>{describeSplit(expense.split)}</td>
              <td>
                {confirmingId === expense.id ? (
                  <span className="confirm">
                    <button
                      type="button"
                      className="danger"
                      aria-label={`Yes, delete ${expense.description}`}
                      onClick={() => {
                        onDelete(expense.id);
                        setConfirmingId(null);
                      }}
                    >
                      Yes, delete
                    </button>
                    <button type="button" onClick={() => setConfirmingId(null)}>
                      Keep
                    </button>
                  </span>
                ) : (
                  <button
                    type="button"
                    aria-label={`Delete ${expense.description}`}
                    onClick={() => setConfirmingId(expense.id)}
                  >
                    Delete
                  </button>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
