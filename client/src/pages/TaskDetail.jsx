import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getTaskByIdApi, updateTaskApi, deleteTaskApi } from '../api/tasks.api';
import { getUsersApi } from '../api/users.api';
import useAuth from '../hooks/useAuth';
import { isAdminOrManager } from '../utils/roleHelpers';
import Button from '../components/common/Button';
import Input from '../components/common/Input';
import Modal from '../components/common/Modal';
import Spinner from '../components/common/Spinner';

const statusClass = (s) => `badge badge-${s === 'in-progress' ? 'in-progress' : s}`;
const priorityClass = (p) => `badge badge-${p}`;

const TaskDetail = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [task, setTask] = useState(null);
  const [editMode, setEditMode] = useState(false);
  const [form, setForm] = useState({});
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [deleteModal, setDeleteModal] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const fetchTask = async () => {
      try {
        const { data } = await getTaskByIdApi(id);
        setTask(data.data);
        setForm({
          title: data.data.title,
          description: data.data.description || '',
          status: data.data.status,
          priority: data.data.priority,
          dueDate: data.data.dueDate ? data.data.dueDate.slice(0, 10) : '',
          assignedUserId: data.data.userId?._id || '',
        });
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load task');
      } finally {
        setLoading(false);
      }
    };
    fetchTask();
  }, [id]);

  useEffect(() => {
    if (isAdminOrManager(user)) {
      getUsersApi({ limit: 100 })
        .then(({ data }) => setUsers(data.data.users))
        .catch(() => {});
    }
  }, [user]);

  const canEdit =
    user?.role === 'admin' ||
    user?.role === 'manager' ||
    task?.userId?._id === user?._id ||
    task?.userId === user?._id;

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSave = async () => {
    if (!form.title?.trim()) { setError('Title is required'); return; }
    setSaving(true);
    setError('');
    try {
      const payload = { ...form };
      if (!payload.dueDate) delete payload.dueDate;
      // assignedUserId is only for create; use userId field for reassign via update
      if (payload.assignedUserId) {
        payload.userId = payload.assignedUserId;
      }
      delete payload.assignedUserId;
      const { data } = await updateTaskApi(id, payload);
      setTask(data.data);
      setEditMode(false);
      setSuccess('Task updated successfully');
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update task');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await deleteTaskApi(id);
      navigate('/tasks');
    } catch {
      setError('Failed to delete task');
      setDeleting(false);
    }
  };

  if (loading) return <div style={{ padding: '3rem', textAlign: 'center' }}><Spinner size="lg" /></div>;

  if (error && !task) {
    return (
      <div className="page">
        <div className="alert alert-danger">{error}</div>
        <Button variant="secondary" onClick={() => navigate('/tasks')}>Back to Tasks</Button>
      </div>
    );
  }

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1 className="page-title">{editMode ? 'Edit Task' : 'Task Details'}</h1>
          <p className="page-subtitle">Created {new Date(task?.createdAt).toLocaleDateString()}</p>
        </div>
        <div style={{ display: 'flex', gap: '0.75rem' }}>
          <Button variant="secondary" onClick={() => navigate('/tasks')}>Back</Button>
          {canEdit && !editMode && (
            <Button variant="primary" onClick={() => setEditMode(true)}>Edit</Button>
          )}
          {canEdit && (
            <Button variant="danger" onClick={() => setDeleteModal(true)}>Delete</Button>
          )}
        </div>
      </div>

      {error && <div className="alert alert-danger" style={{ marginBottom: '1rem' }}>{error}</div>}
      {success && <div className="alert alert-success" style={{ marginBottom: '1rem' }}>{success}</div>}

      <div className="card" style={{ maxWidth: 640 }}>
        <div className="card-body">
          {editMode ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              <Input label="Title" name="title" value={form.title} onChange={handleChange} required />

              <div className="form-group">
                <label className="form-label">Description</label>
                <textarea
                  name="description"
                  value={form.description}
                  onChange={handleChange}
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

              {isAdminOrManager(user) && users.length > 0 && (
                <div className="form-group">
                  <label className="form-label">Assigned to</label>
                  <select className="form-input" name="assignedUserId" value={form.assignedUserId} onChange={handleChange}>
                    <option value="">— Unassigned —</option>
                    {users.map((u) => (
                      <option key={u._id} value={u._id}>
                        {u.name} ({u.role})
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end' }}>
                <Button variant="secondary" onClick={() => { setEditMode(false); setError(''); }}>Cancel</Button>
                <Button variant="primary" loading={saving} onClick={handleSave}>Save Changes</Button>
              </div>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              <div>
                <div style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 4 }}>Title</div>
                <div style={{ fontSize: 'var(--text-lg)', fontWeight: 600, color: 'var(--color-text-primary)' }}>{task?.title}</div>
              </div>

              {task?.description && (
                <div>
                  <div style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 4 }}>Description</div>
                  <div style={{ color: 'var(--color-text-secondary)', lineHeight: 1.6 }}>{task.description}</div>
                </div>
              )}

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div>
                  <div style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 4 }}>Status</div>
                  <span className={statusClass(task?.status)}>{task?.status}</span>
                </div>
                <div>
                  <div style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 4 }}>Priority</div>
                  <span className={priorityClass(task?.priority)}>{task?.priority}</span>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div>
                  <div style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 4 }}>Due Date</div>
                  <div style={{ color: 'var(--color-text-secondary)' }}>
                    {task?.dueDate ? new Date(task.dueDate).toLocaleDateString() : '—'}
                  </div>
                </div>
                <div>
                  <div style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 4 }}>Assigned to</div>
                  <div style={{ color: 'var(--color-text-secondary)' }}>
                    {task?.userId?.name || '—'}
                    {task?.userId?.email && (
                      <div style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-muted)' }}>{task.userId.email}</div>
                    )}
                  </div>
                </div>
              </div>

              <div style={{ borderTop: '1px solid var(--color-border)', paddingTop: '1rem', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div>
                  <div style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 4 }}>Created</div>
                  <div style={{ color: 'var(--color-text-secondary)', fontSize: 'var(--text-sm)' }}>{new Date(task?.createdAt).toLocaleString()}</div>
                </div>
                <div>
                  <div style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 4 }}>Last Updated</div>
                  <div style={{ color: 'var(--color-text-secondary)', fontSize: 'var(--text-sm)' }}>{new Date(task?.updatedAt).toLocaleString()}</div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      <Modal
        isOpen={deleteModal}
        onClose={() => setDeleteModal(false)}
        title="Delete Task"
        footer={
          <>
            <Button variant="secondary" onClick={() => setDeleteModal(false)}>Cancel</Button>
            <Button variant="danger" loading={deleting} onClick={handleDelete}>Delete Task</Button>
          </>
        }
      >
        <p className="modal-text">
          Are you sure you want to delete{' '}
          <strong style={{ color: 'var(--color-text-primary)' }}>{task?.title}</strong>?
          <br />
          <span style={{ color: 'var(--color-danger)' }}>This action cannot be undone.</span>
        </p>
      </Modal>
    </div>
  );
};

export default TaskDetail;
