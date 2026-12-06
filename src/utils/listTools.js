// Pure helpers for search / filter / sort lists (unit-tested).

// "25–35 min" -> 25 (the lower bound is used for "fastest first").
export function parseDeliveryMinutes(text = '') {
  const match = String(text).match(/\d+/);
  return match ? Number(match[0]) : Number.POSITIVE_INFINITY;
}

export const RESTAURANT_SORTS = [
  { id: 'recommended', label: 'Recommended' },
  { id: 'rating', label: 'Top rated' },
  { id: 'fastest', label: 'Fastest delivery' },
  { id: 'name', label: 'Name (A-Z)' },
];

export function sortRestaurants(list, sortId) {
  const copy = [...list];
  switch (sortId) {
    case 'rating':
      return copy.sort((a, b) => b.rating - a.rating || a.name.localeCompare(b.name));
    case 'fastest':
      return copy.sort((a, b) => parseDeliveryMinutes(a.time) - parseDeliveryMinutes(b.time) || b.rating - a.rating);
    case 'name':
      return copy.sort((a, b) => a.name.localeCompare(b.name));
    default:
      return copy;
  }
}

export const uniqueCuisines = (restaurants) => [...new Set(restaurants.map((r) => r.cuisine))].sort();

export const DISH_SORTS = [
  { id: 'price-desc', label: 'Price: high to low' },
  { id: 'price-asc', label: 'Price: low to high' },
  { id: 'name', label: 'Name (A-Z)' },
];

export function sortDishes(list, sortId) {
  const copy = [...list];
  if (sortId === 'price-asc') return copy.sort((a, b) => a.price - b.price || a.name.localeCompare(b.name));
  if (sortId === 'name') return copy.sort((a, b) => a.name.localeCompare(b.name));
  return copy.sort((a, b) => b.price - a.price || a.name.localeCompare(b.name));
}
