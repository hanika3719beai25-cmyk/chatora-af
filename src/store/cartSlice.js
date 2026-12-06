import { createSlice, createSelector } from '@reduxjs/toolkit';

export const TAX_RATE = 0.05;
export const PROMO_CODE = 'CHATORA50';
export const PROMO_MAX_DISCOUNT = 100;

export const initialCartState = { items: [], promo: null };

// Cart lines are keyed by dish id (restaurantId + dish), so the same drink from two
// restaurants never merges into one line.
const cartSlice = createSlice({
  name: 'cart',
  initialState: initialCartState,
  reducers: {
    addItem(state, { payload }) {
      const existing = state.items.find((i) => i.id === payload.id);
      if (existing) existing.qty += 1;
      else state.items.push({ ...payload, qty: 1 });
    },
    increaseQty(state, { payload: id }) {
      const item = state.items.find((i) => i.id === id);
      if (item) item.qty += 1;
    },
    decreaseQty(state, { payload: id }) {
      const idx = state.items.findIndex((i) => i.id === id);
      if (idx === -1) return;
      if (state.items[idx].qty > 1) state.items[idx].qty -= 1;
      else state.items.splice(idx, 1);
      if (state.items.length === 0) state.promo = null;
    },
    removeItem(state, { payload: id }) {
      state.items = state.items.filter((i) => i.id !== id);
      if (state.items.length === 0) state.promo = null;
    },
    applyPromo(state, { payload }) {
      state.promo = payload;
    },
    removePromo(state) {
      state.promo = null;
    },
    clearCart() {
      return initialCartState;
    },
    cartSynced(state, { payload }) {
      return payload && Array.isArray(payload.items) ? { items: payload.items, promo: payload.promo ?? null } : initialCartState;
    },
  },
});

export const { addItem, increaseQty, decreaseQty, removeItem, applyPromo, removePromo, clearCart, cartSynced } =
  cartSlice.actions;
export default cartSlice.reducer;

export const selectCartItems = (s) => s.cart.items;
export const selectPromo = (s) => s.cart.promo;
export const selectQtyById = (id) => (s) => s.cart.items.find((i) => i.id === id)?.qty ?? 0;
export const selectCartCount = createSelector(selectCartItems, (items) => items.reduce((n, i) => n + i.qty, 0));
export const selectSubtotal = createSelector(selectCartItems, (items) => items.reduce((n, i) => n + i.price * i.qty, 0));
export const selectTax = createSelector(selectSubtotal, (sub) => Math.round(sub * TAX_RATE));
export const selectDiscount = createSelector([selectPromo, selectSubtotal], (promo, sub) =>
  promo === PROMO_CODE ? Math.min(Math.round(sub * 0.5), PROMO_MAX_DISCOUNT) : 0
);
export const selectGrandTotal = createSelector(
  [selectSubtotal, selectTax, selectDiscount],
  (sub, tax, discount) => sub + tax - discount
);
