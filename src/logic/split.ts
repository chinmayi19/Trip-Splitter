import type { Expense, Split } from '../types';

// Splits `total` paise in proportion to `weights` without losing or inventing a paisa.
//
// Extra-paisa rule (used everywhere): every person first gets the rounded-down
// share. The paise left over go one each to the people with the biggest
// fractional remainder. If remainders are tied, the person listed first wins.
// So 100.00 split between 3 people is 33.34 + 33.33 + 33.33.
export function allocate(total: number, weights: number[]): number[] {
  const weightSum = weights.reduce((sum, weight) => sum + weight, 0);
  if (weightSum === 0) return weights.map(() => 0);

  const remainders = weights.map((weight) => (total * weight) % weightSum);
  // Subtracting the remainder first keeps the division exact (no floating point error).
  const shares = weights.map((weight, i) => (total * weight - remainders[i]) / weightSum);

  let leftover = total - shares.reduce((sum, share) => sum + share, 0);
  const order = remainders
    .map((remainder, index) => ({ remainder, index }))
    .sort((a, b) => b.remainder - a.remainder || a.index - b.index);

  for (const { index } of order) {
    if (leftover <= 0) break;
    shares[index] += 1;
    leftover -= 1;
  }
  return shares;
}

// Percentages are turned into hundredths of a percent (33.33 -> 3333) so they are whole numbers.
export function percentToHundredths(percent: number): number {
  return Math.round(percent * 100);
}

// How many paise each member owes for one expense. Key = member id.
export function getExpenseShares(expense: Expense): Record<string, number> {
  const split: Split = expense.split;
  const result: Record<string, number> = {};

  if (split.type === 'equal') {
    const amounts = allocate(expense.amount, split.memberIds.map(() => 1));
    split.memberIds.forEach((id, i) => {
      result[id] = amounts[i];
    });
  } else if (split.type === 'exact') {
    Object.assign(result, split.shares);
  } else {
    const entries = Object.entries(split.shares);
    const amounts = allocate(
      expense.amount,
      entries.map(([, percent]) => percentToHundredths(percent)),
    );
    entries.forEach(([id], i) => {
      result[id] = amounts[i];
    });
  }
  return result;
}

// Text for the table, e.g. "Equally, 4 people"
export function describeSplit(split: Split): string {
  const count = split.type === 'equal' ? split.memberIds.length : Object.keys(split.shares).length;
  const people = count === 1 ? '1 person' : `${count} people`;
  const label = split.type === 'equal' ? 'Equally' : split.type === 'exact' ? 'Exact' : 'Percentages';
  return `${label}, ${people}`;
}
