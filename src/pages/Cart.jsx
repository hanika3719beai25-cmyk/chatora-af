import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  PROMO_CODE, applyPromo, clearCart, decreaseQty, increaseQty, removeItem, removePromo,
  selectCartItems, selectDiscount, selectGrandTotal, selectPromo, selectSubtotal, selectTax,
} from '../store/cartSlice';
import { addOrder } from '../store/ordersSlice';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import useDocumentTitle from '../hooks/useDocumentTitle';

export default function Cart() {
  useDocumentTitle('Your Cart');
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { showToast } = useToast();
  const { user } = useAuth();
  const items = useSelector(selectCartItems);
  const subtotal = useSelector(selectSubtotal);
  const tax = useSelector(selectTax);
  const discount = useSelector(selectDiscount);
  const total = useSelector(selectGrandTotal);
  const promo = useSelector(selectPromo);
  const promoUsedBefore = useSelector((s) =>
    s.orders.list.some((o) => o.promo === PROMO_CODE && (!o.userEmail || o.userEmail === user?.email))
  );
  const [code, setCode] = useState('');
  const [promoError, setPromoError] = useState('');

  const handleApply = (e) => {
    e.preventDefault();
    const entered = code.trim().toUpperCase();
    if (entered !== PROMO_CODE) return setPromoError('Invalid promo code.');
    if (promoUsedBefore) return setPromoError('This code is valid for your first order only.');
    dispatch(applyPromo(entered));
    setPromoError('');
    setCode('');
    showToast(`🎉 ${PROMO_CODE} applied!`, 'success');
  };

  const handleCheckout = () => {
    dispatch(
      addOrder({
        title: items[0].name + (items.length > 1 ? ` +${items.length - 1} more` : ''),
        icon: items[0].icon,
        amount: total,
        promo,
        userEmail: user?.email,
        source: 'cart',
        items: items.map(({ name, qty, price, restaurantName }) => ({ name, qty, price, restaurantName })),
      })
    );
    dispatch(clearCart());
    showToast(`✅ Order placed! Total ₹${total}`, 'success');
    navigate('/profile');
  };

  return (
    <div className="themed cart-page">
      <div className="cart-page-container">
        <div className="cart-header">
          <h1>Your Cart 🛒</h1>
        </div>

        <div className="cart-content">
          <div className="cart-items-section">
            {items.length === 0 ? (
              <div className="empty-cart-msg">
                <h2>Your cart is empty 😢</h2>
                <Link to="/restaurants">← Back to Restaurants</Link>
              </div>
            ) : (
              items.map((item) => (
                <div className="cart-item" key={item.id}>
                  <div className="item-details">
                    <h3>{item.icon} {item.name}</h3>
                    <div className="item-restaurant">{item.restaurantName}</div>
                    <span className="item-price">₹{item.price}</span>
                  </div>
                  <div className="item-actions">
                    <button type="button" className="qty-btn" aria-label={`Decrease ${item.name}`} onClick={() => dispatch(decreaseQty(item.id))}>-</button>
                    <span className="item-qty">{item.qty}</span>
                    <button type="button" className="qty-btn" aria-label={`Increase ${item.name}`} onClick={() => dispatch(increaseQty(item.id))}>+</button>
                    <button type="button" className="remove-btn" onClick={() => dispatch(removeItem(item.id))}>Remove</button>
                  </div>
                </div>
              ))
            )}
          </div>

          {items.length > 0 && (
            <div className="cart-summary-section">
              <div className="summary-row"><span>Subtotal</span><span>₹{subtotal}</span></div>
              <div className="summary-row"><span>Taxes &amp; Fees (5%)</span><span>₹{tax}</span></div>
              {discount > 0 && (
                <div className="summary-row promo-row">
                  <span>
                    Promo {promo}{' '}
                    <button type="button" className="link-btn" onClick={() => dispatch(removePromo())}>remove</button>
                  </span>
                  <span>-₹{discount}</span>
                </div>
              )}
              <div className="summary-row total"><span>Total Bill</span><span>₹{total}</span></div>

              {!promo && (
                <form className="promo-form" onSubmit={handleApply}>
                  <input type="text" placeholder="Promo code" aria-label="Promo code" value={code} onChange={(e) => setCode(e.target.value)} />
                  <button type="submit">Apply</button>
                </form>
              )}
              {promoError && <p className="form-error" role="alert">{promoError}</p>}

              <button type="button" className="checkout-btn" onClick={handleCheckout}>Proceed to Checkout</button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
