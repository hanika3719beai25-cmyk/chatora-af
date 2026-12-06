import { useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { clearCart, selectCartCount, selectGrandTotal } from '../store/cartSlice';
import { useBudget } from '../context/BudgetContext';

const HIDDEN_ON = ['/cart', '/group'];

// Sticky bottom bar that slides up as soon as the cart has items.
export default function CartBar() {
  const dispatch = useDispatch();
  const { pathname } = useLocation();
  const count = useSelector(selectCartCount);
  const total = useSelector(selectGrandTotal);
  const { budgetLimit } = useBudget();

  const visible = count > 0 && !HIDDEN_ON.includes(pathname);
  const overBudget = budgetLimit > 0 && total > budgetLimit;

  // Reserve space at the bottom of the page so the bar never covers content.
  useEffect(() => {
    document.body.classList.toggle('has-cart-bar', visible);
    return () => document.body.classList.remove('has-cart-bar');
  }, [visible]);

  return (
    <div id="cart-bottom-bar" className={visible ? 'visible' : ''} aria-hidden={!visible}>
      <div className="cart-bar-info">
        <span className="cart-bar-items">
          {count} item{count !== 1 ? 's' : ''} selected
        </span>
        <span className="cart-bar-total" style={{ color: overBudget ? '#ff4d4d' : undefined }}>
          ₹{total}
        </span>
      </div>
      <div className="cart-bar-actions">
        <button type="button" className="cart-bar-clear" onClick={() => dispatch(clearCart())} tabIndex={visible ? 0 : -1}>
          Clear
        </button>
        <Link to="/cart" className="view-cart-btn" tabIndex={visible ? 0 : -1}>
          View Cart 🛒
        </Link>
      </div>
    </div>
  );
}
