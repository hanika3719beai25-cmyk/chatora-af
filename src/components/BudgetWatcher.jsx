import { useEffect, useRef } from 'react';
import { useSelector } from 'react-redux';
import { selectGrandTotal } from '../store/cartSlice';
import { useBudget } from '../context/BudgetContext';
import { useToast } from '../context/ToastContext';

// Shows a warning toast whenever the cart total grows past the budget set in Budget Finder.
export default function BudgetWatcher() {
  const total = useSelector(selectGrandTotal);
  const { budgetLimit } = useBudget();
  const { showToast } = useToast();
  const previous = useRef(total);

  useEffect(() => {
    if (budgetLimit > 0 && total > budgetLimit && total > previous.current) {
      showToast(`⚠️ You have exceeded your budget limit of ₹${budgetLimit}! (Total: ₹${total})`, 'warning');
    }
    previous.current = total;
  }, [total, budgetLimit, showToast]);

  return null;
}
