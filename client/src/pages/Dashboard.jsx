import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import useAuth from '../hooks/useAuth';
import { getUsersApi } from '../api/users.api';
import { getTasksApi } from '../api/tasks.api';
import { isAdminOrManager, isAdmin } from '../utils/roleHelpers';
import Badge from '../components/common/Badge';

const StatCard = ({ title, value, description, accent, to }) => {
  const inner = (
    <div className="stat-card" style={{ borderTop: `3px solid ${accent}`, cursor: to ? 'pointer' : 'default' }}>
      <p className="stat-label">{title}</p>
      <p className="stat-value">{value}</p>
      <p className="stat-description">{description}</p>
    </div>
  );
  return to ? <Link to={to} style={{ textDecoration: 'none' }}>{inner}</Link> : inner;
};

const Dashboard = () => {
  const { user } = useAuth();
  const [userStats, setUserStats] = useState({ total: 0, active: 0, admins: 0, managers: 0 });
  const [taskStats, setTaskStats] = useState({ total: 0, pending: 0, inProgress: 0, completed: 0 });
  const [recentUsers, setRecentUsers] = useState([]);
  const [recentTasks, setRecentTasks] = useState([]);
  const [loadingUsers, setLoadingUsers] = useState(false);
  const [loadingTasks, setLoadingTasks] = useState(false);

  useEffect(() => {
    // Task stats — all roles
    setLoadingTasks(true);
    Promise.all([
      getTasksApi({ limit: 100 }),
      getTasksApi({ status: 'pending', limit: 1 }),
      getTasksApi({ status: 'in-progress', limit: 1 }),
      getTasksApi({ status: 'completed', limit: 1 }),
      getTasksApi({ limit: 5 }),
    ])
      .then(([all, pending, inProg, done, recent]) => {
        setTaskStats({
          total: all.data.data.total,
          pending: pending.data.data.total,
          inProgress: inProg.data.data.total,
          completed: done.data.data.total,
        });
        setRecentTasks(recent.data.data.tasks);
      })
      .catch(() => {})
      .finally(() => setLoadingTasks(false));

    // User stats — admin/manager only
    if (isAdminOrManager(user)) {
      setLoadingUsers(true);
      getUsersApi({ limit: 5, page: 1 })
        .then(({ data }) => {
          setRecentUsers(data.data.users);
          setUserStats((prev) => ({ ...prev, total: data.data.total }));
        })
        .catch(() => {})
        .finally(() => setLoadingUsers(false));

      if (isAdmin(user)) {
        getUsersApi({ isActive: 'true' })
          .then(({ data }) => setUserStats((prev) => ({ ...prev, active: data.data.total })))
          .catch(() => {});
        getUsersApi({ role: 'admin' })
          .then(({ data }) => setUserStats((prev) => ({ ...prev, admins: data.data.total })))
          .catch(() => {});
        getUsersApi({ role: 'manager' })
          .then(({ data }) => setUserStats((prev) => ({ ...prev, managers: data.data.total })))
          .catch(() => {});
      }
    }
  }, [user]);

  const statusClass = (s) => `badge badge-${s === 'in-progress' ? 'in-progress' : s}`;
  const priorityClass = (p) => `badge badge-${p}`;

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Dashboard</h1>
          <p className="page-subtitle">Welcome back, {user?.name}</p>
        </div>
        <Link to="/tasks/create" className="btn btn-primary">+ New Task</Link>
      </div>

      {/* Task stats — visible to all roles */}
      <div className="stats-grid">
        <StatCard title="Total Tasks"     value={taskStats.total}      description={user?.role === 'user' ? 'Your tasks' : 'All tasks'}  accent="var(--color-accent)"   to="/tasks" />
        <StatCard title="Pending"         value={taskStats.pending}     description="Not started yet"    accent="var(--color-warning)"  to="/tasks?status=pending" />
        <StatCard title="In Progress"     value={taskStats.inProgress}  description="Currently active"   accent="var(--color-info)"     to="/tasks?status=in-progress" />
        <StatCard title="Completed"       value={taskStats.completed}   description="Done"               accent="var(--color-success)"  to="/tasks?status=completed" />
      </div>

      {/* User stats — admin only */}
      {isAdmin(user) && (
        <div className="stats-grid" style={{ marginTop: 'var(--space-4)' }}>
          <StatCard title="Total Users"   value={userStats.total}    description="All registered users"    accent="var(--color-accent)"         to="/users" />
          <StatCard title="Active Users"  value={userStats.active}   description="Currently active"        accent="var(--color-success)"        to="/users" />
          <StatCard title="Admins"        value={userStats.admins}   description="Administrator accounts"  accent="var(--color-role-admin)"     to="/users" />
          <StatCard title="Managers"      value={userStats.managers} description="Manager accounts"        accent="var(--color-role-manager)"   to="/users" />
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: isAdminOrManager(user) ? '1fr 1fr' : '1fr', gap: 'var(--space-6)', marginTop: 'var(--space-6)' }}>

        {/* Recent Tasks */}
        <div className="card">
          <div className="card-header">
            <h2 className="card-title">Recent Tasks</h2>
            <Link to="/tasks" className="btn btn-ghost btn-sm">View all</Link>
          </div>
          <div className="card-body" style={{ padding: 0 }}>
            {loadingTasks ? (
              <div className="card-loading">Loading...</div>
            ) : recentTasks.length === 0 ? (
              <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--color-text-muted)' }}>
                No tasks yet.{' '}
                <Link to="/tasks/create" style={{ color: 'var(--color-accent)' }}>Create one</Link>
              </div>
            ) : (
              <table className="table">
                <thead>
                  <tr>
                    <th>Title</th>
                    <th>Status</th>
                    <th>Priority</th>
                  </tr>
                </thead>
                <tbody>
                  {recentTasks.map((t) => (
                    <tr key={t._id}>
                      <td>
                        <Link to={`/tasks/${t._id}`} className="table-link">{t.title}</Link>
                      </td>
                      <td><span className={statusClass(t.status)}>{t.status}</span></td>
                      <td><span className={priorityClass(t.priority)}>{t.priority}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>

        {/* Recent Users — admin/manager only */}
        {isAdminOrManager(user) && (
          <div className="card">
            <div className="card-header">
              <h2 className="card-title">Recent Users</h2>
              <Link to="/users" className="btn btn-ghost btn-sm">View all</Link>
            </div>
            <div className="card-body" style={{ padding: 0 }}>
              {loadingUsers ? (
                <div className="card-loading">Loading...</div>
              ) : (
                <table className="table">
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Role</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentUsers.map((u) => (
                      <tr key={u._id}>
                        <td>
                          <Link to={`/users/${u._id}`} className="table-link">{u.name}</Link>
                          <div style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-muted)' }}>{u.email}</div>
                        </td>
                        <td><Badge type="role" value={u.role} /></td>
                        <td><Badge type="status" value={u.isActive} /></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Account card */}
      <div className="card" style={{ marginTop: 'var(--space-6)' }}>
        <div className="card-header">
          <h2 className="card-title">Your Account</h2>
          <Link to="/profile" className="btn btn-ghost btn-sm">Edit Profile</Link>
        </div>
        <div className="card-body">
          <div className="profile-info-grid">
            <div className="info-item">
              <span className="info-label">Name</span>
              <span className="info-value">{user?.name}</span>
            </div>
            <div className="info-item">
              <span className="info-label">Email</span>
              <span className="info-value">{user?.email}</span>
            </div>
            <div className="info-item">
              <span className="info-label">Role</span>
              <Badge type="role" value={user?.role} />
            </div>
            <div className="info-item">
              <span className="info-label">Status</span>
              <Badge type="status" value={user?.isActive} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
