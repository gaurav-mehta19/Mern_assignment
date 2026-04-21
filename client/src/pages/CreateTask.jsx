import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { createTaskApi } from '../api/tasks.api';
import { getUsersApi } from '../api/users.api';
import useAuth from '../hooks/useAuth';
import { isAdminOrManager } from '../utils/roleHelpers';
import Button from '../components/common/Button';
import Input from '../components/common/Input';

const CreateTask = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [form, setForm] = useState({
    title: '',
    description: '',
    status: 'pending',
    priority: 'medium',
    dueDate: '',
    assignedUserId: '',
  });
  const [users, setUsers] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isAdminOrManager(user)) {
      getUsersApi({ limit: 100 })
        .then(({ data }) => setUsers(data.data.users))
        .catch(() => {});
    }
  }, [user]);

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) {
      setError('Title is required');
      return;
    }
    setLoading(true);
    try {
      const payload = { ...form };
      if (!payload.dueDate) delete payload.dueDate;
      if (!payload.assignedUserId) delete payload.assignedUserId;
      const { data } = await createTaskApi(payload);
      navigate(`/tasks/${data.data._id}`);
    } catch (err) {
      const msg = err.response?.data?.message;
      const errors = err.response?.data?.error;
      setError(
        Array.isArray(errors) ? errors.map((e) => e.message).join(', ') : msg || 'Failed to create task'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1 className="page-title">New Task</h1>
          <p className="page-subtitle">Create a new task</p>
        </div>
        <Button variant="secondary" onClick={() => navigate('/tasks')}>Cancel</Button>
      </div>

      <div className="card" style={{ maxWidth: 640 }}>
        <div className="card-body">
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            {error && <div className="alert alert-danger">{error}</div>}

            <Input label="Title" name="title" value={form.title} onChange={handleChange} placeholder="Task title" required />

            <div className="form-group">
              <label className="form-label">Description</label>
              <textarea
                name="description"
                value={form.description}
                onChange={handleChange}
                placeholder="Optional description..."
                rows={4}
                maxLength={1000}
                style={{
                  width: '100%',
                  padding: '0.625rem 0.75rem',
                  border: '1px solid var(--color-border)',
                  borderRadius: 'var(--radius-md)',
                  fontSize: 'var(--text-sm)',
                  fontFamily: 'inherit',
                  resize: 'vertical',
                  outline: 'none',
                  color: 'var(--color-text-primary)',
                  background: 'var(--color-bg)',
                  boxSizing: 'border-box',
                }}
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div className="form-group">
                <label className="form-label">Status</label>
                <select className="form-input" name="status" value={form.status} onChange={handleChange}>
                  <option value="pending">Pending</option>
                  <option value="in-progress">In Progress</option>
                  <option value="completed">Completed</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Priority</label>
                <select className="form-input" name="priority" value={form.priority} onChange={handleChange}>
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                </select>
              </div>
            </div>

            <Input label="Due Date" name="dueDate" type="date" value={form.dueDate} onChange={handleChange} />

            {isAdminOrManager(user) && (
              <div className="form-group">
                <label className="form-label">Assign to</label>
                <select className="form-input" name="assignedUserId" value={form.assignedUserId} onChange={handleChange}>
                  <option value="">— Assign to myself —</option>
                  {users.map((u) => (
                    <option key={u._id} value={u._id}>
                      {u.name} ({u.role})
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end' }}>
              <Button type="button" variant="secondary" onClick={() => navigate('/tasks')}>Cancel</Button>
              <Button type="submit" variant="primary" loading={loading}>Create Task</Button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default CreateTask;
