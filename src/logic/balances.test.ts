import { sampleState } from '../data/initialState';
import type { Expense, Member } from '../types';
import { calculateBalances, describeBalance } from './balances';
import { formatINR } from './money';

const members: Member[] = [
  { id: 'a', name: 'Asha' },
  { id: 'b', name: 'Bala' },
  { id: 'c', name: 'Chitra' },
];

function makeExpense(overrides: Partial<Expense>): Expense {
  return {
    id: 'x',
    description: 'Test',
    amount: 10000,
    paidBy: 'a',
    date: '2026-03-12',
    category: 'Food',
    split: { type: 'equal', memberIds: ['a', 'b'] },
    ...overrides,
  };
}

function amountsById(balances: ReturnType<typeof calculateBalances>) {
  return Object.fromEntries(balances.map((balance) => [balance.memberId, balance.amount]));
}

describe('calculateBalances', () => {
  it('gives the payer money back and makes the others owe', () => {
    const result = amountsById(calculateBalances(members, [makeExpense({})]));
    expect(result).toEqual({ a: 5000, b: -5000, c: 0 });
  });

  it('lets the payer stay out of the split', () => {
    const groceries = makeExpense({ split: { type: 'equal', memberIds: ['b', 'c'] } });
    const result = amountsById(calculateBalances(members, [groceries]));
    expect(result).toEqual({ a: 10000, b: -5000, c: -5000 });
  });

  it('handles ₹100 split equally between 3', () => {
    const dinner = makeExpense({ split: { type: 'equal', memberIds: ['a', 'b', 'c'] } });
    const result = amountsById(calculateBalances(members, [dinner]));
    expect(result).toEqual({ a: 10000 - 3334, b: -3333, c: -3333 });
  });

  it('adds up to exactly zero for the sample data', () => {
    const balances = calculateBalances(sampleState.members, sampleState.expenses);
    expect(balances.reduce((total, balance) => total + balance.amount, 0)).toBe(0);
  });

  it('is all zero when there are no expenses', () => {
    const balances = calculateBalances(members, []);
    expect(balances.every((balance) => balance.amount === 0)).toBe(true);
  });
});

describe('describeBalance', () => {
  it('describes gets back, owes and settled up', () => {
    expect(describeBalance(125050, formatINR)).toBe('gets back ₹1,250.50');
    expect(describeBalance(-5000, formatINR)).toBe('owes ₹50.00');
    expect(describeBalance(0, formatINR)).toBe('settled up');
  });
});
