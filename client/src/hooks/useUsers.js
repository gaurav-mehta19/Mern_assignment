import { useState, useCallback } from 'react';
import {
  getUsersApi,
  getUserByIdApi,
  createUserApi,
  updateUserApi,
  deleteUserApi,
} from '../api/users.api';

const useUsers = () => {
  const [users, setUsers] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchUsers = useCallback(async (params = {}) => {
    setLoading(true);
    setError(null);
    try {
      const { data } = await getUsersApi(params);
      setUsers(data.data.users);
      setPagination({
        page: data.data.page,
        totalPages: data.data.totalPages,
        total: data.data.total,
      });
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch users');
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchUserById = useCallback(async (id) => {
    setLoading(true);
    setError(null);
    try {
      const { data } = await getUserByIdApi(id);
      return data.data;
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch user');
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  const createUser = useCallback(async (userData) => {
    const { data } = await createUserApi(userData);
    return data.data;
  }, []);

  const updateUser = useCallback(async (id, userData) => {
    const { data } = await updateUserApi(id, userData);
    return data.data;
  }, []);

  const deleteUser = useCallback(async (id) => {
    const { data } = await deleteUserApi(id);
    return data.data;
  }, []);

  return {
    users,
    pagination,
    loading,
    error,
    fetchUsers,
    fetchUserById,
    createUser,
    updateUser,
    deleteUser,
  };
};

export default useUsers;
