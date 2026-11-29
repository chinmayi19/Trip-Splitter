import { configureStore } from '@reduxjs/toolkit';
import tripReducer from './tripSlice';
import type { TripState } from '../types';

// A function (not a single store) so tests can make a fresh store each time.
export function createAppStore(preloadedState?: TripState) {
  return configureStore({
    reducer: { trip: tripReducer },
    preloadedState: preloadedState ? { trip: preloadedState } : undefined,
  });
}

export type AppStore = ReturnType<typeof createAppStore>;
export type RootState = ReturnType<AppStore['getState']>;
export type AppDispatch = AppStore['dispatch'];
