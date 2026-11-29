import type { Balance, Expense, Member } from '../types';
import { getExpenseShares } from './split';

// Balance = what the member paid - their share of every expense they are part of.
// Positive: gets money back. Negative: owes money.
export function calculateBalances(members: Member[], expenses: Expense[]): Balance[] {
  const totals: Record<string, number> = {};
  for (const member of members) totals[member.id] = 0;

  for (const expense of expenses) {
    totals[expense.paidBy] = (totals[expense.paidBy] ?? 0) + expense.amount;

    const shares = getExpenseShares(expense);
    for (const [memberId, share] of Object.entries(shares)) {
      totals[memberId] = (totals[memberId] ?? 0) - share;
    }
  }

  return members.map((member) => ({
    memberId: member.id,
    name: member.name,
    amount: totals[member.id],
  }));
}

export function describeBalance(amount: number, format: (paise: number) => string): string {
  if (amount > 0) return `gets back ${format(amount)}`;
  if (amount < 0) return `owes ${format(-amount)}`;
  return 'settled up';
}
