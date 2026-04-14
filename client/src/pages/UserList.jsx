import { useEffect, useState, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import useUsers from '../hooks/useUsers';
import useAuth from '../hooks/useAuth';
import Table from '../components/common/Table';
import Badge from '../components/common/Badge';
import Button from '../components/common/Button';
import Modal from '../components/common/Modal';
import { isAdmin } from '../utils/roleHelpers';

const UserList = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { users, pagination, loading, fetchUsers, deleteUser } = useUsers();

  const [filters, setFilters] = useState({ search: '', role: '', isActive: '', page: 1, limit: 10 });
  const [deleteModal, setDeleteModal] = useState({ open: false, userId: null, userName: '' });
  const [deleting, setDeleting] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');

  const load = useCallback(() => {
    fetchUsers(filters);
  }, [filters, fetchUsers]);

  useEffect(() => {
    load();
  }, [load]);

  const handleFilterChange = (e) => {
    setFilters((prev) => ({ ...prev, [e.target.name]: e.target.value, page: 1 }));
  };

  const handlePageChange = (newPage) => {
    setFilters((prev) => ({ ...prev, page: newPage }));
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await deleteUser(deleteModal.userId);
      setDeleteModal({ open: false, userId: null, userName: '' });
      setSuccessMsg(`${deleteModal.userName} has been deactivated.`);
      load();
      setTimeout(() => setSuccessMsg(''), 3000);
    } catch (err) {
      console.error(err);
    } finally {
      setDeleting(false);
    }
  };

  const columns = [
    {
      key: 'name',
      label: 'Name',
      render: (row) => (
        <Link to={`/users/${row._id}`} className="table-link">
          <div className="table-user-cell">
            <div className="table-avatar">{row.name?.charAt(0).toUpperCase()}</div>
            <div>
              <div className="table-user-name">{row.name}</div>
              <div className="table-user-email">{row.email}</div>
            </div>
          </div>
        </Link>
      ),
    },
    {
      key: 'role',
      label: 'Role',
      render: (row) => <Badge type="role" value={row.role} />,
    },
    {
      key: 'isActive',
      label: 'Status',
      render: (row) => <Badge type="status" value={row.isActive} />,
    },
    {
      key: 'createdAt',
      label: 'Created',
      render: (row) => new Date(row.createdAt).toLocaleDateString(),
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (row) => (
        <div className="table-actions">
          <Button variant="ghost" size="sm" onClick={() => navigate(`/users/${row._id}`)}>
            View
          </Button>
          {isAdmin(user) && (
            <>
              <Button variant="secondary" size="sm" onClick={() => navigate(`/users/${row._id}?edit=true`)}>
                Edit
              </Button>
              {row.isActive && (
                <Button
                  variant="danger"
                  size="sm"
                  onClick={() => setDeleteModal({ open: true, userId: row._id, userName: row.name })}
                >
                  Deactivate
                </Button>
              )}
            </>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Users</h1>
          <p className="page-subtitle">
            {pagination.total} total user{pagination.total !== 1 ? 's' : ''}
          </p>
        </div>
        {isAdmin(user) && (
          <Link to="/users/create" className="btn btn-primary">
            + Create User
          </Link>
        )}
      </div>

      {successMsg && <div className="alert alert-success">{successMsg}</div>}

      <div className="card">
        <div className="filters-bar">
          <input
            type="text"
            name="search"
            value={filters.search}
            onChange={handleFilterChange}
            placeholder="Search by name or email..."
            className="form-input filter-search"
          />
          <select name="role" value={filters.role} onChange={handleFilterChange} className="form-select">
            <option value="">All Roles</option>
            {isAdmin(user) && <option value="admin">Admin</option>}
            <option value="manager">Manager</option>
            <option value="user">User</option>
          </select>
          <select name="isActive" value={filters.isActive} onChange={handleFilterChange} className="form-select">
            <option value="">All Status</option>
            <option value="true">Active</option>
            <option value="false">Inactive</option>
          </select>
        </div>

        <Table columns={columns} data={users} loading={loading} emptyMessage="No users found" />

        {pagination.totalPages > 1 && (
          <div className="pagination">
            <Button
              variant="ghost"
              size="sm"
              disabled={filters.page <= 1}
              onClick={() => handlePageChange(filters.page - 1)}
            >
              Previous
            </Button>
            <span className="pagination-info">
              Page {pagination.page} of {pagination.totalPages}
            </span>
            <Button
              variant="ghost"
              size="sm"
              disabled={filters.page >= pagination.totalPages}
              onClick={() => handlePageChange(filters.page + 1)}
            >
              Next
            </Button>
          </div>
        )}
      </div>

      <Modal
        isOpen={deleteModal.open}
        onClose={() => setDeleteModal({ open: false, userId: null, userName: '' })}
        title="Deactivate User"
        size="sm"
      >
        <p className="modal-text">
          Are you sure you want to deactivate <strong>{deleteModal.userName}</strong>? They will no
          longer be able to log in.
        </p>
        <div className="modal-footer">
          <Button
            variant="secondary"
            onClick={() => setDeleteModal({ open: false, userId: null, userName: '' })}
          >
            Cancel
          </Button>
          <Button variant="danger" loading={deleting} onClick={handleDelete}>
            Deactivate
          </Button>
        </div>
      </Modal>
    </div>
  );
};

export default UserList;
