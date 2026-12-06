import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import useDocumentTitle from '../hooks/useDocumentTitle';
import { formatDate } from '../utils/format';
import { getOrderStatus } from '../utils/orders';

const compact = (n) => (n >= 1000 ? `₹${(n / 1000).toFixed(1).replace(/\.0$/, '')}k` : `₹${n}`);

export default function Profile() {
  useDocumentTitle('My Profile');
  const { user, updateProfile, logout } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const allOrders = useSelector((s) => s.orders.list);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState({ name: '', phone: '', address: '' });

  if (!user) return null; // logged out - the router is already redirecting

  // Orders belong to the account that placed them (sample orders are shown to everyone).
  const orders = allOrders.filter((o) => !o.userEmail || o.userEmail === user.email);

  const spent = orders.reduce((sum, o) => sum + o.amount, 0);
  const restaurantCount = new Set(orders.flatMap((o) => o.items.map((i) => i.restaurantName))).size;

  const startEdit = () => {
    setDraft({ name: user.name, phone: user.phone, address: user.address });
    setEditing(true);
  };

  const save = (e) => {
    e.preventDefault();
    if (draft.name.trim().length < 2) return showToast('Please enter your name.', 'error');
    updateProfile({ name: draft.name.trim(), phone: draft.phone.trim(), address: draft.address.trim() });
    setEditing(false);
    showToast('Profile updated!', 'success');
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const field = (key) => ({ value: draft[key], onChange: (e) => setDraft((d) => ({ ...d, [key]: e.target.value })) });

  return (
    <div className="themed profile-page">
      <header>
        <div className="logo">🍽 Chatora AF</div>
        <h1>My Profile</h1>
        <Link className="back-link" to="/home">← Home</Link>
      </header>

      <div className="page">
        <div className="profile-card">
          <div className="card-banner"></div>
          <div className="card-body">
            <div className="avatar-wrap">
              <div className="profile-img avatar-fallback" role="img" aria-label={`${user.name} avatar`}>
                {user.name.charAt(0).toUpperCase()}
              </div>
              <div className="avatar-badge">✓</div>
            </div>
            <div className="profile-name">{user.name}</div>
            <div className="profile-tag">🌟 Regular Foodie</div>

            <div className="stats">
              <div className="stat"><span className="num">{orders.length}</span><span className="label">Orders</span></div>
              <div className="stat"><span className="num">{compact(spent)}</span><span className="label">Spent</span></div>
              <div className="stat"><span className="num">{restaurantCount}</span><span className="label">Faves</span></div>
            </div>

            {!editing && <button type="button" className="btn-primary" onClick={startEdit}>✏️ Edit Profile</button>}
            <button type="button" className="btn-logout" onClick={handleLogout}>Log out</button>
          </div>
        </div>

        <div className="right-col">
          <div className="panel">
            <div className="panel-title"><span>📋</span> Personal Information</div>
            {editing ? (
              <form className="edit-form" onSubmit={save}>
                <label>Full name<input type="text" {...field('name')} required /></label>
                <label>Phone<input type="tel" {...field('phone')} placeholder="+91 ..." /></label>
                <label>Address<input type="text" {...field('address')} placeholder="Hostel / block / room" /></label>
                <div className="edit-actions">
                  <button type="submit" className="btn-primary">Save</button>
                  <button type="button" className="btn-secondary-edit" onClick={() => setEditing(false)}>Cancel</button>
                </div>
              </form>
            ) : (
              <>
                <div className="info-row"><div className="info-icon">📧</div><div className="info-text"><div className="label">Email</div><div className="value">{user.email}</div></div></div>
                <div className="info-row"><div className="info-icon">📞</div><div className="info-text"><div className="label">Phone</div><div className="value">{user.phone || 'Not added yet'}</div></div></div>
                <div className="info-row"><div className="info-icon">📍</div><div className="info-text"><div className="label">Address</div><div className="value">{user.address || 'Not added yet'}</div></div></div>
              </>
            )}
          </div>

          <div className="panel">
            <div className="panel-title"><span>🛍️</span> Recent Orders</div>
            {orders.slice(0, 8).map((o) => {
              const status = getOrderStatus(o);
              return (
                <div className="order-item" key={o.id}>
                  <div className="order-left">
                    <div className="order-icon">{o.icon}</div>
                    <div>
                      <div className="order-name">{o.title}</div>
                      <div className="order-date">{formatDate(o.date)}</div>
                    </div>
                  </div>
                  <div className="order-right">
                    <div className="order-amount">₹{o.amount}</div>
                    <div className={`order-status ${status === 'Delivered' ? 'status-delivered' : 'status-pending'}`}>{status}</div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
