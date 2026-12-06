import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { DEMO_USER, useAuth } from '../context/AuthContext';
import useDocumentTitle from '../hooks/useDocumentTitle';

export default function Login() {
  useDocumentTitle('Login');
  const { login, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from || '/home';
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');

  if (isAuthenticated) return <Navigate to={redirectTo} replace />;

  const update = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }));

  const attempt = (email, password) => {
    const result = login(email, password);
    if (result.ok) navigate(redirectTo, { replace: true });
    else setError(result.error);
  };

  return (
    <div className="login-page">
      <div className="container">
        <h1>ChatoraAF</h1>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            attempt(form.email, form.password);
          }}
        >
          <input type="email" placeholder="Enter Your Email" aria-label="Email" autoComplete="email" required value={form.email} onChange={update('email')} />
          <input type="password" placeholder="Enter Your Password" aria-label="Password" autoComplete="current-password" required value={form.password} onChange={update('password')} />
          {error && <p className="form-error" role="alert">{error}</p>}
          <button type="submit">Login 🍔</button>
        </form>
        <button type="button" className="demo-btn" onClick={() => attempt(DEMO_USER.email, DEMO_USER.password)}>
          Use demo account
        </button>
        <p className="auth-switch">
          New here? <Link to="/register">Register now</Link>
        </p>
      </div>
    </div>
  );
}
