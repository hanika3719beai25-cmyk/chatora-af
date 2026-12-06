import { restaurants } from './restaurants';

// Flat list of every dish (174 items) used by Budget Finder, Group Order, search and the chatbot.
export const foodDatabase = restaurants.flatMap((r) =>
  r.sections.flatMap((s) =>
    s.items.map((item) => ({ ...item, restaurantId: r.id, restaurant: r.name }))
  )
);

export const getRestaurant = (id) => restaurants.find((r) => r.id === id);

// Average dish price per restaurant (used by the homepage budget filter).
export const restaurantAvgPrice = (r) => {
  const items = r.sections.flatMap((s) => s.items);
  return Math.round(items.reduce((sum, i) => sum + i.price, 0) / items.length);
};
