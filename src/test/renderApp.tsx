import { render } from '@testing-library/react';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router-dom';
import App from '../App';
import { sampleState } from '../data/initialState';
import { createAppStore } from '../store/store';
import type { TripState } from '../types';

// Renders the whole app with a fresh store, starting on the given page.
export function renderApp(path: string, state: TripState = sampleState) {
  const store = createAppStore(state);
  render(
    <Provider store={store}>
      <MemoryRouter initialEntries={[path]}>
        <App />
      </MemoryRouter>
    </Provider>,
  );
  return store;
}
