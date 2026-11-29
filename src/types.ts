export const CATEGORIES = ['Food', 'Travel', 'Stay', 'Activities', 'Other'] as const;
export type Category = (typeof CATEGORIES)[number];

export const SPLIT_TYPES = ['equal', 'exact', 'percent'] as const;
export type SplitType = (typeof SPLIT_TYPES)[number];

export interface Member {
  id: string;
  name: string;
}

// Told apart by the "type" field.
export type Split =
  | { type: 'equal'; memberIds: string[] }
  | { type: 'exact'; shares: Record<string, number> } // paise per member
  | { type: 'percent'; shares: Record<string, number> }; // percent per member

export interface Expense {
  id: string;
  description: string;
  amount: number; // paise
  paidBy: string; // member id
  date: string; // YYYY-MM-DD
  category: Category;
  split: Split;
}

export type NewExpense = Omit<Expense, 'id'>;

export interface TripState {
  members: Member[];
  expenses: Expense[];
}

export interface Balance {
  memberId: string;
  name: string;
  amount: number; // paise. Positive = gets back, negative = owes
}

export function isCategory(value: string): value is Category {
  return CATEGORIES.some((category) => category === value);
}

export function isSplitType(value: string): value is SplitType {
  return SPLIT_TYPES.some((type) => type === value);
}
