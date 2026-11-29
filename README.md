# Trip Splitter

A small two-page app to record shared trip expenses and see who owes whom.
React, Redux Toolkit, React Router, strict TypeScript, Vitest + React Testing Library.

## Run it

```
npm install
npm run dev
```

Other scripts: `npm run typecheck`, `npm run lint`, `npm test`, `npm run build`.

Everything in the brief is built. Nothing is missing.

## Extra paisa rule

Everyone first gets their rounded-down share. The leftover paise go one each to the people
with the biggest fractional remainder; ties go to whoever is listed first (trip member order).
So ₹100 between 3 people is ₹33.34 + ₹33.33 + ₹33.33. One function, `allocate()` in
`src/logic/split.ts`, does this for equal and percentage splits.

## Three decisions

1. **Form state stays in the component, Redux only gets the finished expense.** The form holds
   plain text (including half-typed numbers), so it is a poor fit for Redux. The page keeps one
   `useState` object, validates on Save, and dispatches `addExpense` only when valid. The category
   filter is also local state because only the Expenses page uses it.
2. **Money is integer paise everywhere, and all logic is plain TypeScript.** Parsing, formatting,
   splitting, balances and validation live in `src/logic` with no React imports, so they are tested
   directly. Amounts are parsed from text, never with floating point maths, so nothing drifts.
   Percentages become hundredths of a percent (33.33 → 3333) before use.
3. **localStorage is read and written in `main.tsx`, not in reducers.** Reducers stay pure. The
   store is created from `loadState()` and `store.subscribe` saves after each change. Data from
   JSON or localStorage is checked by `parseState()` (type guards, no casts); if it is missing or
   unreadable the app starts from the sample data.

## With another day

- Show a "who pays whom" settle-up list that uses the fewest payments.
- Let the user add or rename members, and edit an existing expense.
- Test the page in a real browser (Playwright) for keyboard use and the 360px layout.
- Turn the table into cards on small screens instead of scrolling sideways.

## How I used AI

I used an AI assistant to draft the first version of the code and tests, then read through it,
ran typecheck, lint and tests, and checked the money logic by hand against the sample data.
