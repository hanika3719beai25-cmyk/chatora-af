import { img } from '../utils/assets';

export const TIFFIN_PLANS = [
  { id: 'basic', name: 'Basic Tiffin', desc: '2 Roti, Sabzi, Dal, Rice', pricePerDay: 80, img: img('basic1.png'), tag: null,
    highlights: ['Simple home-style meal', 'Perfect for light eaters', 'Balanced nutrition'] },
  { id: 'standard', name: 'Standard Tiffin', desc: '4 Roti, 2 Sabzi, Dal, Rice + Salad', pricePerDay: 120, img: img('standard1.jpeg'), tag: 'MOST POPULAR',
    highlights: ['Full satisfying meal', 'Extra sabzi variety', 'Includes fresh salad'] },
  { id: 'premium', name: 'Premium Tiffin', desc: 'Special Dish + Sweet + Full Meal', pricePerDay: 180, img: img('premium1.jpeg'), tag: 'BEST VALUE',
    highlights: ["Chef's special daily", 'Dessert included', 'Premium ingredients'] },
];

export const DURATIONS = [
  { days: 7, label: '1 Week', discount: 0 },
  { days: 15, label: '15 Days', discount: 5 },
  { days: 30, label: '1 Month', discount: 10 },
];

export const MEAL_TIMES = [
  { id: 'lunch', label: '🌤️ Lunch Only', multiplier: 1 },
  { id: 'dinner', label: '🌙 Dinner Only', multiplier: 1 },
  { id: 'both', label: '🍽️ Both Meals', multiplier: 1.8 },
];

// Pure pricing function (unit-tested).
export function calcTiffinPrice(plan, duration, meal) {
  const base = plan.pricePerDay * duration.days * meal.multiplier;
  const discount = Math.round(base * (duration.discount / 100));
  return { base: Math.round(base), discount, total: Math.round(base - discount) };
}
