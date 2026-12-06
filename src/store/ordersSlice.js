import { createSlice, nanoid } from '@reduxjs/toolkit';

// Sample history shown to a brand-new account (same entries as the original profile page).
export const seedOrders = [
  { id: 'seed-3', title: 'Hakka Noodles', icon: '🍜', amount: 249, date: '2026-03-24T12:00:00.000Z', status: 'Delivered', items: [], source: 'sample' },
  { id: 'seed-1', title: 'Pepperoni Pizza', icon: '🍕', amount: 349, date: '2026-03-20T12:00:00.000Z', status: 'Delivered', items: [], source: 'sample' },
  { id: 'seed-2', title: 'Classic Burger', icon: '🍔', amount: 199, date: '2026-03-18T12:00:00.000Z', status: 'Delivered', items: [], source: 'sample' },
];

const ordersSlice = createSlice({
  name: 'orders',
  initialState: { list: seedOrders },
  reducers: {
    addOrder: {
      prepare: (order) => ({ payload: { ...order, id: nanoid(), date: new Date().toISOString(), status: 'On the way' } }),
      reducer(state, { payload }) {
        state.list.unshift(payload);
      },
    },
  },
});

export const { addOrder } = ordersSlice.actions;
export default ordersSlice.reducer;
