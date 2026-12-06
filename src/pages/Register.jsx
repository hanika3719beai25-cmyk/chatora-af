import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import FormField from '../components/FormField';
import useDocumentTitle from '../hooks/useDocumentTitle';

const EMPTY = { name: '', email: '', password: '', confirm: '' };

export function validateRegistration({ name, email, password, confirm }) {
  if (name.trim().length < 2) return 'Please enter your full name.';
  if (!/^\S+@\S+\.\S+$/.test(email.trim())) return 'Please enter a valid email address.';
  if (password.length < 6) return 'Password must be at least 6 characters.';
  if (password !== confirm) return 'Passwords do not match.';
  return '';
}

export default function Register() {
  useDocumentTitle('Register');
  const { register, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState(EMPTY);
  const [error, setError] = useState('');

  if (isAuthenticated) return <Navigate to="/home" replace />;

  const update = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }));

  const onSubmit = (e) => {
    e.preventDefault();
    const problem = validateRegistration(form);
    if (problem) return setError(problem);
    const result = register(form);
    if (!result.ok) return setError(result.error);
    navigate('/home', { replace: true });
  };

  return (
    <div className="register-page">
      <div className="register-container">
        <h2>Register Now</h2>
        <form onSubmit={onSubmit} noValidate>
          <FormField id="reg-name" label="Full Name" type="text" placeholder="Enter your name" autoComplete="name" required value={form.name} onChange={update('name')} />
          <FormField id="reg-email" label="Email" type="email" placeholder="Enter your email" autoComplete="email" required value={form.email} onChange={update('email')} />
          <FormField id="reg-pass" label="Password" type="password" placeholder="Enter password (min 6 characters)" autoComplete="new-password" required value={form.password} onChange={update('password')} />
          <FormField id="reg-confirm" label="Confirm Password" type="password" placeholder="Confirm password" autoComplete="new-password" required value={form.confirm} onChange={update('confirm')} />
          {error && <p className="form-error dark" role="alert">{error}</p>}
          <button type="submit" className="register-btn">Register</button>
        </form>
        <div className="login-link">
          Already have an account? <Link to="/login">Login</Link>
        </div>
      </div>
    </div>
  );
}
