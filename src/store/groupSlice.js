import { createSlice, nanoid } from '@reduxjs/toolkit';

export const initialGroupState = { rooms: {}, currentRoomId: null, currentUser: null, notice: null };

export function generateRoomId(existingRooms = {}) {
  let id;
  do {
    id = `CHAT-${Math.floor(1000 + Math.random() * 9000)}`;
  } while (existingRooms[id]);
  return id;
}

// Group ordering. Rooms live in localStorage and are synced between browser tabs
// through the "storage" event (see store/index.js) - a "multiplayer" simulation.
const groupSlice = createSlice({
  name: 'group',
  initialState: initialGroupState,
  reducers: {
    createRoom(state, { payload: { roomId, name } }) {
      state.rooms[roomId] = { members: [name], cart: [] };
      state.currentRoomId = roomId;
      state.currentUser = name;
    },
    joinRoom(state, { payload: { roomId, name } }) {
      const room = state.rooms[roomId];
      if (!room) return;
      if (!room.members.includes(name)) room.members.push(name);
      state.currentRoomId = roomId;
      state.currentUser = name;
    },
    leaveRoom(state) {
      const room = state.rooms[state.currentRoomId];
      if (room) {
        room.members = room.members.filter((m) => m !== state.currentUser);
        if (room.members.length === 0) delete state.rooms[state.currentRoomId];
      }
      state.currentRoomId = null;
      state.currentUser = null;
    },
    addFood: {
      // nanoid gives each cart line a collision-free id (Date.now() could collide).
      prepare: (item) => ({
        payload: { id: nanoid(), name: item.name, price: item.price, restaurant: item.restaurant, icon: item.icon },
      }),
      reducer(state, { payload }) {
        const room = state.rooms[state.currentRoomId];
        if (!room || !state.currentUser) return;
        room.cart.push({ ...payload, addedBy: state.currentUser });
      },
    },
    removeFood(state, { payload: id }) {
      const room = state.rooms[state.currentRoomId];
      if (room) room.cart = room.cart.filter((i) => i.id !== id);
    },
    clearGroupCart(state) {
      const room = state.rooms[state.currentRoomId];
      if (room) room.cart = [];
    },
    // Another tab changed the rooms.
    roomsSynced(state, { payload }) {
      state.rooms = payload || {};
      if (state.currentRoomId && !state.rooms[state.currentRoomId]) {
        state.currentRoomId = null;
        state.currentUser = null;
        state.notice = 'This room has been closed.';
      }
    },
    clearNotice(state) {
      state.notice = null;
    },
  },
});

export const { createRoom, joinRoom, leaveRoom, addFood, removeFood, clearGroupCart, roomsSynced, clearNotice } =
  groupSlice.actions;
export default groupSlice.reducer;

export const selectCurrentRoom = (s) => s.group.rooms[s.group.currentRoomId] ?? null;
