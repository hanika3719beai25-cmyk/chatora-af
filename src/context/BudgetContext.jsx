import { createContext, useContext, useMemo, useState } from 'react';

// The budget set on the Budget Finder page is shared app-wide so the cart bar and the
// over-budget warning (BudgetWatcher) can react to it on every page.
const BudgetContext = createContext(null);

export function BudgetProvider({ children }) {
  const [budgetLimit, setBudgetLimit] = useState(0);
  const value = useMemo(() => ({ budgetLimit, setBudgetLimit }), [budgetLimit]);
  return <BudgetContext.Provider value={value}>{children}</BudgetContext.Provider>;
}

export function useBudget() {
  const ctx = useContext(BudgetContext);
  if (!ctx) throw new Error('useBudget must be used inside <BudgetProvider>');
  return ctx;
}
