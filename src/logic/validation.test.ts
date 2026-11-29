import type { FormValues } from './validation';
import { buildExpense, hasErrors, validateExpenseForm } from './validation';

const memberIds = ['m1', 'm2', 'm3'];
const today = '2026-06-01';

const validValues: FormValues = {
  description: 'Dinner',
  amount: '100',
  paidBy: 'm1',
  date: '2026-05-30',
  category: 'Food',
  splitType: 'equal',
  equalMembers: ['m1', 'm2'],
  exactShares: {},
  percentShares: {},
};

function validate(changes: Partial<FormValues>) {
  return validateExpenseForm({ ...validValues, ...changes }, memberIds, today);
}

describe('validateExpenseForm', () => {
  it('accepts a valid form', () => {
    expect(hasErrors(validate({}))).toBe(false);
  });

  it('checks the description', () => {
    expect(validate({ description: '   ' }).description).toBe('Description is required');
    expect(validate({ description: 'a'.repeat(61) }).description).toBeDefined();
    expect(validate({ description: 'a'.repeat(60) }).description).toBeUndefined();
  });

  it('checks the amount', () => {
    expect(validate({ amount: '' }).amount).toBe('Amount is required');
    expect(validate({ amount: '-5' }).amount).toBe('Amount must be more than ₹0');
    expect(validate({ amount: '0' }).amount).toBe('Amount must be more than ₹0');
    expect(validate({ amount: '10.999' }).amount).toBe('Amount can have at most 2 decimals');
    expect(validate({ amount: '1000000.01' }).amount).toBeDefined();
    expect(validate({ amount: '1000000' }).amount).toBeUndefined();
  });

  it('checks paid by, date and category', () => {
    const errors = validate({ paidBy: '', date: '', category: '' });
    expect(errors.paidBy).toBeDefined();
    expect(errors.date).toBe('Date is required');
    expect(errors.category).toBeDefined();
  });

  it('does not allow a date in the future', () => {
    expect(validate({ date: '2026-06-02' }).date).toBe('Date cannot be in the future');
    expect(validate({ date: today }).date).toBeUndefined();
  });

  it('needs at least one member for an equal split', () => {
    expect(validate({ equalMembers: [] }).split).toBe('Select at least one member');
  });

  it('says how much is left to assign for exact amounts', () => {
    const errors = validate({
      amount: '100',
      splitType: 'exact',
      exactShares: { m1: '50', m2: '37.50' },
    });
    expect(errors.split).toBe('₹12.50 left to assign');
  });

  it('says how much is over for exact amounts', () => {
    const errors = validate({ splitType: 'exact', exactShares: { m1: '60', m2: '50' } });
    expect(errors.split).toBe('₹10.00 over the amount');
  });

  it('accepts exact amounts that match the total', () => {
    const errors = validate({ splitType: 'exact', exactShares: { m1: '60', m2: '40' } });
    expect(hasErrors(errors)).toBe(false);
  });

  it('shows an error next to a bad exact amount', () => {
    const errors = validate({ splitType: 'exact', exactShares: { m1: '-1', m2: '101' } });
    expect(errors.shares.m1).toBe('Must be ₹0 or more');
    expect(errors.shares.m2).toBeUndefined();
  });

  it('needs percentages to add up to exactly 100', () => {
    const errors = validate({ splitType: 'percent', percentShares: { m1: '60', m2: '30' } });
    expect(errors.split).toContain('90%');
    const ok = validate({ splitType: 'percent', percentShares: { m1: '33.33', m2: '33.33', m3: '33.34' } });
    expect(hasErrors(ok)).toBe(false);
  });

  it('checks each percentage', () => {
    const errors = validate({ splitType: 'percent', percentShares: { m1: '101', m2: '-1', m3: '1.234' } });
    expect(errors.shares.m1).toBeDefined();
    expect(errors.shares.m2).toBeDefined();
    expect(errors.shares.m3).toBeDefined();
  });
});

describe('buildExpense', () => {
  it('builds an equal split in the trip order', () => {
    const expense = buildExpense({ ...validValues, amount: '1250.50', equalMembers: ['m3', 'm1'] }, memberIds);
    expect(expense?.amount).toBe(125050);
    expect(expense?.split).toEqual({ type: 'equal', memberIds: ['m1', 'm3'] });
  });

  it('builds exact and percent splits and skips empty boxes', () => {
    const exact = buildExpense(
      { ...validValues, splitType: 'exact', exactShares: { m1: '60.5', m2: '39.5', m3: '' } },
      memberIds,
    );
    expect(exact?.split).toEqual({ type: 'exact', shares: { m1: 6050, m2: 3950 } });

    const percent = buildExpense(
      { ...validValues, splitType: 'percent', percentShares: { m1: '33.33', m2: '66.67' } },
      memberIds,
    );
    expect(percent?.split).toEqual({ type: 'percent', shares: { m1: 33.33, m2: 66.67 } });
  });

  it('returns null for an invalid form', () => {
    expect(buildExpense({ ...validValues, amount: 'abc' }, memberIds)).toBeNull();
  });
});
