import type { Expense, Member, Split, TripState } from '../types';
import { isCategory } from '../types';

// Checks unknown data (JSON file, localStorage) without using type casts.

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((item) => typeof item === 'string');
}

function parseShares(value: unknown): Record<string, number> | null {
  if (!isRecord(value)) return null;
  const shares: Record<string, number> = {};
  for (const [id, share] of Object.entries(value)) {
    if (typeof share !== 'number' || !Number.isFinite(share)) return null;
    shares[id] = share;
  }
  return shares;
}

function parseSplit(value: unknown): Split | null {
  if (!isRecord(value)) return null;

  if (value.type === 'equal') {
    return isStringArray(value.memberIds) ? { type: 'equal', memberIds: value.memberIds } : null;
  }
  if (value.type === 'exact' || value.type === 'percent') {
    const shares = parseShares(value.shares);
    return shares ? { type: value.type, shares } : null;
  }
  return null;
}

function parseMember(value: unknown): Member | null {
  if (!isRecord(value)) return null;
  if (typeof value.id !== 'string' || typeof value.name !== 'string') return null;
  return { id: value.id, name: value.name };
}

function parseExpense(value: unknown): Expense | null {
  if (!isRecord(value)) return null;
  const { id, description, amount, paidBy, date, category } = value;

  if (typeof id !== 'string' || typeof description !== 'string') return null;
  if (typeof amount !== 'number' || !Number.isInteger(amount)) return null;
  if (typeof paidBy !== 'string') return null;
  if (typeof date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(date)) return null;
  if (typeof category !== 'string' || !isCategory(category)) return null;

  const split = parseSplit(value.split);
  if (!split) return null;

  return { id, description, amount, paidBy, date, category, split };
}

// Returns the checked state, or null if anything in it is wrong.
export function parseState(value: unknown): TripState | null {
  if (!isRecord(value) || !Array.isArray(value.members) || !Array.isArray(value.expenses)) return null;

  const members: Member[] = [];
  for (const item of value.members) {
    const member = parseMember(item);
    if (!member) return null;
    members.push(member);
  }

  const expenses: Expense[] = [];
  for (const item of value.expenses) {
    const expense = parseExpense(item);
    if (!expense) return null;
    expenses.push(expense);
  }

  return { members, expenses };
}
