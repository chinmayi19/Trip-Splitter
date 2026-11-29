import { sampleState } from '../data/initialState';
import { parseState } from '../logic/parseState';
import type { TripState } from '../types';

const STORAGE_KEY = 'trip-splitter-state';

// Saved data if it exists and is readable, otherwise the sample data.
export function loadState(): TripState {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === null) return sampleState;
    return parseState(JSON.parse(saved)) ?? sampleState;
  } catch {
    return sampleState;
  }
}

export function saveState(state: TripState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Storage can be full or blocked. The app still works for this session.
  }
}
