import { useEffect, useMemo, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  addFood, clearGroupCart, clearNotice, createRoom, generateRoomId, joinRoom, leaveRoom,
  removeFood, selectCurrentRoom,
} from '../store/groupSlice';
import { addOrder } from '../store/ordersSlice';
import { foodDatabase } from '../data/foodDatabase';
import { restaurants } from '../data/restaurants';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import useDocumentTitle from '../hooks/useDocumentTitle';
import LocationHeader from '../components/LocationHeader';

export default function GroupOrder() {
  useDocumentTitle('Group Order');
  const dispatch = useDispatch();
  const { state } = useLocation();
  const { user } = useAuth();
  const { showToast } = useToast();
  const rooms = useSelector((s) => s.group.rooms);
  const { currentRoomId, currentUser, notice } = useSelector((s) => s.group);
  const room = useSelector(selectCurrentRoom);

  const [createName, setCreateName] = useState(state?.name || user?.name || '');
  const [joinName, setJoinName] = useState(state?.name || user?.name || '');
  const [joinRoomId, setJoinRoomId] = useState(state?.roomId || '');
  const [filter, setFilter] = useState('All');

  // A room deleted from another tab shows a notice here.
  useEffect(() => {
    if (notice) {
      showToast(notice, 'error');
      dispatch(clearNotice());
    }
  }, [notice, dispatch, showToast]);

  const menu = useMemo(
    () => (filter === 'All' ? foodDatabase : foodDatabase.filter((i) => i.restaurant === filter)),
    [filter]
  );

  const handleCreate = () => {
    const name = createName.trim();
    if (!name) return showToast('Please enter your name to create a room.', 'error');
    dispatch(createRoom({ roomId: generateRoomId(rooms), name }));
  };

  const handleJoin = () => {
    const name = joinName.trim();
    const roomId = joinRoomId.trim().toUpperCase();
    if (!name || !roomId) return showToast('Please enter your name and a Room ID.', 'error');
    if (!rooms[roomId]) return showToast('Room not found! Please check the ID.', 'error');
    dispatch(joinRoom({ roomId, name }));
  };

  const copyRoomId = () => {
    navigator.clipboard?.writeText(currentRoomId).then(
      () => showToast('Room ID copied!', 'success'),
      () => showToast('Could not copy - select the ID manually.', 'error')
    );
  };

  const total = room ? room.cart.reduce((sum, i) => sum + i.price, 0) : 0;
  const members = room ? room.members.length : 1;
  const share = members > 0 ? (total / members).toFixed(2) : '0.00';

  const placeOrder = () => {
    if (!room || room.cart.length === 0) return showToast('Add some items to the cart first!', 'error');
    dispatch(
      addOrder({
        title: `Group order ${currentRoomId}`,
        icon: '👥',
        amount: Math.round(Number(share)),
        userEmail: user?.email,
        source: 'group',
        items: room.cart.map((i) => ({ name: i.name, qty: 1, price: i.price, restaurantName: i.restaurant })),
      })
    );
    dispatch(clearGroupCart());
    showToast(`Group Order Placed! Each member pays ₹${share}.`, 'success');
  };

  return (
    <div className="themed group-page">
      <LocationHeader />
      <div className="back"><Link to="/home">← Back to Home</Link></div>

      <div className="hero">
        <h2>👥 Group Order</h2>
        <p>Order together with friends &amp; split the bill equally!</p>
      </div>

      <div className="how">
        <div className="step"><span className="num">1</span> Create or Join a Room</div>
        <div className="arrow">›</div>
        <div className="step"><span className="num">2</span> Everyone adds their items</div>
        <div className="arrow">›</div>
        <div className="step"><span className="num">3</span> Place order &amp; split bill</div>
      </div>

      {!room ? (
        <div className="page" id="lobby-view">
          <div className="card">
            <div className="card-header">
              <div className="card-icon">🏠</div>
              <div><h3>Create a Room</h3><p>Start a group order &amp; share the Room ID with friends</p></div>
            </div>
            <div className="input-row">
              <input className="input-box" type="text" placeholder="Your Name" aria-label="Your name" value={createName} onChange={(e) => setCreateName(e.target.value)} />
            </div>
            <button type="button" className="btn-primary" onClick={handleCreate}>+ Create Room</button>
          </div>

          <div className="or-divider">── or ──</div>

          <div className="card">
            <div className="card-header">
              <div className="card-icon">🔗</div>
              <div><h3>Join a Room</h3><p>Enter the Room ID shared by your friend</p></div>
            </div>
            <div className="input-row">
              <input className="input-box" type="text" placeholder="Your Name" aria-label="Your name to join" value={joinName} onChange={(e) => setJoinName(e.target.value)} />
              <input className="input-box" type="text" placeholder="Enter Room ID (e.g. CHAT-4821)" aria-label="Room ID" value={joinRoomId} onChange={(e) => setJoinRoomId(e.target.value)} />
            </div>
            <button type="button" className="btn-outline" onClick={handleJoin}>Join Room →</button>
          </div>
        </div>
      ) : (
        <div className="page" id="room-view">
          <div className="room-header">
            <div className="room-info">
              <h2>Room ID: <span className="highlight">{currentRoomId}</span></h2>
              <p>Ordering from: <span>Global Menu</span></p>
            </div>
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              <button type="button" className="btn-outline leave-btn" onClick={copyRoomId}>Copy ID</button>
              <button type="button" className="btn-outline leave-btn" onClick={() => dispatch(leaveRoom())}>Leave Room</button>
            </div>
          </div>

          <div className="room-grid">
            <div className="room-left">
              <div className="card members-card">
                <h3>👥 Room Members</h3>
                <ul className="members-list">
                  {room.members.map((m) => (
                    <li className="member-item" key={m}>
                      <div className="member-avatar">{m.charAt(0).toUpperCase()}</div>
                      <span>{m}{m === currentUser ? ' (You)' : ''}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="card menu-card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16, gap: 8, flexWrap: 'wrap' }}>
                  <h3 style={{ margin: 0 }}>🍕 Add Food to Group Cart</h3>
                  <select className="input-box" style={{ width: 'auto', padding: '6px 12px', fontSize: 13 }} value={filter} onChange={(e) => setFilter(e.target.value)} aria-label="Filter by restaurant">
                    <option value="All">All Restaurants</option>
                    {restaurants.map((r) => <option key={r.id} value={r.name}>{r.name}</option>)}
                  </select>
                </div>
                <div className="mock-menu" style={{ maxHeight: 400, overflowY: 'auto', paddingRight: 8 }}>
                  {menu.map((item) => (
                    <div className="menu-item" key={item.id}>
                      <div>
                        <h4>{item.icon} {item.name}</h4>
                        <p style={{ marginTop: 2 }}>₹{item.price} • <span style={{ fontSize: 11, opacity: 0.8 }}>{item.restaurant}</span></p>
                      </div>
                      <button type="button" className="btn-primary small-btn" onClick={() => dispatch(addFood(item))}>+ Add</button>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="room-right">
              <div className="card cart-card">
                <h3>🛒 Group Cart</h3>
                <div className="group-cart-items">
                  {room.cart.length === 0 ? (
                    <div className="empty-cart">Cart is empty. Add some food!</div>
                  ) : (
                    room.cart.map((item) => (
                      <div className="cart-item" key={item.id}>
                        <div className="cart-item-info">
                          <span>{item.name}</span>
                          <div className="cart-item-user">Added by {item.addedBy}</div>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                          <span style={{ fontWeight: 'bold' }}>₹{item.price}</span>
                          <button type="button" className="btn-outline" style={{ padding: '4px 8px', fontSize: 12 }} aria-label={`Remove ${item.name}`} onClick={() => dispatch(removeFood(item.id))}>✕</button>
                        </div>
                      </div>
                    ))
                  )}
                </div>

                <div className="cart-summary">
                  <div className="summary-row"><span>Total Bill:</span><span className="total-price">₹{total}</span></div>
                  <div className="summary-row split-row"><span>Total Members:</span><span>{members}</span></div>
                  <div className="summary-row split-result"><span>Your Share:</span><span className="highlight-price">₹{share}</span></div>
                </div>

                <button type="button" className="btn-primary full-btn" onClick={placeOrder}>Place Group Order</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
