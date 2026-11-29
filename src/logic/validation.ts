import type { NewExpense, SplitType } from '../types';
import { isCategory } from '../types';
import { formatINR, parseDecimal } from './money';
import type { ParseResult } from './money';

// Everything in the form is plain text until we validate it.
export interface FormValues {
  description: string;
  amount: string;
  paidBy: string;
  date: string;
  category: string;
  splitType: SplitType;
  equalMembers: string[]; // selected member ids
  exactShares: Record<string, string>; // member id -> rupees text
  percentShares: Record<string, string>; // member id -> percent text
}

export interface FormErrors {
  description?: string;
  amount?: string;
  paidBy?: string;
  date?: string;
  category?: string;
  split?: string; // message for the whole split section
  shares: Record<string, string>; // message for one member's input
}

const MAX_AMOUNT = 100000000; // ₹10,00,000 in paise

export function hasErrors(errors: FormErrors): boolean {
  const { shares, ...single } = errors;
  return Object.values(single).some(Boolean) || Object.keys(shares).length > 0;
}

// Today as YYYY-MM-DD in the user's own timezone.
export function todayString(): string {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${now.getFullYear()}-${month}-${day}`;
}

function amountError(result: ParseResult): string | undefined {
  if (result.kind === 'empty') return 'Amount is required';
  if (result.kind === 'negative') return 'Amount must be more than ₹0';
  if (result.kind === 'invalid') return 'Enter a valid amount, like 1250.50';
  if (result.kind === 'too_many_decimals') return 'Amount can have at most 2 decimals';
  if (result.value <= 0) return 'Amount must be more than ₹0';
  if (result.value > MAX_AMOUNT) return `Amount can be at most ${formatINR(MAX_AMOUNT)}`;
  return undefined;
}

function exactShareError(result: ParseResult): string | undefined {
  if (result.kind === 'negative') return 'Must be ₹0 or more';
  if (result.kind === 'invalid') return 'Enter a valid amount';
  if (result.kind === 'too_many_decimals') return 'At most 2 decimals';
  return undefined; // an empty box counts as ₹0
}

function percentShareError(result: ParseResult): string | undefined {
  if (result.kind === 'negative') return 'Must be between 0 and 100';
  if (result.kind === 'invalid') return 'Enter a valid percentage';
  if (result.kind === 'too_many_decimals') return 'At most 2 decimals';
  if (result.kind === 'ok' && result.value > 10000) return 'Must be between 0 and 100';
  return undefined; // an empty box counts as 0%
}

function validateExactSplit(values: FormValues, memberIds: string[], errors: FormErrors, amount: ParseResult) {
  let total = 0;
  for (const id of memberIds) {
    const result = parseDecimal(values.exactShares[id] ?? '');
    const message = exactShareError(result);
    if (message) errors.shares[id] = message;
    else if (result.kind === 'ok') total += result.value;
  }

  // Only compare with the amount once every box is fine and the amount itself is valid.
  if (Object.keys(errors.shares).length > 0 || amount.kind !== 'ok' || amountError(amount)) return;
  if (total < amount.value) errors.split = `${formatINR(amount.value - total)} left to assign`;
  if (total > amount.value) errors.split = `${formatINR(total - amount.value)} over the amount`;
}

function validatePercentSplit(values: FormValues, memberIds: string[], errors: FormErrors) {
  let total = 0; // in hundredths of a percent
  for (const id of memberIds) {
    const result = parseDecimal(values.percentShares[id] ?? '');
    const message = percentShareError(result);
    if (message) errors.shares[id] = message;
    else if (result.kind === 'ok') total += result.value;
  }

  if (Object.keys(errors.shares).length > 0) return;
  if (total !== 10000) errors.split = `Percentages add up to ${total / 100}%, they must add up to 100%`;
}

export function validateExpenseForm(values: FormValues, memberIds: string[], today: string): FormErrors {
  const errors: FormErrors = { shares: {} };

  const description = values.description.trim();
  if (description === '') errors.description = 'Description is required';
  else if (description.length > 60) errors.description = 'Description can be at most 60 characters';

  const amount = parseDecimal(values.amount);
  errors.amount = amountError(amount);

  if (!memberIds.includes(values.paidBy)) errors.paidBy = 'Choose who paid';

  if (values.date === '') errors.date = 'Date is required';
  else if (values.date > today) errors.date = 'Date cannot be in the future';

  if (!isCategory(values.category)) errors.category = 'Choose a category';

  if (values.splitType === 'equal') {
    if (values.equalMembers.length === 0) errors.split = 'Select at least one member';
  } else if (values.splitType === 'exact') {
    validateExactSplit(values, memberIds, errors, amount);
  } else {
    validatePercentSplit(values, memberIds, errors);
  }

  // Remove keys that are undefined so hasErrors stays simple.
  for (const key of ['description', 'amount', 'paidBy', 'date', 'category', 'split'] as const) {
    if (errors[key] === undefined) delete errors[key];
  }
  return errors;
}

// Turns valid form text into an expense. Returns null if something is still wrong.
export function buildExpense(values: FormValues, memberIds: string[]): NewExpense | null {
  const amount = parseDecimal(values.amount);
  if (amount.kind !== 'ok' || !isCategory(values.category)) return null;

  // Keep members in the trip's order so the extra paisa rule is predictable.
  if (values.splitType === 'equal') {
    const selected = memberIds.filter((id) => values.equalMembers.includes(id));
    return {
      description: values.description.trim(),
      amount: amount.value,
      paidBy: values.paidBy,
      date: values.date,
      category: values.category,
      split: { type: 'equal', memberIds: selected },
    };
  }

  const texts = values.splitType === 'exact' ? values.exactShares : values.percentShares;
  const shares: Record<string, number> = {};
  for (const id of memberIds) {
    const result = parseDecimal(texts[id] ?? '');
    if (result.kind === 'ok' && result.value > 0) {
      // exact: paise, percent: hundredths of a percent -> percent
      shares[id] = values.splitType === 'exact' ? result.value : result.value / 100;
    }
  }

  return {
    description: values.description.trim(),
    amount: amount.value,
    paidBy: values.paidBy,
    date: values.date,
    category: values.category,
    split: { type: values.splitType, shares },
  };
}
