import { configureStore } from '@reduxjs/toolkit';
import cartReducer, { cartSynced } from './cartSlice';
import groupReducer, { roomsSynced, initialGroupState } from './groupSlice';
import tiffinReducer from './tiffinSlice';
import ordersReducer from './ordersSlice';
import reviewsReducer from './reviewsSlice';
import { loadJSON, saveJSON } from '../utils/storage';

export const KEYS = {
  cart: 'chatora_cart',
  rooms: 'chatora_rooms',
  room: 'chatora_current_room', // sessionStorage: each browser tab can be a different person
  user: 'chatora_current_user', // sessionStorage
  tiffin: 'chatora_tiffin_subs',
  orders: 'chatora_orders',
};

export function createAppStore(preloadedState) {
  return configureStore({
    reducer: { cart: cartReducer, group: groupReducer, tiffin: tiffinReducer, orders: ordersReducer, reviews: reviewsReducer },
    preloadedState,
  });
}

// Rebuild the persisted slices from localStorage / sessionStorage.
export function loadPersistedState() {
  const state = {};
  const cart = loadJSON(KEYS.cart, null);
  if (cart && Array.isArray(cart.items)) state.cart = { items: cart.items, promo: cart.promo ?? null };
  else if (Array.isArray(cart)) state.cart = { items: cart, promo: null };

  const rooms = loadJSON(KEYS.rooms, {});
  let currentRoomId = loadJSON(KEYS.room, null, 'sessionStorage');
  let currentUser = loadJSON(KEYS.user, null, 'sessionStorage');
  if (!currentRoomId || !rooms[currentRoomId]) {
    currentRoomId = null;
    currentUser = null;
  }
  state.group = { ...initialGroupState, rooms, currentRoomId, currentUser };

  const subs = loadJSON(KEYS.tiffin, null);
  if (Array.isArray(subs)) state.tiffin = { subs };
  const orders = loadJSON(KEYS.orders, null);
  if (Array.isArray(orders)) state.orders = { list: orders };
  return state;
}

// Saves slices whenever they change and keeps other browser tabs in sync.
export function attachPersistence(store) {
  let prev = store.getState();
  const unsubscribe = store.subscribe(() => {
    const s = store.getState();
    if (s.cart !== prev.cart) saveJSON(KEYS.cart, s.cart);
    if (s.group.rooms !== prev.group.rooms) saveJSON(KEYS.rooms, s.group.rooms);
    if (s.group.currentRoomId !== prev.group.currentRoomId) saveJSON(KEYS.room, s.group.currentRoomId, 'sessionStorage');
    if (s.group.currentUser !== prev.group.currentUser) saveJSON(KEYS.user, s.group.currentUser, 'sessionStorage');
    if (s.tiffin.subs !== prev.tiffin.subs) saveJSON(KEYS.tiffin, s.tiffin.subs);
    if (s.orders.list !== prev.orders.list) saveJSON(KEYS.orders, s.orders.list);
    prev = s;
  });

  const onStorage = (e) => {
    if (e.storageArea !== window.localStorage) return;
    if (e.key === KEYS.rooms) store.dispatch(roomsSynced(loadJSON(KEYS.rooms, {})));
    if (e.key === KEYS.cart) store.dispatch(cartSynced(loadJSON(KEYS.cart, null)));
  };
  window.addEventListener('storage', onStorage);
  return () => {
    unsubscribe();
    window.removeEventListener('storage', onStorage);
  };
}
