import { Provider } from 'react-redux';
import { AuthProvider } from './AuthContext';
import { LocationProvider } from './LocationContext';
import { BudgetProvider } from './BudgetContext';
import { ToastProvider } from './ToastContext';

// Redux store + every Context provider in one place (used by main.jsx and the tests).
export default function AppProviders({ store, children }) {
  return (
    <Provider store={store}>
      <AuthProvider>
        <LocationProvider>
          <BudgetProvider>
            <ToastProvider>{children}</ToastProvider>
          </BudgetProvider>
        </LocationProvider>
      </AuthProvider>
    </Provider>
  );
}
