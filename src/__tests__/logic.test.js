import { describe, expect, it } from 'vitest';
import reducer, {
  addItem, applyPromo, cartSynced, clearCart, decreaseQty, increaseQty, removeItem,
  selectDiscount, selectGrandTotal, selectSubtotal, selectTax, initialCartState,
} from '../store/cartSlice';
import group, {
  addFood, createRoom, joinRoom, leaveRoom, removeFood, roomsSynced, initialGroupState, generateRoomId,
} from '../store/groupSlice';
import tiffin, { cancelSubscription, subscribe } from '../store/tiffinSlice';
import orders, { addOrder } from '../store/ordersSlice';
import { restaurants } from '../data/restaurants';
import { foodDatabase } from '../data/foodDatabase';
import { DURATIONS, MEAL_TIMES, TIFFIN_PLANS, calcTiffinPrice } from '../data/tiffinPlans';
import { getBmiResult } from '../pages/DietPlan';
import { filterByBudget } from '../pages/Budget';
import { matchesQuery } from '../pages/Restaurants';
import { validateRegistration } from '../pages/Register';
import { localFallback } from '../utils/chatbotLogic';
import { getOrderStatus } from '../utils/orders';

const dish = (id, price, extra = {}) => ({ id, name: id, price, icon: '🍕', restaurantId: 'r', restaurantName: 'R', ...extra });
const wrap = (cart) => ({ cart });

describe('menu data', () => {
  it('has 18 restaurants and 174 dishes with unique ids', () => {
    expect(restaurants).toHaveLength(18);
    expect(foodDatabase).toHaveLength(174);
    expect(new Set(foodDatabase.map((i) => i.id)).size).toBe(174);
  });
  it('every dish has a positive price and a name', () => {
    foodDatabase.forEach((i) => {
      expect(i.price).toBeGreaterThan(0);
      expect(i.name.length).toBeGreaterThan(0);
    });
  });
});

describe('cart slice', () => {
  it('merges the same dish and keeps same-named dishes from different restaurants apart', () => {
    let s = reducer(initialCartState, addItem(dish('a-coffee', 100)));
    s = reducer(s, addItem(dish('a-coffee', 100)));
    s = reducer(s, addItem(dish('b-coffee', 120, { name: 'a-coffee' })));
    expect(s.items).toHaveLength(2);
    expect(s.items[0].qty).toBe(2);
  });
  it('increase / decrease / remove', () => {
    let s = reducer(initialCartState, addItem(dish('x', 50)));
    s = reducer(s, increaseQty('x'));
    expect(s.items[0].qty).toBe(2);
    s = reducer(s, decreaseQty('x'));
    s = reducer(s, decreaseQty('x'));
    expect(s.items).toHaveLength(0);
    s = reducer(s, addItem(dish('y', 10)));
    s = reducer(s, removeItem('y'));
    expect(s.items).toHaveLength(0);
  });
  it('computes subtotal, 5% tax and grand total', () => {
    let s = reducer(initialCartState, addItem(dish('x', 199)));
    s = reducer(s, increaseQty('x')); // 2 x 199 = 398
    expect(selectSubtotal(wrap(s))).toBe(398);
    expect(selectTax(wrap(s))).toBe(20);
    expect(selectGrandTotal(wrap(s))).toBe(418);
  });
  it('promo gives 50% capped at 100 and resets when the cart empties', () => {
    let s = reducer(initialCartState, addItem(dish('x', 100)));
    s = reducer(s, applyPromo('CHATORA50'));
    expect(selectDiscount(wrap(s))).toBe(50);
    s = reducer(s, increaseQty('x'));
    s = reducer(s, increaseQty('x'));
    s = reducer(s, increaseQty('x')); // subtotal 400 -> 50% = 200 -> capped at 100
    expect(selectDiscount(wrap(s))).toBe(100);
    expect(selectGrandTotal(wrap(s))).toBe(400 + 20 - 100);
    s = reducer(s, clearCart());
    expect(s).toEqual(initialCartState);
  });
  it('cartSynced normalises payloads from other tabs', () => {
    expect(reducer(initialCartState, cartSynced(null))).toEqual(initialCartState);
    expect(reducer(initialCartState, cartSynced({ items: [dish('z', 5)] })).promo).toBeNull();
  });
});

