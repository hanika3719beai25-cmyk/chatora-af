const THIRTY_MIN = 30 * 60 * 1000;

// Orders are "On the way" for 30 minutes after being placed, then "Delivered".
export function getOrderStatus(order, now = Date.now()) {
  if (order.status === 'Delivered') return 'Delivered';
  return now - Date.parse(order.date) > THIRTY_MIN ? 'Delivered' : 'On the way';
}
