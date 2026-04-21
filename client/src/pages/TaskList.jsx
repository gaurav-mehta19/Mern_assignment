import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { getTasksApi, deleteTaskApi } from '../api/tasks.api';
import useAuth from '../hooks/useAuth';
import Button from '../components/common/Button';
import Modal from '../components/common/Modal';
import Spinner from '../components/common/Spinner';

const statusClass = (s) => `badge badge-${s === 'in-progress' ? 'in-progress' : s}`;
const priorityClass = (p) => `badge badge-${p}`;

const TaskList = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [tasks, setTasks] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [filters, setFilters] = useState({ search: '', status: '', priority: '', page: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [deleteModal, setDeleteModal] = useState({ open: false, taskId: null, taskTitle: '' });
  const [deleting, setDeleting] = useState(false);

  const fetchTasks = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = { page: filters.page, limit: 10 };
      if (filters.search) params.search = filters.search;
      if (filters.status) params.status = filters.status;
      if (filters.priority) params.priority = filters.priority;

      const { data } = await getTasksApi(params);
      setTasks(data.data.tasks);
      setPagination({
        page: data.data.page,
        totalPages: data.data.totalPages,
        total: data.data.total,
      });
    } catch {
      setError('Failed to load tasks');
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  const handleFilterChange = (e) => {
    setFilters((prev) => ({ ...prev, [e.target.name]: e.target.value, page: 1 }));
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await deleteTaskApi(deleteModal.taskId);
      setDeleteModal({ open: false, taskId: null, taskTitle: '' });
      fetchTasks();
    } catch {
      setError('Failed to delete task');
    } finally {
      setDeleting(false);
    }
  };

  const formatDate = (date) => {
    if (!date) return '—';
    return new Date(date).toLocaleDateString();
  };

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Tasks</h1>
          <p className="page-subtitle">
            {user?.role === 'user' ? 'Your tasks' : 'All tasks across users'}
          </p>
        </div>
        <Button variant="primary" onClick={() => navigate('/tasks/create')}>
          + New Task
        </Button>
      </div>

      <div className="card" style={{ marginBottom: '1.5rem' }}>
        <div className="card-body">
          <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
            <input
              className="form-input"
              name="search"
              value={filters.search}
              onChange={handleFilterChange}
              placeholder="Search by title..."
              style={{ flex: 1, minWidth: 180 }}
            />
            <select className="form-input" name="status" value={filters.status} onChange={handleFilterChange} style={{ minWidth: 140 }}>
              <option value="">All statuses</option>
              <option value="pending">Pending</option>
              <option value="in-progress">In Progress</option>
              <option value="completed">Completed</option>
            </select>
            <select className="form-input" name="priority" value={filters.priority} onChange={handleFilterChange} style={{ minWidth: 140 }}>
              <option value="">All priorities</option>
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </select>
          </div>
        </div>
      </div>

      {error && <div className="alert alert-danger" style={{ marginBottom: '1rem' }}>{error}</div>}

      <div className="card">
        {loading ? (
          <div style={{ padding: '3rem', textAlign: 'center' }}>
            <Spinner size="lg" />
          </div>
        ) : tasks.length === 0 ? (
          <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>
            No tasks found.{' '}
            <button
              onClick={() => navigate('/tasks/create')}
              style={{ color: 'var(--primary)', background: 'none', border: 'none', cursor: 'pointer' }}
            >
              Create your first task
            </button>
          </div>
        ) : (
          <div className="table-container">
            <table className="table">
              <thead>
                <tr>
                  <th>Title</th>
                  <th>Status</th>
                  <th>Priority</th>
                  <th>Due Date</th>
                  {user?.role !== 'user' && <th>Owner</th>}
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {tasks.map((task) => (
                  <tr key={task._id}>
                    <td>
                      <div style={{ fontWeight: 500 }}>{task.title}</div>
                      {task.description && (
                        <div style={{ color: 'var(--text-muted)', fontSize: 'var(--text-sm)', marginTop: 2 }}>
                          {task.description.length > 60 ? task.description.slice(0, 60) + '…' : task.description}
                        </div>
                      )}
                    </td>
                    <td>
                      <span className={statusClass(task.status)}>{task.status}</span>
                    </td>
                    <td>
                      <span className={priorityClass(task.priority)}>{task.priority}</span>
                    </td>
                    <td style={{ color: 'var(--text-secondary)', fontSize: 'var(--text-sm)' }}>
                      {formatDate(task.dueDate)}
                    </td>
                    {user?.role !== 'user' && (
                      <td style={{ fontSize: 'var(--text-sm)', color: 'var(--text-secondary)' }}>
                        {task.userId?.name || '—'}
                      </td>
                    )}
                    <td>
                      <div style={{ display: 'flex', gap: '0.5rem' }}>
                        <Button size="sm" variant="secondary" onClick={() => navigate(`/tasks/${task._id}`)}>
                          View
                        </Button>
                        <Button
                          size="sm"
                          variant="danger"
                          onClick={() => setDeleteModal({ open: true, taskId: task._id, taskTitle: task.title })}
                        >
                          Delete
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {!loading && tasks.length > 0 && (
          <div style={{ padding: '1rem 1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid var(--border)' }}>
            <span style={{ color: 'var(--text-secondary)', fontSize: 'var(--text-sm)' }}>
              {pagination.total} task{pagination.total !== 1 ? 's' : ''}
            </span>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <Button
                size="sm"
                variant="secondary"
                disabled={filters.page <= 1}
                onClick={() => setFilters((p) => ({ ...p, page: p.page - 1 }))}
              >
                Previous
              </Button>
              <span style={{ padding: '0.25rem 0.75rem', color: 'var(--text-secondary)', fontSize: 'var(--text-sm)' }}>
                {filters.page} / {pagination.totalPages}
              </span>
              <Button
                size="sm"
                variant="secondary"
                disabled={filters.page >= pagination.totalPages}
                onClick={() => setFilters((p) => ({ ...p, page: p.page + 1 }))}
              >
                Next
              </Button>
            </div>
          </div>
        )}
      </div>

      <Modal
        isOpen={deleteModal.open}
        onClose={() => setDeleteModal({ open: false, taskId: null, taskTitle: '' })}
        title="Delete Task"
        footer={
          <>
            <Button variant="secondary" onClick={() => setDeleteModal({ open: false, taskId: null, taskTitle: '' })}>
              Cancel
            </Button>
            <Button variant="danger" loading={deleting} onClick={handleDelete}>
              Delete Task
            </Button>
          </>
        }
      >
        <p className="modal-text">
          Are you sure you want to delete{' '}
          <strong style={{ color: 'var(--color-text-primary)' }}>{deleteModal.taskTitle}</strong>?
          <br />
          <span style={{ color: 'var(--color-danger)' }}>This action cannot be undone.</span>
        </p>
      </Modal>
    </div>
  );
};

export default TaskList;
