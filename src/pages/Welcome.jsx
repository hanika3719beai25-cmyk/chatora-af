import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import useDocumentTitle from '../hooks/useDocumentTitle';
import { img } from '../utils/assets';

const TOPPINGS = ['🍕', '🧀', '🍅', '🍟'];

export default function Welcome() {
  useDocumentTitle('Welcome');
  const [splashHidden, setSplashHidden] = useState(false);
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const timer = setTimeout(() => setSplashHidden(true), 2500);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="welcome-page">
      <div className={`splash${splashHidden ? ' hide' : ''}`} aria-hidden={splashHidden}>
        <img src={img('wlcmchotora.png')} alt="Welcome to ChatoraAF" className="splash-logo" />
      </div>

      <div className="hero">
        <img src={img('man.jpg')} alt="Chatora Man enjoying pizza" />
        <div className="overlay"></div>
        {TOPPINGS.map((t) => (
          <div className="topping" key={t} aria-hidden="true">{t}</div>
        ))}
        <div className="content">
          <h2>Eat Like a Real Chatora 😎🔥</h2>
          <button type="button" onClick={() => navigate(isAuthenticated ? '/home' : '/login')}>
            {isAuthenticated ? 'Continue' : 'Login'}
          </button>
        </div>
      </div>

      {!isAuthenticated && (
        <h3>
          <Link id="register" to="/register">Register Now</Link>
        </h3>
      )}
    </div>
  );
}
