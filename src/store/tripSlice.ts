import { createSlice, nanoid } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';
import { sampleState } from '../data/initialState';
import type { Expense, NewExpense, TripState } from '../types';

const tripSlice = createSlice({
  name: 'trip',
  initialState: sampleState,
  reducers: {
    addExpense: {
      reducer(state: TripState, action: PayloadAction<Expense>) {
        state.expenses.push(action.payload);
      },
      // The id is created here, so components never have to think about it.
      prepare(expense: NewExpense) {
        return { payload: { ...expense, id: nanoid() } };
      },
    },
    deleteExpense(state: TripState, action: PayloadAction<string>) {
      state.expenses = state.expenses.filter((expense) => expense.id !== action.payload);
    },
  },
});

export const { addExpense, deleteExpense } = tripSlice.actions;
export default tripSlice.reducer;