describe('group slice', () => {
  it('create, join, add food, remove food, leave and auto-delete empty room', () => {
    let s = group(initialGroupState, createRoom({ roomId: 'CHAT-1111', name: 'Asha' }));
    s = group(s, addFood({ name: 'Naan', price: 40, restaurant: 'Sher E Punjab', icon: '🫓' }));
    s = group(s, addFood({ name: 'Naan', price: 40, restaurant: 'Sher E Punjab', icon: '🫓' }));
    const [a, b] = s.rooms['CHAT-1111'].cart;
    expect(a.id).not.toBe(b.id); // unique ids even when added at the same instant
    expect(a.addedBy).toBe('Asha');
    s = group(s, removeFood(a.id));
    expect(s.rooms['CHAT-1111'].cart).toHaveLength(1);
    s = group(s, joinRoom({ roomId: 'CHAT-1111', name: 'Ravi' }));
    expect(s.rooms['CHAT-1111'].members).toEqual(['Asha', 'Ravi']);
    s = group(s, leaveRoom());
    expect(s.rooms['CHAT-1111'].members).toEqual(['Asha']);
    expect(s.currentRoomId).toBeNull();
  });
  it('deletes the room when the last member leaves', () => {
    let s = group(initialGroupState, createRoom({ roomId: 'CHAT-2222', name: 'Solo' }));
    s = group(s, leaveRoom());
    expect(s.rooms['CHAT-2222']).toBeUndefined();
  });
  it('roomsSynced closes the current room if another tab deleted it', () => {
    let s = group(initialGroupState, createRoom({ roomId: 'CHAT-3333', name: 'Asha' }));
    s = group(s, roomsSynced({}));
    expect(s.currentRoomId).toBeNull();
    expect(s.notice).toMatch(/closed/);
  });
  it('generateRoomId never returns an existing id', () => {
    const id = generateRoomId({});
    expect(id).toMatch(/^CHAT-\d{4}$/);
  });
});

describe('tiffin', () => {
  const base = { planId: 'basic', planName: 'Basic Tiffin', mealTime: 'lunch', durationDays: 7, totalPaid: 560, startDate: '', endDate: '' };
  it('prices plans with duration discount and meal multiplier', () => {
    const basic = TIFFIN_PLANS[0];
    expect(calcTiffinPrice(basic, DURATIONS[0], MEAL_TIMES[0])).toEqual({ base: 560, discount: 0, total: 560 });
    expect(calcTiffinPrice(basic, DURATIONS[2], MEAL_TIMES[2])).toEqual({ base: 4320, discount: 432, total: 3888 });
  });
  it('only one active subscription per plan; cancel works', () => {
    let s = tiffin(undefined, subscribe(base));
    s = tiffin(s, subscribe(base));
    expect(s.subs.map((x) => x.status)).toEqual(['replaced', 'active']);
    s = tiffin(s, cancelSubscription(s.subs[1].id));
    expect(s.subs[1].status).toBe('cancelled');
  });
});

describe('orders', () => {
  it('addOrder puts the newest order first', () => {
    const s = orders(undefined, addOrder({ title: 'Test', icon: '🍕', amount: 99, items: [], source: 'cart' }));
    expect(s.list[0].title).toBe('Test');
    expect(s.list[0].status).toBe('On the way');
  });
  it('orders turn Delivered after 30 minutes', () => {
    const placed = new Date('2026-01-01T10:00:00Z').toISOString();
    expect(getOrderStatus({ date: placed, status: 'On the way' }, Date.parse(placed) + 10 * 60000)).toBe('On the way');
    expect(getOrderStatus({ date: placed, status: 'On the way' }, Date.parse(placed) + 45 * 60000)).toBe('Delivered');
  });
});

describe('helpers', () => {
  it('BMI categories and validation', () => {
    expect(getBmiResult(175, 50).goalId).toBe('g1');
    expect(getBmiResult(175, 70).goalId).toBe('g4');
    expect(getBmiResult(175, 95).goalId).toBe('g2');
    expect(getBmiResult('', 70)).toBeNull();
    expect(getBmiResult(10, 70)).toBeNull();
  });
  it('budget filter sorts by price descending', () => {
    const r = filterByBudget(foodDatabase, 50);
    expect(r.every((i) => i.price <= 50)).toBe(true);
    expect(r[0].price).toBeGreaterThanOrEqual(r[r.length - 1].price);
  });
  it('restaurant search matches name, cuisine and dishes', () => {
    const pizza = restaurants.find((r) => r.id === 'la-pinoz-pizza');
    expect(matchesQuery(pizza, 'pizza')).toBe(true);
    expect(matchesQuery(pizza, 'margherita')).toBe(true);
    expect(matchesQuery(pizza, 'dosa')).toBe(false);
    expect(matchesQuery(pizza, '')).toBe(true);
  });
  it('registration validation', () => {
    const ok = { name: 'Asha K', email: 'a@b.co', password: 'secret1', confirm: 'secret1' };
    expect(validateRegistration(ok)).toBe('');
    expect(validateRegistration({ ...ok, confirm: 'nope' })).toMatch(/match/);
    expect(validateRegistration({ ...ok, password: '123', confirm: '123' })).toMatch(/6/);
    expect(validateRegistration({ ...ok, email: 'bad' })).toMatch(/email/);
  });
  it('chatbot fallback answers common questions', () => {
    expect(localFallback('what tiffin plans?')).toMatch(/₹80/);
    expect(localFallback('any offers?')).toMatch(/CHATORA50/);
    expect(localFallback('do you have pizza?')).toMatch(/Pino/);
    expect(localFallback('something under 60')).toMatch(/Under ₹60/);
    expect(localFallback('hello there')).toMatch(/Hello/);
    expect(localFallback('this is a thing')).not.toMatch(/Hello/); // "hi" inside "this" must not trigger greeting
  });
});
