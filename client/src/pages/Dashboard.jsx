import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import useAuth from '../hooks/useAuth';
import { getUsersApi } from '../api/users.api';
import { isAdminOrManager, isAdmin } from '../utils/roleHelpers';
import Badge from '../components/common/Badge';

const StatCard = ({ title, value, description, accent }) => (
  <div className="stat-card" style={{ borderTop: `3px solid ${accent}` }}>
    <p className="stat-label">{title}</p>
    <p className="stat-value">{value}</p>
    <p className="stat-description">{description}</p>
  </div>
);

const Dashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({ total: 0, active: 0, admins: 0, managers: 0 });
  const [recentUsers, setRecentUsers] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isAdminOrManager(user)) {
      setLoading(true);
      getUsersApi({ limit: 5, page: 1 })
        .then(({ data }) => {
          setRecentUsers(data.data.users);
          setStats((prev) => ({ ...prev, total: data.data.total }));
        })
        .catch(() => {})
        .finally(() => setLoading(false));

      if (isAdmin(user)) {
        getUsersApi({ isActive: 'true' })
          .then(({ data }) => setStats((prev) => ({ ...prev, active: data.data.total })))
          .catch(() => {});
        getUsersApi({ role: 'admin' })
          .then(({ data }) => setStats((prev) => ({ ...prev, admins: data.data.total })))
          .catch(() => {});
        getUsersApi({ role: 'manager' })
          .then(({ data }) => setStats((prev) => ({ ...prev, managers: data.data.total })))
          .catch(() => {});
      }
    }
  }, [user]);

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Dashboard</h1>
          <p className="page-subtitle">Welcome back, {user?.name}</p>
        </div>
        {isAdmin(user) && (
          <Link to="/users/create" className="btn btn-primary">
            + Create User
          </Link>
        )}
      </div>

      {isAdmin(user) && (
        <div className="stats-grid">
          <StatCard title="Total Users" value={stats.total} description="All registered users" accent="var(--color-accent)" />
          <StatCard title="Active Users" value={stats.active} description="Currently active" accent="var(--color-success)" />
          <StatCard title="Admins" value={stats.admins} description="Administrator accounts" accent="var(--color-role-admin)" />
          <StatCard title="Managers" value={stats.managers} description="Manager accounts" accent="var(--color-role-manager)" />
        </div>
      )}

      <div className="card">
        <div className="card-header">
          <h2 className="card-title">Your Account</h2>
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
          <div style={{ marginTop: 'var(--space-4)' }}>
            <Link to="/profile" className="btn btn-secondary btn-sm">
              Edit Profile
            </Link>
          </div>
        </div>
      </div>

      {isAdminOrManager(user) && (
        <div className="card" style={{ marginTop: 'var(--space-6)' }}>
          <div className="card-header">
            <h2 className="card-title">Recent Users</h2>
            <Link to="/users" className="btn btn-ghost btn-sm">View all</Link>
          </div>
          <div className="card-body" style={{ padding: 0 }}>
            {loading ? (
              <div className="card-loading">Loading...</div>
            ) : (
              <table className="table">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Role</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {recentUsers.map((u) => (
                    <tr key={u._id}>
                      <td><Link to={`/users/${u._id}`} className="table-link">{u.name}</Link></td>
                      <td className="text-secondary">{u.email}</td>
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
  );
};

export default Dashboard;
