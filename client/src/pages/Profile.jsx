import { useState } from 'react';
import useAuth from '../hooks/useAuth';
import { updateProfileApi } from '../api/users.api';
import Badge from '../components/common/Badge';
import Button from '../components/common/Button';
import Input from '../components/common/Input';

const Profile = () => {
  const { user, setUser } = useAuth();
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({ name: user?.name || '', password: '', confirmPassword: '' });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [apiError, setApiError] = useState('');

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    setErrors((prev) => ({ ...prev, [e.target.name]: '' }));
    setApiError('');
  };

  const validate = () => {
    const errs = {};
    if (!form.name.trim()) errs.name = 'Name is required';
    if (form.password && form.password.length < 6)
      errs.password = 'Password must be at least 6 characters';
    if (form.password && form.password !== form.confirmPassword)
      errs.confirmPassword = 'Passwords do not match';
    return errs;
  };

  const handleSave = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) { setErrors(errs); return; }

    setLoading(true);
    setApiError('');
    try {
      const payload = { name: form.name };
      if (form.password) payload.password = form.password;
      const { data } = await updateProfileApi(payload);
      setUser((prev) => ({ ...prev, name: data.data.name }));
      setEditing(false);
      setForm((prev) => ({ ...prev, password: '', confirmPassword: '' }));
      setSuccessMsg('Profile updated successfully');
      setTimeout(() => setSuccessMsg(''), 3000);
    } catch (err) {
      setApiError(err.response?.data?.message || 'Update failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1 className="page-title">My Profile</h1>
          <p className="page-subtitle">Manage your account settings</p>
        </div>
        {!editing && (
          <Button variant="secondary" onClick={() => setEditing(true)}>
            Edit Profile
          </Button>
        )}
      </div>

      {successMsg && <div className="alert alert-success">{successMsg}</div>}
      {apiError && <div className="alert alert-danger">{apiError}</div>}

      <div className="profile-layout">
        <div className="card profile-avatar-card">
          <div className="profile-avatar-large">{user?.name?.charAt(0).toUpperCase()}</div>
          <h3 className="profile-name">{user?.name}</h3>
          <p className="profile-email">{user?.email}</p>
          <Badge type="role" value={user?.role} />
          <div style={{ marginTop: 'var(--space-3)' }}>
            <Badge type="status" value={user?.isActive} />
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <h2 className="card-title">{editing ? 'Edit Profile' : 'Account Details'}</h2>
            {editing && (
              <Button variant="ghost" size="sm" onClick={() => { setEditing(false); setForm({ name: user.name, password: '', confirmPassword: '' }); setErrors({}); }}>
                Cancel
              </Button>
            )}
          </div>
          <div className="card-body">
            {editing ? (
              <form onSubmit={handleSave} className="form-fields">
                <Input
                  label="Full Name"
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  error={errors.name}
                  required
                />
                <div className="form-group">
                  <label className="form-label">Email Address</label>
                  <input value={user?.email} className="form-input" disabled />
                  <p className="form-hint">Email cannot be changed from your profile</p>
                </div>
                <Input
                  label="New Password"
                  name="password"
                  type="password"
                  value={form.password}
                  onChange={handleChange}
                  error={errors.password}
                  placeholder="Leave blank to keep current password"
                />
                {form.password && (
                  <Input
                    label="Confirm Password"
                    name="confirmPassword"
                    type="password"
                    value={form.confirmPassword}
                    onChange={handleChange}
                    error={errors.confirmPassword}
                    placeholder="Re-enter new password"
                  />
                )}
                <div className="form-actions">
                  <Button type="submit" variant="primary" loading={loading}>
                    Save Changes
                  </Button>
                </div>
              </form>
            ) : (
              <div className="profile-info-grid">
                <div className="info-item">
                  <span className="info-label">Full Name</span>
                  <span className="info-value">{user?.name}</span>
                </div>
                <div className="info-item">
                  <span className="info-label">Email Address</span>
                  <span className="info-value">{user?.email}</span>
                </div>
                <div className="info-item">
                  <span className="info-label">Role</span>
                  <Badge type="role" value={user?.role} />
                </div>
                <div className="info-item">
                  <span className="info-label">Account Status</span>
                  <Badge type="status" value={user?.isActive} />
                </div>
                <div className="info-item">
                  <span className="info-label">Password</span>
                  <span className="info-value">••••••••</span>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
