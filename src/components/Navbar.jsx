import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { selectCartCount } from '../store/cartSlice';
import { useDeliveryLocation } from '../context/LocationContext';
import { img } from '../utils/assets';

const LINKS = [
  { to: '/home', label: 'Home' },
  { to: '/restaurants', label: 'Restaurants' },
  { to: '/tiffin', label: 'Tiffin' },
  { to: '/diet', label: 'Diet Plans' },
  { to: '/budget', label: 'Budget' },
  { to: '/group', label: 'Group Order' },
  { to: '/reviews', label: 'Reviews' },
  { to: '/profile', label: 'Profile' },
];

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [query, setQuery] = useState('');
  const count = useSelector(selectCartCount);
  const { location, setLocation, locations } = useDeliveryLocation();
  const navigate = useNavigate();

  const closeMenu = () => setMenuOpen(false);

  const handleSearch = (e) => {
    e.preventDefault();
    const q = query.trim();
    navigate(q ? `/restaurants?q=${encodeURIComponent(q)}` : '/restaurants');
    closeMenu();
  };

  return (
    <nav className={`navbar${menuOpen ? ' menu-open' : ''}`} aria-label="Main navigation">
      <Link to="/home" className="nav-logo" style={{ display: 'flex', alignItems: 'center' }} onClick={closeMenu}>
        <img src={img('wlcmchotora.png')} alt="ChatoraAF logo" style={{ height: 40, marginRight: 10 }} />
        CHATORAAF
      </Link>

      <form className="nav-search" role="search" onSubmit={handleSearch}>
        <i className="fas fa-search" aria-hidden="true"></i>
        <input
          type="text"
          placeholder="Search food, restaurants..."
          aria-label="Search food or restaurants"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </form>

      <div className="nav-loc hm">
        <i className="fas fa-map-marker-alt" style={{ color: 'var(--fire)' }} aria-hidden="true"></i>
        <select value={location} onChange={(e) => setLocation(e.target.value)} aria-label="Delivery location">
          {locations.map((l) => (
            <option key={l} value={l}>
              {l}
            </option>
          ))}
        </select>
      </div>

      <div className="nav-links">
        {LINKS.map((l) => (
          <NavLink key={l.to} to={l.to} className="hm" onClick={closeMenu}>
            {l.label}
          </NavLink>
        ))}
        <NavLink to="/cart" className="cart" onClick={closeMenu}>
          🛒 Cart ({count})
        </NavLink>
      </div>

      <button
        type="button"
        className="nav-toggle"
        aria-label="Toggle menu"
        aria-expanded={menuOpen}
        onClick={() => setMenuOpen((o) => !o)}
      >
        {menuOpen ? '✕' : '☰'}
      </button>
    </nav>
  );
}
