import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App';
import AppProviders from './context/AppProviders';
import ErrorBoundary from './components/ErrorBoundary';
import { attachPersistence, createAppStore, loadPersistedState } from './store';

import './styles/theme.css';
import './styles/themed.css';
import './styles/cart-bar.css';
import './styles/chatbot.css';
import './styles/pages/menu.css';
import './styles/pages/restaurants.css';
import './styles/pages/budget.css';
import './styles/pages/diet.css';
import './styles/pages/group.css';
import './styles/pages/home.css';
import './styles/pages/profile.css';
import './styles/pages/tiffin.css';
import './styles/pages/cart.css';
import './styles/pages/register.css';
import './styles/pages/login.css';
import './styles/pages/welcome.css';
import './styles/pages/reviews.css';
import './styles/app.css';
import './styles/extras.css';

const store = createAppStore(loadPersistedState());
attachPersistence(store);

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <ErrorBoundary>
      <AppProviders store={store}>
        <BrowserRouter
          basename={import.meta.env.BASE_URL.replace(/\/$/, '')}
          future={{ v7_startTransition: true, v7_relativeSplatPath: true }}
        >
          <App />
        </BrowserRouter>
      </AppProviders>
    </ErrorBoundary>
  </React.StrictMode>
);
