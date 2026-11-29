import type { Expense } from '../types';
import { allocate, describeSplit, getExpenseShares } from './split';

function sum(numbers: number[]): number {
  return numbers.reduce((total, n) => total + n, 0);
}

function makeExpense(amount: number, split: Expense['split']): Expense {
  return { id: 'x', description: 'Test', amount, paidBy: 'm1', date: '2026-03-12', category: 'Food', split };
}

describe('allocate', () => {
  it('splits ₹100 between 3 as 33.34 + 33.33 + 33.33', () => {
    expect(allocate(10000, [1, 1, 1])).toEqual([3334, 3333, 3333]);
  });

  it('gives the extra paise to the first people in the list', () => {
    expect(allocate(10001, [1, 1, 1])).toEqual([3334, 3334, 3333]);
  });

  it('never loses or invents a paisa', () => {
    for (const total of [1, 2, 99, 10000, 149999, 100000000]) {
      for (const people of [1, 2, 3, 4, 5, 7]) {
        const shares = allocate(total, Array(people).fill(1));
        expect(sum(shares)).toBe(total);
      }
    }
  });

  it('handles weights of zero', () => {
    expect(allocate(1000, [0, 0])).toEqual([0, 0]);
    expect(allocate(1000, [0, 1])).toEqual([0, 1000]);
  });
});

describe('getExpenseShares', () => {
  it('splits equally', () => {
    const shares = getExpenseShares(makeExpense(10000, { type: 'equal', memberIds: ['m1', 'm2', 'm3'] }));
    expect(shares).toEqual({ m1: 3334, m2: 3333, m3: 3333 });
  });

  it('uses exact amounts as they are', () => {
    const shares = getExpenseShares(makeExpense(75000, { type: 'exact', shares: { m1: 50000, m2: 25000 } }));
    expect(shares).toEqual({ m1: 50000, m2: 25000 });
  });

  it('splits by percentage and keeps the total exact', () => {
    // The airport cab from the sample data: ₹1,499.99 at 33.33 / 33.33 / 33.34
    const shares = getExpenseShares(
      makeExpense(149999, { type: 'percent', shares: { m1: 33.33, m2: 33.33, m3: 33.34 } }),
    );
    expect(shares).toEqual({ m1: 49995, m2: 49995, m3: 50009 });
    expect(sum(Object.values(shares))).toBe(149999);
  });
});

describe('describeSplit', () => {
  it('describes each split type', () => {
    expect(describeSplit({ type: 'equal', memberIds: ['a', 'b', 'c', 'd'] })).toBe('Equally, 4 people');
    expect(describeSplit({ type: 'equal', memberIds: ['a'] })).toBe('Equally, 1 person');
    expect(describeSplit({ type: 'exact', shares: { a: 1, b: 2 } })).toBe('Exact, 2 people');
    expect(describeSplit({ type: 'percent', shares: { a: 50, b: 50 } })).toBe('Percentages, 2 people');
  });
});
