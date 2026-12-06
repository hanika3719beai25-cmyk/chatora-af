import { memo } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { addItem, decreaseQty, increaseQty, selectQtyById } from '../store/cartSlice';

// One dish. Shows "Add to Cart" or a +/- counter once the dish is in the cart.
function MenuCard({ item, showRestaurant = false }) {
  const dispatch = useDispatch();
  const qty = useSelector(selectQtyById(item.id));

  const add = () =>
    dispatch(
      addItem({
        id: item.id,
        name: item.name,
        price: item.price,
        icon: item.icon,
        restaurantId: item.restaurantId,
        restaurantName: item.restaurant,
      })
    );

  return (
    <div className="card">
      <div className="card-img">{item.icon}</div>
      <h4>{item.name}</h4>
      {showRestaurant && (
        <span className="restaurant-label">
          <i className="fas fa-store" aria-hidden="true"></i> {item.restaurant}
        </span>
      )}
      {item.desc && <p>{item.desc}</p>}
      {item.sizeNote && <p className="size-note">{item.sizeNote}</p>}
      <p className="price">₹{item.price}</p>
      <div className="card-action-area">
        {qty > 0 ? (
          <div className="qty-counter">
            <button type="button" aria-label={`Remove one ${item.name}`} onClick={() => dispatch(decreaseQty(item.id))}>
              −
            </button>
            <span aria-live="polite">{qty}</span>
            <button type="button" aria-label={`Add one more ${item.name}`} onClick={() => dispatch(increaseQty(item.id))}>
              +
            </button>
          </div>
        ) : (
          <button type="button" className="add-btn" onClick={add}>
            Add to Cart
          </button>
        )}
      </div>
    </div>
  );
}

export default memo(MenuCard);
