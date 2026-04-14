import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import useUsers from '../hooks/useUsers';
import Input from '../components/common/Input';
import Button from '../components/common/Button';

const CreateUser = () => {
  const navigate = useNavigate();
  const { createUser } = useUsers();

  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'user' });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState('');

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    setErrors((prev) => ({ ...prev, [e.target.name]: '' }));
    setApiError('');
  };

  const validate = () => {
    const errs = {};
    if (!form.name.trim()) errs.name = 'Name is required';
    if (!form.email.trim()) errs.email = 'Email is required';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) errs.email = 'Enter a valid email';
    if (!form.password) errs.password = 'Password is required';
    else if (form.password.length < 6) errs.password = 'Password must be at least 6 characters';
    return errs;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) { setErrors(errs); return; }

    setLoading(true);
    try {
      const created = await createUser(form);
      navigate(`/users/${created._id}`);
    } catch (err) {
      setApiError(err.response?.data?.message || 'Failed to create user');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page">
      <div className="page-header">
        <div className="page-header-left">
          <Link to="/users" className="back-link">← Users</Link>
          <h1 className="page-title">Create User</h1>
          <p className="page-subtitle">Add a new user to the system</p>
        </div>
      </div>

      <div className="card form-card">
        <div className="card-header">
          <h2 className="card-title">User Details</h2>
        </div>
        <div className="card-body">
          {apiError && <div className="alert alert-danger">{apiError}</div>}

          <form onSubmit={handleSubmit} className="form-fields">
            <Input
              label="Full Name"
              name="name"
              value={form.name}
              onChange={handleChange}
              error={errors.name}
              placeholder="John Doe"
              required
            />
            <Input
              label="Email Address"
              name="email"
              type="email"
              value={form.email}
              onChange={handleChange}
              error={errors.email}
              placeholder="john@example.com"
              required
            />
            <Input
              label="Password"
              name="password"
              type="password"
              value={form.password}
              onChange={handleChange}
              error={errors.password}
              placeholder="Min. 6 characters"
              required
            />
            <div className="form-group">
              <label className="form-label">
                Role <span className="form-required">*</span>
              </label>
              <select name="role" value={form.role} onChange={handleChange} className="form-select">
                <option value="user">User</option>
                <option value="manager">Manager</option>
                <option value="admin">Admin</option>
              </select>
            </div>

            <div className="form-actions">
              <Button variant="secondary" type="button" onClick={() => navigate('/users')}>
                Cancel
              </Button>
              <Button variant="primary" type="submit" loading={loading}>
                Create User
              </Button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default CreateUser;
