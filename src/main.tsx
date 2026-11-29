import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { Provider } from 'react-redux';
import { BrowserRouter } from 'react-router-dom';
import App from './App';
import { loadState, saveState } from './store/persist';
import { createAppStore } from './store/store';
import './index.css';

// Load once at startup, save after every change.
// Done here (not inside the reducers) so reducers stay pure and easy to test.
const store = createAppStore(loadState());
store.subscribe(() => saveState(store.getState().trip));

const rootElement = document.getElementById('root');
if (!rootElement) throw new Error('Root element not found');

createRoot(rootElement).render(
  <StrictMode>
    <Provider store={store}>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </Provider>
  </StrictMode>,
);
