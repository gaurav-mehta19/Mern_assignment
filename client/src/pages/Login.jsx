import { useState } from 'react';
import { useNavigate, Navigate, Link } from 'react-router-dom';
import useAuth from '../hooks/useAuth';
import Button from '../components/common/Button';
import Input from '../components/common/Input';

const DEMO_ACCOUNTS = [
  { role: 'Admin',   badgeClass: 'badge-admin',     email: 'alice@test.com',  password: 'Admin@123'   },
  { role: 'Manager', badgeClass: 'badge-manager',   email: 'carol@test.com',  password: 'Manager@123' },
  { role: 'User',    badgeClass: 'badge-user-role', email: 'frank@test.com',  password: 'User@1234'   },
];

const Login = () => {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (user) return <Navigate to="/dashboard" replace />;

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    setError('');
  };

  const fillCredential = (email, password) => {
    setForm({ email, password });
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.email || !form.password) {
      setError('Please enter email and password');
      return;
    }
    setLoading(true);
    try {
      await login(form);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-header">
          <h1 className="auth-title">UserHub</h1>
          <p className="auth-subtitle">Sign in to your account</p>
        </div>

        <form onSubmit={handleSubmit} className="auth-form">
          {error && <div className="alert alert-danger">{error}</div>}

          <Input
            label="Email address"
            name="email"
            type="email"
            value={form.email}
            onChange={handleChange}
            placeholder="you@example.com"
            required
          />

          <Input
            label="Password"
            name="password"
            type="password"
            value={form.password}
            onChange={handleChange}
            placeholder="••••••••"
            required
          />

          <Button type="submit" variant="primary" loading={loading} className="btn-full">
            Sign in
          </Button>
        </form>

        <div className="auth-footer">
          <p style={{ textAlign: 'center', color: 'var(--text-secondary)', fontSize: 'var(--text-sm)', marginBottom: '1rem' }}>
            New here?{' '}
            <Link to="/register" style={{ color: 'var(--primary)', textDecoration: 'none', fontWeight: 500 }}>
              Create an account
            </Link>
          </p>

          <p className="auth-hint-title">Click to auto-fill demo credentials</p>
          <div className="auth-credentials">
            {DEMO_ACCOUNTS.map(({ role, badgeClass, email, password }) => (
              <button
                key={role}
                type="button"
                className="credential-item"
                onClick={() => fillCredential(email, password)}
                style={{
                  width: '100%',
                  background: form.email === email ? 'var(--color-accent-light)' : 'transparent',
                  border: '1px solid var(--color-border)',
                  borderRadius: 'var(--radius-md)',
                  padding: '0.5rem 0.75rem',
                  cursor: 'pointer',
                  textAlign: 'left',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.75rem',
                }}
              >
                <span className={`badge ${badgeClass}`}>{role}</span>
                <code style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-secondary)' }}>
                  {email}
                </code>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
