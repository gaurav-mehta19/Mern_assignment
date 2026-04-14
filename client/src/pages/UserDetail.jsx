import { useEffect, useState } from 'react';
import { useParams, useNavigate, useSearchParams, Link } from 'react-router-dom';
import useUsers from '../hooks/useUsers';
import useAuth from '../hooks/useAuth';
import { isAdmin } from '../utils/roleHelpers';
import Badge from '../components/common/Badge';
import Button from '../components/common/Button';
import Input from '../components/common/Input';
import Modal from '../components/common/Modal';
import Spinner from '../components/common/Spinner';

const UserDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const isEditMode = searchParams.get('edit') === 'true';

  const { user: currentUser } = useAuth();
  const { fetchUserById, updateUser, deleteUser } = useUsers();

  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(isEditMode);
  const [saving, setSaving] = useState(false);
  const [deactivating, setDeactivating] = useState(false);
  const [deactivateModal, setDeactivateModal] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const [form, setForm] = useState({ name: '', email: '', role: '', password: '' });
  const [formErrors, setFormErrors] = useState({});

  useEffect(() => {
    const load = async () => {
      const data = await fetchUserById(id);
      setUser(data);
      if (data) setForm({ name: data.name, email: data.email, role: data.role, password: '' });
      setLoading(false);
    };
    load();
  }, [id, fetchUserById]);

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    setFormErrors((prev) => ({ ...prev, [e.target.name]: '' }));
  };

  const validate = () => {
    const errors = {};
    if (!form.name.trim()) errors.name = 'Name is required';
    if (!form.email.trim()) errors.email = 'Email is required';
    return errors;
  };

  const handleSave = async () => {
    const errors = validate();
    if (Object.keys(errors).length > 0) { setFormErrors(errors); return; }

    setSaving(true);
    setErrorMsg('');
    try {
      const payload = { name: form.name, email: form.email, role: form.role };
      if (form.password) payload.password = form.password;
      const updated = await updateUser(id, payload);
      setUser(updated);
      setEditing(false);
      setSuccessMsg('User updated successfully');
      setTimeout(() => setSuccessMsg(''), 3000);
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Update failed');
    } finally {
      setSaving(false);
    }
  };

  const handleDeactivate = async () => {
    setDeactivating(true);
    try {
      await deleteUser(id);
      navigate('/users');
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Deactivation failed');
    } finally {
      setDeactivating(false);
      setDeactivateModal(false);
    }
  };

  if (loading) return <div className="full-page-center"><Spinner size="lg" /></div>;
  if (!user) return <div className="page"><div className="alert alert-danger">User not found</div></div>;

  return (
    <div className="page">
      <div className="page-header">
        <div className="page-header-left">
          <Link to="/users" className="back-link">← Users</Link>
          <h1 className="page-title">{user.name}</h1>
          <p className="page-subtitle">{user.email}</p>
        </div>
        {isAdmin(currentUser) && (
          <div className="page-actions">
            {!editing ? (
              <>
                <Button variant="secondary" onClick={() => setEditing(true)}>Edit</Button>
                {user.isActive && (
                  <Button variant="danger" onClick={() => setDeactivateModal(true)}>Deactivate</Button>
                )}
              </>
            ) : (
              <>
                <Button variant="ghost" onClick={() => { setEditing(false); setFormErrors({}); }}>Cancel</Button>
                <Button variant="primary" loading={saving} onClick={handleSave}>Save</Button>
              </>
            )}
          </div>
        )}
      </div>

      {successMsg && <div className="alert alert-success">{successMsg}</div>}
      {errorMsg && <div className="alert alert-danger">{errorMsg}</div>}

      <div className="detail-grid">
        <div className="card">
          <div className="card-header">
            <h2 className="card-title">User Information</h2>
          </div>
          <div className="card-body">
            {editing ? (
              <div className="form-fields">
                <Input label="Name" name="name" value={form.name} onChange={handleChange} error={formErrors.name} required />
                <Input label="Email" name="email" type="email" value={form.email} onChange={handleChange} error={formErrors.email} required />
                <div className="form-group">
                  <label className="form-label">Role</label>
                  <select name="role" value={form.role} onChange={handleChange} className="form-select">
                    <option value="user">User</option>
                    <option value="manager">Manager</option>
                    <option value="admin">Admin</option>
                  </select>
                </div>
                <Input label="New Password (optional)" name="password" type="password" value={form.password} onChange={handleChange} placeholder="Leave blank to keep current" />
              </div>
            ) : (
              <div className="profile-info-grid">
                <div className="info-item">
                  <span className="info-label">Full Name</span>
                  <span className="info-value">{user.name}</span>
                </div>
                <div className="info-item">
                  <span className="info-label">Email</span>
                  <span className="info-value">{user.email}</span>
                </div>
                <div className="info-item">
                  <span className="info-label">Role</span>
                  <Badge type="role" value={user.role} />
                </div>
                <div className="info-item">
                  <span className="info-label">Status</span>
                  <Badge type="status" value={user.isActive} />
                </div>
                <div className="info-item">
                  <span className="info-label">Created</span>
                  <span className="info-value">{new Date(user.createdAt).toLocaleDateString()}</span>
                </div>
                <div className="info-item">
                  <span className="info-label">Last Updated</span>
                  <span className="info-value">{new Date(user.updatedAt).toLocaleDateString()}</span>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <Modal isOpen={deactivateModal} onClose={() => setDeactivateModal(false)} title="Deactivate User" size="sm">
        <p className="modal-text">
          Are you sure you want to deactivate <strong>{user.name}</strong>? They will no longer be able to log in.
        </p>
        <div className="modal-footer">
          <Button variant="secondary" onClick={() => setDeactivateModal(false)}>Cancel</Button>
          <Button variant="danger" loading={deactivating} onClick={handleDeactivate}>Deactivate</Button>
        </div>
      </Modal>
    </div>
  );
};

export default UserDetail;
