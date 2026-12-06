import { createSelector, createSlice, nanoid } from '@reduxjs/toolkit';

const tiffinSlice = createSlice({
  name: 'tiffin',
  initialState: { subs: [] },
  reducers: {
    subscribe: {
      prepare: (sub) => ({ payload: { ...sub, id: `sub_${nanoid()}`, status: 'active', subscribedAt: new Date().toISOString() } }),
      reducer(state, { payload }) {
        // Only one active subscription per plan (per user): older ones are marked as replaced.
        state.subs.forEach((s) => {
          if (s.planId === payload.planId && s.userEmail === payload.userEmail && s.status === 'active') s.status = 'replaced';
        });
        state.subs.push(payload);
      },
    },
    cancelSubscription(state, { payload: id }) {
      const sub = state.subs.find((s) => s.id === id);
      if (sub) sub.status = 'cancelled';
    },
  },
});

export const { subscribe, cancelSubscription } = tiffinSlice.actions;
export default tiffinSlice.reducer;

export const selectActiveSubs = createSelector([(s) => s.tiffin.subs], (subs) => subs.filter((sub) => sub.status === 'active'));
