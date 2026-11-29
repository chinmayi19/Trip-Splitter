import { useState } from 'react';
import type { FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { buildExpense, hasErrors, todayString, validateExpenseForm } from '../logic/validation';
import type { FormErrors, FormValues } from '../logic/validation';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { addExpense } from '../store/tripSlice';
import { CATEGORIES, isSplitType } from '../types';

export default function AddExpensePage() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const members = useAppSelector((state) => state.trip.members);
  const memberIds = members.map((member) => member.id);
  const today = todayString();

  // The whole form lives in one state object. Redux only gets the finished expense.
  const [values, setValues] = useState<FormValues>({
    description: '',
    amount: '',
    paidBy: '',
    date: today,
    category: '',
    splitType: 'equal',
    equalMembers: memberIds,
    exactShares: {},
    percentShares: {},
  });
  const [errors, setErrors] = useState<FormErrors>({ shares: {} });

  function handleSubmit(event: FormEvent) {
    event.preventDefault();

    const newErrors = validateExpenseForm(values, memberIds, today);
    setErrors(newErrors);
    if (hasErrors(newErrors)) return;

    const expense = buildExpense(values, memberIds);
    if (!expense) return;

    dispatch(addExpense(expense));
    navigate('/', { state: { message: `Expense "${expense.description}" was added.` } });
  }

  function toggleMember(id: string) {
    const selected = values.equalMembers.includes(id)
      ? values.equalMembers.filter((memberId) => memberId !== id)
      : [...values.equalMembers, id];
    setValues({ ...values, equalMembers: selected });
  }

  return (
    <section>
      <h1>Add expense</h1>
      <form onSubmit={handleSubmit} noValidate>
        <div className="field">
          <label htmlFor="description">Description</label>
          <input
            id="description"
            type="text"
            value={values.description}
            aria-invalid={Boolean(errors.description)}
            aria-describedby={errors.description ? 'description-error' : undefined}
            onChange={(event) => setValues({ ...values, description: event.target.value })}
          />
          {errors.description && (
            <p id="description-error" className="error">
              {errors.description}
            </p>
          )}
        </div>

        <div className="field">
          <label htmlFor="amount">Amount (₹)</label>
          <input
            id="amount"
            type="text"
            inputMode="decimal"
            value={values.amount}
            aria-invalid={Boolean(errors.amount)}
            aria-describedby={errors.amount ? 'amount-error' : undefined}
            onChange={(event) => setValues({ ...values, amount: event.target.value })}
          />
          {errors.amount && (
            <p id="amount-error" className="error">
              {errors.amount}
            </p>
          )}
        </div>

        <div className="field">
          <label htmlFor="paidBy">Paid by</label>
          <select
            id="paidBy"
            value={values.paidBy}
            aria-invalid={Boolean(errors.paidBy)}
            aria-describedby={errors.paidBy ? 'paidBy-error' : undefined}
            onChange={(event) => setValues({ ...values, paidBy: event.target.value })}
          >
            <option value="">Select a member</option>
            {members.map((member) => (
              <option key={member.id} value={member.id}>
                {member.name}
              </option>
            ))}
          </select>
          {errors.paidBy && (
            <p id="paidBy-error" className="error">
              {errors.paidBy}
            </p>
          )}
        </div>

        <div className="field">
          <label htmlFor="date">Date</label>
          <input
            id="date"
            type="date"
            max={today}
            value={values.date}
            aria-invalid={Boolean(errors.date)}
            aria-describedby={errors.date ? 'date-error' : undefined}
            onChange={(event) => setValues({ ...values, date: event.target.value })}
          />
          {errors.date && (
            <p id="date-error" className="error">
              {errors.date}
            </p>
          )}
        </div>

        <div className="field">
          <label htmlFor="category">Category</label>
          <select
            id="category"
            value={values.category}
            aria-invalid={Boolean(errors.category)}
            aria-describedby={errors.category ? 'category-error' : undefined}
            onChange={(event) => setValues({ ...values, category: event.target.value })}
          >
            <option value="">Select a category</option>
            {CATEGORIES.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
          {errors.category && (
            <p id="category-error" className="error">
              {errors.category}
            </p>
          )}
        </div>

        <div className="field">
          <label htmlFor="splitType">Split</label>
          <select
            id="splitType"
            value={values.splitType}
            onChange={(event) => {
              const value = event.target.value;
              if (isSplitType(value)) setValues({ ...values, splitType: value });
            }}
          >
            <option value="equal">Equally between selected members</option>
            <option value="exact">Exact amounts (₹)</option>
            <option value="percent">Percentages (%)</option>
          </select>
        </div>

        <fieldset className="split-fields">
          <legend>
            {values.splitType === 'equal' && 'Split between'}
            {values.splitType === 'exact' && 'Amount for each member (₹)'}
            {values.splitType === 'percent' && 'Percentage for each member (%)'}
          </legend>

          {members.map((member) => {
            if (values.splitType === 'equal') {
              return (
                <label key={member.id} className="checkbox">
                  <input
                    type="checkbox"
                    checked={values.equalMembers.includes(member.id)}
                    onChange={() => toggleMember(member.id)}
                  />{' '}
                  {member.name}
                </label>
              );
            }

            const isExact = values.splitType === 'exact';
            const texts = isExact ? values.exactShares : values.percentShares;
            const inputId = `share-${member.id}`;
            const error = errors.shares[member.id];

            return (
              <div key={member.id} className="field">
                <label htmlFor={inputId}>{member.name}</label>
                <input
                  id={inputId}
                  type="text"
                  inputMode="decimal"
                  value={texts[member.id] ?? ''}
                  aria-invalid={Boolean(error)}
                  aria-describedby={error ? `${inputId}-error` : undefined}
                  onChange={(event) => {
                    const updated = { ...texts, [member.id]: event.target.value };
                    setValues(
                      isExact ? { ...values, exactShares: updated } : { ...values, percentShares: updated },
                    );
                  }}
                />
                {error && (
                  <p id={`${inputId}-error`} className="error">
                    {error}
                  </p>
                )}
              </div>
            );
          })}

          {errors.split && (
            <p className="error" role="alert">
              {errors.split}
            </p>
          )}
        </fieldset>

        <div className="actions">
          <button type="submit" className="primary">
            Save
          </button>
          <button type="button" onClick={() => navigate(-1)}>
            Cancel
          </button>
        </div>
      </form>
    </section>
  );
}
